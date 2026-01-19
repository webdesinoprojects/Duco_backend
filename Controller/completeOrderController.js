const Razorpay = require('razorpay');
const Order = require('../DataBase/Models/OrderModel');
const Design = require('../DataBase/Models/DesignModel');
const { createInvoice } = require('./invoiceService');
const { getOrCreateSingleton } = require('../Router/DataRoutes');
const { createTransaction } = require('./walletController');
const { createPrintroveOrder } = require('./printroveHelper');
const LZString = require('lz-string');

// --- Razorpay client ---
const razorpay = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

// --- Helpers ---
function safeNum(v, fb = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fb;
}

function sumQuantity(obj) {
  return Object.values(obj || {}).reduce((acc, q) => acc + safeNum(q, 0), 0);
}

function buildInvoiceItems(products, { hsn = '7307', unit = 'Pcs.' } = {}) {
  const items = [];
  (products || []).forEach((p) => {
    const qty = sumQuantity(p.quantity);
    if (!qty) return;
    items.push({
      description: p.products_name || 'Item',
      barcode: p._id || '',
      hsn,
      qty,
      unit,
      price: safeNum(p.price, 0),
    });
  });
  return items;
}

function formatDateDDMMYYYY(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function addressToLine(a = {}) {
  const {
    fullName = '',
    houseNumber = '',
    street = '',
    landmark = '',
    city = '',
    state = '',
    pincode = '',
    country = '',
  } = a || {};
  return [
    fullName,
    houseNumber,
    street,
    landmark,
    city,
    state && `${state} - ${pincode}`,
    country,
  ]
    .filter(Boolean)
    .join(', ');
}

async function verifyRazorpayPayment(paymentId, expectedAmountINR) {
  if (!razorpay) {
    console.log('⚠️  RAZORPAY API disabled (Dev Mode) - Payment verification skipped');
    return { status: 'dev-mode-skipped', amount: expectedAmountINR * 100 };
  }
  if (!paymentId) throw new Error('Missing paymentId');
  const payment = await razorpay.payments.fetch(paymentId);
  if (!payment) throw new Error('Payment not found');
  if (payment.status !== 'captured') {
    throw new Error(`Payment not captured (status: ${payment.status})`);
  }
  const expectedPaise = Math.round(safeNum(expectedAmountINR, 0) * 100);
  if (safeNum(payment.amount, -1) !== expectedPaise) {
    throw new Error(
      `Payment amount mismatch. Expected ₹${expectedAmountINR}, got ₹${
        safeNum(payment.amount, 0) / 100
      }`
    );
  }
  return payment;
}

// --- Order Processing Functions ---
async function processOrderData(req) {
  const { paymentId, orderData, paymentmode, compressed } = req.body || {};

  // Decompress if compressed
  if (compressed && typeof orderData === 'string') {
    try {
      const jsonString = LZString.decompressFromBase64(orderData);
      return {
        paymentId,
        orderData: JSON.parse(jsonString),
        paymentmode,
        compressed: false,
      };
    } catch (e) {
      console.error('❌ Decompression failed:', e.message);
      throw new Error('Invalid compressed payload');
    }
  }

  return { paymentId, orderData, paymentmode, compressed: false };
}

function validateOrderData(orderData) {
  if (!orderData || !orderData.items || !orderData.user || !orderData.address) {
    throw new Error('Invalid order data - missing required fields');
  }
  return true;
}

function normalizeCharges(orderData) {
  const pfCharge =
    safeNum(orderData?.charges?.pf, 0) || safeNum(orderData?.pf, 0) || 0;
  const printingCharge =
    safeNum(orderData?.charges?.printing, 0) ||
    safeNum(orderData?.printing, 0) ||
    0;
  const gst = safeNum(orderData.gst, 0);

  return { pfCharge, printingCharge, gst };
}

function getPaymentModeDisplay(paymentmode) {
  const modeMap = {
    store_pickup: 'Pay on Store',
    netbanking: 'Paid via Netbanking',
    '50%': '50% Advance Payment',
    online: 'Online Payment',
    manual_payment: 'Manual Payment',
  };
  return modeMap[paymentmode] || paymentmode;
}

function detectOrderType(items) {
  const isCorporateOrder = (items || []).some(
    (item) => item?.isCorporate === true
  );
  return isCorporateOrder ? 'B2B' : 'B2C';
}

async function createOrderRecord(orderData, paymentId, paymentmode, charges) {
  const { items, totalPay, address, user } = orderData;
  const { pfCharge, printingCharge, gst } = charges;
  const orderType = detectOrderType(items);
  const readableMode = getPaymentModeDisplay(paymentmode);

  const orderDataForDB = {
    products: items,
    price: totalPay,
    address: {
      ...address,
      email: address?.email || orderData.user?.email || 'not_provided@duco.com',
    },
    user:
      typeof orderData.user === 'object'
        ? orderData.user._id
        : orderData.user?.toString?.() || orderData.user,
    razorpayPaymentId: paymentId || null,
    status: 'Pending',
    paymentmode: readableMode,
    pf: pfCharge,
    printing: printingCharge,
    gst: gst,
    orderType,
  };

  return await Order.create(orderDataForDB);
}

async function syncWithPrintrove(order) {
  try {
    console.log('🔄 Syncing order with Printrove...');
    const printData = await createPrintroveOrder(order);

    order.printroveOrderId = printData?.id || null;
    order.printroveStatus = printData?.status || 'Processing';
    order.printroveItems = printData?.items || [];
    order.printroveTrackingUrl = printData?.tracking_url || '';

    await order.save();
    console.log('✅ Order synced with Printrove:', order.printroveOrderId);
    return printData;
  } catch (err) {
    console.error('❌ Printrove sync failed:', err.message);
    order.printroveStatus = 'Error';
    order.printroveError = err.message;
    await order.save();
    throw err;
  }
}

async function syncWithShiprocket(order) {
  try {
    console.log('🚀 Creating ShipRocket shipment for order:', order.orderId);
    
    // Import ShipRocket service
    const shiprocketService = require('../utils/shiprocket');

    // Prepare order data for ShipRocket
    const shiprocketOrderData = {
      order_id: order.orderId,
      order_date: new Date().toISOString().split('T')[0],
      pickup_location: "Primary", // You can make this dynamic based on your warehouse
      channel_id: "",
      comment: `Order ${order.orderId}`,
      billing_customer_name: order.address.fullName,
      billing_last_name: "",
      billing_address: `${order.address.houseNumber}, ${order.address.street}`,
      billing_address_2: order.address.landmark || "",
      billing_city: order.address.city,
      billing_pincode: order.address.pincode,
      billing_state: order.address.state,
      billing_country: order.address.country || "India",
      billing_email: order.address.email,
      billing_phone: order.address.mobileNumber || "9999999999",
      shipping_is_billing: true,
      shipping_customer_name: "",
      shipping_last_name: "",
      shipping_address: "",
      shipping_address_2: "",
      shipping_city: "",
      shipping_pincode: "",
      shipping_country: "",
      shipping_state: "",
      shipping_email: "",
      shipping_phone: "",
      order_items: order.products.map(p => ({
        name: p.products_name || "Product",
        sku: p._id?.toString() || "SKU001",
        units: sumQuantity(p.quantity) || 1,
        selling_price: String(p.price || 0),
        discount: "",
        tax: "",
        hsn: 7307
      })),
      payment_method: order.paymentmode === 'COD' ? 'COD' : 'Prepaid',
      shipping_charges: order.pf || 0,
      giftwrap_charges: 0,
      transaction_charges: 0,
      total_discount: 0,
      sub_total: order.price,
      length: 10,
      breadth: 10,
      height: 10,
      weight: 0.5
    };

    // Create ShipRocket order
    const shipmentResult = await shiprocketService.createOrder(shiprocketOrderData);

    if (shipmentResult) {
      order.shiprocket.orderId = String(shipmentResult.order_id);
      order.shiprocket.shipmentId = String(shipmentResult.shipment_id);
      order.shiprocket.trackingStatus = "Pending";
      order.status = "Processing";
      await order.save();
      
      console.log('✅ ShipRocket order created:', shipmentResult.order_id);
      return shipmentResult;
    }
  } catch (err) {
    console.error('❌ ShipRocket sync failed:', err.message);
    // Don't throw - ShipRocket sync is optional, order should still complete
    return null;
  }
}

async function createInvoiceForOrder(order, orderData, charges) {
  try {
    const settings = await getOrCreateSingleton();
    const { pfCharge, printingCharge, gst } = charges;

    const invoicePayload = {
      company: settings?.company,
      invoice: {
        number: String(order._id),
        date: formatDateDDMMYYYY(),
        placeOfSupply: settings?.invoice?.placeOfSupply,
        reverseCharge: !!settings?.invoice?.reverseCharge,
        copyType: settings?.invoice?.copyType || 'Original Copy',
      },
      billTo: {
        name: orderData.user?.name || '',
        address: addressToLine(order.address),
        gstin: '',
      },
      items: buildInvoiceItems(order.products),
      charges: {
        pf: pfCharge,
        printing: printingCharge,
      },
      tax: {
        cgstRate: gst / 2,
        sgstRate: gst / 2,
      },
      terms: settings?.terms,
      forCompany: settings?.forCompany,
      order: order._id,
    };

    await createInvoice(invoicePayload);
    console.log('✅ Invoice created for order:', order._id);
  } catch (err) {
    console.error('❌ Invoice creation failed:', err.message);
    // Don't throw here as invoice creation is not critical
  }
}

async function handleWalletTransaction(user, orderId, totalPay, paymentmode) {
  if (paymentmode === '50%') {
    try {
      await createTransaction(user, orderId, totalPay, '50%');
      console.log('✅ Wallet transaction created for 50% payment');
    } catch (error) {
      console.error('❌ Wallet creation failed:', error.message);
      // Don't throw here as wallet creation is not critical for order completion
    }
  }
}

// --- Main Order Processing Function ---
async function processOrder(paymentmode, orderData, paymentId, charges) {
  const order = await createOrderRecord(
    orderData,
    paymentId,
    paymentmode,
    charges
  );

  // Handle wallet transaction for 50% payments
  await handleWalletTransaction(
    order.user,
    order._id,
    order.price,
    paymentmode
  );

  // Sync with Printrove
  try {
    await syncWithPrintrove(order);
  } catch (printroveError) {
    console.error(
      'Printrove sync failed, but continuing with order:',
      printroveError.message
    );
  }

  // Sync with ShipRocket for shipping
  try {
    await syncWithShiprocket(order);
  } catch (shiprocketError) {
    console.error(
      'ShipRocket sync failed, but continuing with order:',
      shiprocketError.message
    );
  }

  // Create invoice
  await createInvoiceForOrder(order, orderData, charges);

  return order;
}

// ================================================================
// COMPLETE ORDER - Main Controller Function
// ================================================================
const completeOrder = async (req, res) => {
  try {
    // Process and validate input data
    const { paymentId, orderData, paymentmode } = await processOrderData(req);
    validateOrderData(orderData);
    const charges = normalizeCharges(orderData);

    console.log(
      `🛒 Processing ${paymentmode} order for user:`,
      orderData.user?.email || orderData.user
    );

    // Process order based on payment mode
    let order;

    switch (paymentmode) {
      case 'store_pickup':
      case 'netbanking':
      case 'online':
      case '50%':
        order = await processOrder(paymentmode, orderData, paymentId, charges);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid payment mode',
        });
    }

    console.log('✅ Order completed successfully:', order._id);
    return res.status(200).json({
      success: true,
      order,
      message: 'Order placed successfully',
    });
  } catch (err) {
    console.error('💥 completeOrder failed:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Internal server error',
    });
  }
};

// ================================================================
// GET ORDER BY ID (with design + product enrichment)
// ================================================================
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const enriched = await Promise.all(
      (order.products || []).map(async (p) => {
        const product = { ...p };
        if (p.design && typeof p.design === 'string') {
          const d = await Design.findById(p.design).lean();
          if (d) product.design = d.design;
        }
        if (p.design_data) product.design = p.design_data;

        product.name =
          p.name ||
          p.products_name ||
          p.product_name ||
          p.product?.products_name ||
          'Unnamed Product';
        return product;
      })
    );

    order.items = enriched;
    return res.status(200).json(order);
  } catch (err) {
    console.error('❌ getOrderById failed:', err);
    return res.status(500).json({ message: err.message });
  }
};

// ================================================================
// GET ALL ORDERS (for Manage Orders dashboard)
// ================================================================
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();

    const enrichedOrders = await Promise.all(
      orders.map(async (o) => {
        const enrichedProducts = await Promise.all(
          (o.products || []).map(async (p) => {
            const product = { ...p };
            if (p.design && typeof p.design === 'string') {
              const d = await Design.findById(p.design).lean();
              if (d) product.design = d.design;
            }
            if (p.design_data) product.design = p.design_data;
            product.name =
              p.name ||
              p.products_name ||
              p.product_name ||
              p.product?.products_name ||
              'Unnamed Product';
            return product;
          })
        );
        return { ...o, items: enrichedProducts };
      })
    );

    return res.status(200).json(enrichedOrders);
  } catch (err) {
    console.error('❌ getAllOrders failed:', err);
    return res.status(500).json({ message: err.message });
  }
};

// ================================================================
// SYNC ORDER WITH PRINTROVE (Manual sync endpoint)
// ================================================================
const syncOrderWithPrintrove = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    await syncWithPrintrove(order);

    return res.status(200).json({
      success: true,
      message: 'Order synced with Printrove successfully',
      printroveOrderId: order.printroveOrderId,
      printroveStatus: order.printroveStatus,
    });
  } catch (err) {
    console.error('❌ syncOrderWithPrintrove failed:', err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  completeOrder,
  getOrderById,
  getAllOrders,
  syncOrderWithPrintrove,
};
