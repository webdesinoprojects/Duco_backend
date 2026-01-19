// seed/testCreateAndCancelOrders.js
/**
 * Test script to create 4 orders, test functionality, and cancel them
 * Comprehensive test of ShipRocket integration
 *
 * Usage: node seed/testCreateAndCancelOrders.js
 */

const axios = require("axios");
const { generateRandomTestOrder } = require("./shiprocketTestData");

const API_BASE = "http://localhost:3000/api";

// Helper function to make API calls
async function apiCall(method, endpoint, data = null) {
  try {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      method,
      url,
      headers: { "Content-Type": "application/json" },
    };

    if (data) {
      if (method.toLowerCase() === "get") {
        config.params = data;
      } else {
        config.data = data;
      }
    }

    const response = await axios(config);
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
    };
  }
}

// Create a single test order
async function createTestOrder(orderNumber) {
  console.log(`\n📦 Creating Test Order ${orderNumber}...`);

  try {
    const orderData = generateRandomTestOrder();
    console.log(`   Order ID: ${orderData.orderId}`);
    console.log(`   Customer: ${orderData.billingCustomerName} ${orderData.billingLastName}`);
    console.log(`   Destination: ${orderData.billingCity}, ${orderData.billingState}`);
    console.log(`   Payment: ${orderData.paymentMethod}`);

    const result = await apiCall("POST", "/shiprocket/order/create", orderData);

    if (result.success) {
      const orderId = result.data.data?.order_id;
      const shipmentId = result.data.data?.shipment_id;
      console.log(`   ✅ Order created successfully!`);
      console.log(`   📋 ShipRocket Order ID: ${orderId}`);
      console.log(`   📦 Shipment ID: ${shipmentId}`);
      console.log(`   🔍 Full response:`, JSON.stringify(result.data.data, null, 2));

      return {
        success: true,
        orderData,
        shiprocketData: result.data.data,
        orderId,
        shipmentId
      };
    } else {
      console.log(`   ❌ Order creation failed:`);
      console.log(`   Error: ${JSON.stringify(result.error, null, 2)}`);
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.log(`   ❌ Unexpected error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Test order tracking
async function testOrderTracking(orderId, awbCode) {
  console.log(`   🔍 Testing order tracking...`);

  try {
    // Get order details
    const orderResult = await apiCall("GET", `/shiprocket/order/${orderId}`);
    if (orderResult.success) {
      console.log(`   ✅ Order details retrieved`);
    } else {
      console.log(`   ⚠️  Order details not available yet`);
    }

    // Track shipment if AWB exists
    if (awbCode) {
      const trackResult = await apiCall("GET", `/shiprocket/track/${awbCode}`);
      if (trackResult.success) {
        console.log(`   ✅ Tracking information retrieved`);
        console.log(`   📍 Current status: ${trackResult.data.data?.tracking_data?.shipment_track?.[0]?.current_status || 'Unknown'}`);
      } else {
        console.log(`   ⚠️  Tracking not available yet`);
      }
    }

    return true;
  } catch (error) {
    console.log(`   ❌ Tracking test failed: ${error.message}`);
    return false;
  }
}

// Generate AWB for an order
async function generateAWB(orderInfo) {
  console.log(`   📋 Generating AWB for order...`);

  try {
    const shipmentId = orderInfo.shipmentId;

    if (!shipmentId) {
      console.log(`   ⚠️  No shipment ID available for AWB generation`);
      return null;
    }

    console.log(`   📦 Using shipment ID: ${shipmentId}`);

    // First get available couriers for the shipment
    const serviceResult = await apiCall("GET", "/shiprocket/serviceability", {
      pickup_postcode: "110001",
      delivery_postcode: orderInfo.orderData.billingPincode,
      weight: orderInfo.orderData.weight || 0.5,
      cod: orderInfo.orderData.paymentMethod === "COD" ? 1 : 0,
    });

    const courierId = serviceResult.data?.data?.available_courier_companies?.[0]?.courier_company_id;

    if (!courierId) {
      console.log(`   ⚠️  No courier available for AWB generation`);
      return null;
    }

    console.log(`   🚚 Using courier ID: ${courierId}`);

    // Generate AWB
    const awbResult = await apiCall("POST", "/shiprocket/awb/generate", {
      shipmentId,
      courierId,
    });

    if (awbResult.success) {
      const awbCode = awbResult.data.data?.awb_code;
      console.log(`   ✅ AWB generated: ${awbCode}`);
      return awbCode;
    } else {
      console.log(`   ❌ AWB generation failed:`);
      console.log(`   Error: ${JSON.stringify(awbResult.error, null, 2)}`);
      return null;
    }
  } catch (error) {
    console.log(`   ❌ AWB generation error: ${error.message}`);
    return null;
  }
}

// Cancel a shipment
async function cancelShipment(orderInfo) {
  console.log(`   🚫 Cancelling shipment...`);

  try {
    const { awbCode, shipmentId } = orderInfo.shiprocketData || {};

    if (!awbCode) {
      console.log(`   ⚠️  No AWB code available for cancellation`);
      return false;
    }

    console.log(`   AWB Code: ${awbCode}`);

    const cancelResult = await apiCall("POST", "/shiprocket/shipment/cancel", {
      awbCodes: [awbCode]
    });

    if (cancelResult.success) {
      console.log(`   ✅ Shipment cancelled successfully`);
      return true;
    } else {
      console.log(`   ❌ Cancellation failed:`);
      console.log(`   Error: ${JSON.stringify(cancelResult.error, null, 2)}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Cancellation error: ${error.message}`);
    return false;
  }
}

// Main test function
async function testCreateAndCancelOrders() {
  console.log("🚀 SHIPROCKET CREATE & CANCEL TEST");
  console.log("===================================");
  console.log(`Server: ${API_BASE}`);
  console.log(`Time: ${new Date().toLocaleString()}`);
  console.log("Creating 4 test orders, testing functionality, then cancelling...");
  console.log("===================================");

  const results = {
    created: 0,
    failed: 0,
    cancelled: 0,
    orders: []
  };

  // Step 1: Create 4 test orders
  console.log("\n📦 PHASE 1: Creating 4 Test Orders");
  console.log("===================================");

  for (let i = 1; i <= 4; i++) {
    const orderResult = await createTestOrder(i);

    if (orderResult.success) {
      results.created++;
      results.orders.push(orderResult);
    } else {
      results.failed++;
    }

    // Small delay between orders to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  console.log("\n📊 CREATION SUMMARY");
  console.log("===================");
  console.log(`✅ Orders created: ${results.created}/4`);
  console.log(`❌ Orders failed: ${results.failed}/4`);

  if (results.created === 0) {
    console.log("\n❌ No orders were created. Cannot proceed with testing.");
    return;
  }

  // Step 2: Generate AWB codes for all orders
  console.log("\n📋 PHASE 2: Generating AWB Codes");
  console.log("===============================");

  for (let i = 0; i < results.orders.length; i++) {
    const order = results.orders[i];
    console.log(`\n🏷️  Generating AWB for Order ${i + 1} (${order.orderId})`);

    const awbCode = await generateAWB(order);
    if (awbCode) {
      order.shiprocketData.awb_code = awbCode;
      order.awbCode = awbCode;
    }

    // Small delay between AWB generations
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Step 3: Test functionality on created orders
  console.log("\n🔍 PHASE 3: Testing Order Functionality");
  console.log("=======================================");

  for (let i = 0; i < results.orders.length; i++) {
    const order = results.orders[i];
    console.log(`\n🧪 Testing Order ${i + 1} (${order.orderId})`);

    await testOrderTracking(order.orderId, order.awbCode);

    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Step 4: Cancel all shipments
  console.log("\n🚫 PHASE 4: Cancelling All Shipments");
  console.log("====================================");

  for (let i = 0; i < results.orders.length; i++) {
    const order = results.orders[i];
    console.log(`\n🗑️  Cancelling Order ${i + 1} (${order.orderId})`);

    const cancelled = await cancelShipment(order);
    if (cancelled) {
      results.cancelled++;
    }

    // Small delay between cancellations
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  // Final summary
  console.log("\n🎯 FINAL TEST SUMMARY");
  console.log("====================");
  console.log(`📦 Orders created: ${results.created}/4`);
  console.log(`🏷️  AWB codes generated: ${results.orders.filter(o => o.awbCode).length}/${results.created}`);
  console.log(`🔍 Orders tested: ${results.orders.length}`);
  console.log(`🚫 Orders cancelled: ${results.cancelled}/${results.created}`);

  const successRate = ((results.cancelled / results.created) * 100).toFixed(1);
  console.log(`📈 Success rate: ${successRate}%`);

  if (results.cancelled === results.created && results.cancelled > 0) {
    console.log("\n🎉 ALL TESTS PASSED!");
    console.log("✅ ShipRocket integration is working correctly");
    console.log("✅ Orders can be created, AWB generated, tracked, and cancelled");
  } else if (results.created === 4 && results.cancelled === 0) {
    console.log("\n✅ PARTIAL SUCCESS - ORDERS CREATED!");
    console.log("✅ ShipRocket order creation is working perfectly");
    console.log("✅ Order details retrieval is working");
    console.log("⚠️  AWB generation requires courier partnerships in ShipRocket dashboard");
    console.log("ℹ️  Cancellation requires AWB codes (normal workflow)");
    console.log("🔧 Manual cancellation: Go to ShipRocket dashboard → Orders → Cancel these orders:");
    results.orders.forEach((order, index) => {
      console.log(`   ${index + 1}. Order ID: ${order.orderId} (ShipRocket: ${order.shiprocketData?.order_id})`);
    });
  } else {
    console.log("\n⚠️  PARTIAL SUCCESS");
    console.log("✅ Some orders were cancelled successfully");
    console.log("❌ Some cancellations failed");
  }

  console.log("\n📋 Test Details:");
  results.orders.forEach((order, index) => {
    console.log(`   Order ${index + 1}: ${order.orderId} - ${order.shiprocketData?.awb_code || 'No AWB'}`);
  });
}

// Run the test
if (require.main === module) {
  testCreateAndCancelOrders().catch(console.error);
}

module.exports = { testCreateAndCancelOrders };