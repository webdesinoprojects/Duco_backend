// controllers/shiprocketController.js
const shiprocketService = require("../utils/shiprocket");
const Order = require("../DataBase/Models/OrderModel");

/**
 * Create Shiprocket order from existing order
 */
const createShiprocketOrder = async (req, res) => {
  try {
    const {
      orderId,
      orderDate,
      pickupLocation,
      channelId,
      billingCustomerName,
      billingLastName,
      billingAddress,
      billingCity,
      billingPincode,
      billingState,
      billingCountry,
      billingEmail,
      billingPhone,
      shippingIsBilling,
      shippingCustomerName,
      shippingLastName,
      shippingAddress,
      shippingCity,
      shippingPincode,
      shippingState,
      shippingCountry,
      shippingEmail,
      shippingPhone,
      orderItems,
      paymentMethod,
      shippingCharges,
      giftwrapCharges,
      transactionCharges,
      totalDiscount,
      subTotal,
      length,
      breadth,
      height,
      weight,
    } = req.body;

    // Validate required fields
    if (!orderId || !orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order ID and order items are required",
      });
    }

    // Prepare Shiprocket order data
    const shiprocketOrderData = {
      order_id: orderId,
      order_date: orderDate || new Date().toISOString(),
      pickup_location: pickupLocation || "Primary",
      channel_id: channelId || "",
      billing_customer_name: billingCustomerName,
      billing_last_name: billingLastName || "",
      billing_address: billingAddress,
      billing_city: billingCity,
      billing_pincode: billingPincode,
      billing_state: billingState,
      billing_country: billingCountry || "India",
      billing_email: billingEmail,
      billing_phone: billingPhone,
      shipping_is_billing: shippingIsBilling || true,
      shipping_customer_name: shippingCustomerName || billingCustomerName,
      shipping_last_name: shippingLastName || billingLastName || "",
      shipping_address: shippingAddress || billingAddress,
      shipping_city: shippingCity || billingCity,
      shipping_pincode: shippingPincode || billingPincode,
      shipping_country: shippingCountry || billingCountry || "India",
      shipping_state: shippingState || billingState,
      shipping_email: shippingEmail || billingEmail,
      shipping_phone: shippingPhone || billingPhone,
      order_items: orderItems,
      payment_method: paymentMethod || "Prepaid",
      shipping_charges: shippingCharges || 0,
      giftwrap_charges: giftwrapCharges || 0,
      transaction_charges: transactionCharges || 0,
      total_discount: totalDiscount || 0,
      sub_total: subTotal,
      length: length || 10,
      breadth: breadth || 10,
      height: height || 10,
      weight: weight || 0.5,
    };

    const result = await shiprocketService.createOrder(shiprocketOrderData);

    return res.status(200).json({
      success: true,
      message: "Shiprocket order created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Create Shiprocket order error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Shiprocket order",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Generate AWB for shipment
 */
const generateAWB = async (req, res) => {
  try {
    const { shipmentId, courierId } = req.body;

    if (!shipmentId || !courierId) {
      return res.status(400).json({
        success: false,
        message: "Shipment ID and Courier ID are required",
      });
    }

    const result = await shiprocketService.generateAWB(shipmentId, courierId);

    return res.status(200).json({
      success: true,
      message: "AWB generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Generate AWB error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate AWB",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Request pickup for shipment
 */
const requestPickup = async (req, res) => {
  try {
    const { shipmentId } = req.body;

    if (!shipmentId) {
      return res.status(400).json({
        success: false,
        message: "Shipment ID is required",
      });
    }

    const result = await shiprocketService.requestPickup(shipmentId);

    return res.status(200).json({
      success: true,
      message: "Pickup requested successfully",
      data: result,
    });
  } catch (error) {
    console.error("Request pickup error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to request pickup",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Track shipment by AWB
 */
const trackShipment = async (req, res) => {
  try {
    const { awbCode } = req.params;

    if (!awbCode) {
      return res.status(400).json({
        success: false,
        message: "AWB code is required",
      });
    }

    const result = await shiprocketService.trackShipment(awbCode);

    return res.status(200).json({
      success: true,
      message: "Shipment tracking retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Track shipment error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to track shipment",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Track shipment by order ID
 */
const trackByOrderId = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const result = await shiprocketService.trackByOrderId(orderId);

    return res.status(200).json({
      success: true,
      message: "Order tracking retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Track by order ID error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to track order",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Check courier serviceability
 */
const checkServiceability = async (req, res) => {
  try {
    const { pickupPostcode, deliveryPostcode, weight, cod } = req.query;

    if (!pickupPostcode || !deliveryPostcode || !weight) {
      return res.status(400).json({
        success: false,
        message: "Pickup postcode, delivery postcode, and weight are required",
      });
    }

    const deliveryDetails = {
      pickup_postcode: pickupPostcode,
      delivery_postcode: deliveryPostcode,
      weight: weight,
      cod: cod || 0,
    };

    const result = await shiprocketService.getServiceability(deliveryDetails);

    return res.status(200).json({
      success: true,
      message: "Serviceability check completed",
      data: result,
    });
  } catch (error) {
    console.error("Check serviceability error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check serviceability",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Cancel shipment by AWB codes
 */
const cancelShipment = async (req, res) => {
  try {
    const { awbCodes } = req.body;

    if (!awbCodes || !Array.isArray(awbCodes) || awbCodes.length === 0) {
      return res.status(400).json({
        success: false,
        message: "AWB codes array is required",
      });
    }

    const result = await shiprocketService.cancelShipment(awbCodes);

    return res.status(200).json({
      success: true,
      message: "Shipment cancelled successfully",
      data: result,
    });
  } catch (error) {
    console.error("Cancel shipment error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel shipment",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Cancel order by order IDs (works without AWB)
 */
const cancelOrder = async (req, res) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || !Array.isArray(orderIds) || orderIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order IDs array is required",
      });
    }

    const result = await shiprocketService.cancelOrder(orderIds);

    return res.status(200).json({
      success: true,
      message: "Order(s) cancelled successfully",
      data: result,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Get order details from Shiprocket
 */
const getOrderDetails = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const result = await shiprocketService.getOrderDetails(orderId);

    return res.status(200).json({
      success: true,
      message: "Order details retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get order details error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get order details",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Generate shipping label
 */
const generateLabel = async (req, res) => {
  try {
    const { shipmentIds } = req.body;

    if (!shipmentIds || !Array.isArray(shipmentIds) || shipmentIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Shipment IDs array is required",
      });
    }

    const result = await shiprocketService.generateLabel(shipmentIds);

    return res.status(200).json({
      success: true,
      message: "Label generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Generate label error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate label",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Generate manifest
 */
const generateManifest = async (req, res) => {
  try {
    const { shipmentIds } = req.body;

    if (!shipmentIds || !Array.isArray(shipmentIds) || shipmentIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Shipment IDs array is required",
      });
    }

    const result = await shiprocketService.generateManifest(shipmentIds);

    return res.status(200).json({
      success: true,
      message: "Manifest generated successfully",
      data: result,
    });
  } catch (error) {
    console.error("Generate manifest error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate manifest",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Check pincode serviceability
 */
const checkPincodeServiceability = async (req, res) => {
  try {
    const { pickupPincode, deliveryPincode, weight, codAmount } = req.query;

    if (!pickupPincode || !deliveryPincode || !weight) {
      return res.status(400).json({
        success: false,
        message: "Pickup pincode, delivery pincode, and weight are required",
      });
    }

    const result = await shiprocketService.checkPincodeServiceability(
      pickupPincode,
      deliveryPincode,
      weight,
      codAmount
    );

    return res.status(200).json({
      success: true,
      message: "Pincode serviceability checked",
      data: result,
    });
  } catch (error) {
    console.error("Check pincode serviceability error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check pincode serviceability",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Get list of available couriers
 */
const getCourierList = async (req, res) => {
  try {
    const result = await shiprocketService.getCourierList();

    return res.status(200).json({
      success: true,
      message: "Courier list retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get courier list error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get courier list",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Get Shiprocket wallet balance
 */
const getWalletBalance = async (req, res) => {
  try {
    const result = await shiprocketService.getWalletBalance();

    // Handle case where wallet balance is not available
    if (result.success === false && result.message === "Wallet balance not available for this account type") {
      return res.status(200).json({
        success: true,
        message: "Wallet balance feature not available for this account",
        data: { balance: 0, available: false }
      });
    }

    return res.status(200).json({
      success: true,
      message: "Wallet balance retrieved successfully",
      data: result,
    });
  } catch (error) {
    console.error("Get wallet balance error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to get wallet balance",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * Create return order
 */
const createReturn = async (req, res) => {
  try {
    const returnData = req.body;

    if (!returnData.order_id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required for return",
      });
    }

    const result = await shiprocketService.createReturn(returnData);

    return res.status(200).json({
      success: true,
      message: "Return order created successfully",
      data: result,
    });
  } catch (error) {
    console.error("Create return error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create return order",
      error: error.response?.data || error.message,
    });
  }
};

/**
 * ShipRocket Webhook Handler
 * Receives real-time status updates from ShipRocket
 */
const handleWebhook = async (req, res) => {
  try {
    const webhookData = req.body;
    console.log("📦 ShipRocket Webhook Received:", JSON.stringify(webhookData, null, 2));

    // Extract order/shipment information
    const { 
      awb, 
      order_id, 
      shipment_id,
      current_status,
      current_status_code,
      courier_name,
      pickup_scheduled_date,
      delivered_date,
      current_timestamp,
      activity,
      location
    } = webhookData;

    // Find order by ShipRocket order ID or shipment ID
    const Order = require("../DataBase/Models/OrderModel");
    let order = await Order.findOne({
      $or: [
        { "shiprocket.orderId": order_id?.toString() },
        { "shiprocket.shipmentId": shipment_id?.toString() },
        { "shiprocket.awbCode": awb }
      ]
    });

    if (!order) {
      console.warn("⚠️  Order not found for webhook:", { order_id, shipment_id, awb });
      // Still return 200 to prevent webhook retries
      return res.status(200).json({
        success: true,
        message: "Webhook received but order not found",
        data: {
          orderId: order_id,
          shipmentId: shipment_id,
          awbCode: awb,
          processed: false,
          reason: "Order not found in database"
        }
      });
    }

    // Update tracking information
    if (current_status) {
      order.shiprocket.trackingStatus = current_status;
    }

    if (awb && !order.shiprocket.awbCode) {
      order.shiprocket.awbCode = awb;
    }

    if (courier_name && !order.shiprocket.courierName) {
      order.shiprocket.courierName = courier_name;
    }

    if (pickup_scheduled_date) {
      order.shiprocket.pickupScheduledDate = new Date(pickup_scheduled_date);
    }

    if (delivered_date) {
      order.shiprocket.deliveredDate = new Date(delivered_date);
      order.status = "Delivered";
    }

    // Add to tracking history
    order.shiprocket.trackingHistory.push({
      status: current_status || "Unknown",
      statusCode: current_status_code || "",
      timestamp: current_timestamp ? new Date(current_timestamp) : new Date(),
      location: location || "",
      activity: activity || ""
    });

    // Update last synced time
    order.shiprocket.lastSyncedAt = new Date();

    // Update main order status based on ShipRocket status
    if (current_status) {
      const statusMap = {
        "PICKUP SCHEDULED": "Processing",
        "PICKED UP": "Shipped",
        "IN TRANSIT": "Shipped",
        "OUT FOR DELIVERY": "Shipped",
        "DELIVERED": "Delivered",
        "CANCELLED": "Cancelled",
        "RTO INITIATED": "Processing",
        "RTO DELIVERED": "Cancelled"
      };

      const mappedStatus = statusMap[current_status.toUpperCase()];
      if (mappedStatus) {
        order.status = mappedStatus;
      }
    }

    await order.save();

    console.log(`✅ Order ${order.orderId} updated via webhook`);

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
      data: {
        orderId: order.orderId,
        status: order.status,
        trackingStatus: order.shiprocket.trackingStatus,
        awbCode: order.shiprocket.awbCode,
        courierName: order.shiprocket.courierName
      }
    });
  } catch (error) {
    console.error("ShipRocket webhook error:", error);
    // Return 200 to prevent webhook retries even on error
    return res.status(200).json({
      success: false,
      message: "Webhook processing failed",
      data: {
        error: error.message,
        processed: false
      }
    });
  }
};

module.exports = {
  createShiprocketOrder,
  generateAWB,
  requestPickup,
  trackShipment,
  trackByOrderId,
  checkServiceability,
  cancelShipment,
  cancelOrder,
  getOrderDetails,
  generateLabel,
  generateManifest,
  checkPincodeServiceability,
  getCourierList,
  getWalletBalance,
  createReturn,
  handleWebhook,
};
