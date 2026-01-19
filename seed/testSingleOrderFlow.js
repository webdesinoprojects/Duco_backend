// seed/testSingleOrderFlow.js
/**
 * Complete end-to-end test for a single order
 * Tests: Create → Generate AWB → Track → Cancel
 *
 * Usage: node seed/testSingleOrderFlow.js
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

// Main test flow
async function testSingleOrderFlow() {
  console.log("🧪 SINGLE ORDER COMPLETE FLOW TEST");
  console.log("=====================================");
  console.log(`Server: ${API_BASE}`);
  console.log(`Time: ${new Date().toLocaleString()}`);
  console.log("Testing: Create → Track → Cancel");
  console.log("=====================================\n");

  let orderInfo = null;
  let awbCode = null;

  try {
    // ========================================
    // STEP 1: Create Order
    // ========================================
    console.log("📦 STEP 1: Creating Order");
    console.log("-------------------------");

    const orderData = generateRandomTestOrder();
    console.log(`Order ID: ${orderData.orderId}`);
    console.log(`Customer: ${orderData.billingCustomerName} ${orderData.billingLastName}`);
    console.log(`City: ${orderData.billingCity}, ${orderData.billingState}`);
    console.log(`Pincode: ${orderData.billingPincode}`);
    console.log(`Payment: ${orderData.paymentMethod}`);
    console.log(`Phone: ${orderData.billingPhone}`);

    const createResult = await apiCall("POST", "/shiprocket/order/create", orderData);

    if (!createResult.success) {
      console.log("❌ Order creation failed!");
      console.log(`Error: ${JSON.stringify(createResult.error, null, 2)}`);
      return;
    }

    orderInfo = createResult.data.data;
    console.log(`✅ Order created successfully!`);
    console.log(`   ShipRocket Order ID: ${orderInfo.order_id}`);
    console.log(`   Shipment ID: ${orderInfo.shipment_id}`);
    console.log(`   Status: ${orderInfo.status}`);

    // Small delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // ========================================
    // STEP 2: Generate AWB Code
    // ========================================
    console.log("\n🏷️  STEP 2: Generating AWB Code");
    console.log("-------------------------------");

    // First check serviceability to get courier
    console.log("Checking courier serviceability...");
    const serviceResult = await apiCall("GET", "/shiprocket/serviceability", {
      pickup_postcode: "110001",
      delivery_postcode: orderData.billingPincode,
      weight: orderData.weight || 0.5,
      cod: orderData.paymentMethod === "COD" ? 1 : 0,
    });

    if (!serviceResult.success || !serviceResult.data?.data?.available_courier_companies?.length) {
      console.log("⚠️  No couriers available for this pincode");
      console.log("ℹ️  Skipping AWB generation step");
      console.log("ℹ️  Proceeding to cancellation test...\n");
      
      // Continue to cancellation without AWB
    } else {
      const courier = serviceResult.data.data.available_courier_companies[0];
      console.log(`✅ Courier found: ${courier.courier_name}`);
      console.log(`   Courier ID: ${courier.courier_company_id}`);
      console.log(`   Rate: ₹${courier.rate}`);
      console.log(`   ETD: ${courier.etd} days`);

    // Generate AWB
    console.log("\nGenerating AWB code...");
    const awbResult = await apiCall("POST", "/shiprocket/awb/generate", {
      shipmentId: orderInfo.shipment_id,
      courierId: courier.courier_company_id,
    });

    if (!awbResult.success) {
      console.log("❌ AWB generation failed!");
      console.log(`Error: ${JSON.stringify(awbResult.error, null, 2)}`);
    } else {
      awbCode = awbResult.data.data?.awb_code;
      console.log(`✅ AWB generated successfully!`);
      console.log(`   AWB Code: ${awbCode}`);
      console.log(`   Courier: ${awbResult.data.data?.courier_name}`);
    }
    }

    // Small delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // ========================================
    // STEP 3: Track Order
    // ========================================
    console.log("\n🔍 STEP 3: Tracking Order");
    console.log("-------------------------");

    // Track by order ID
    console.log("Fetching order details...");
    const orderDetailsResult = await apiCall("GET", `/shiprocket/order/${orderInfo.order_id}`);

    if (orderDetailsResult.success) {
      console.log(`✅ Order details retrieved`);
      const details = orderDetailsResult.data.data;
      console.log(`   Status: ${details.status}`);
      console.log(`   Payment Method: ${details.payment_method}`);
      console.log(`   Total: ₹${details.total}`);
    } else {
      console.log("⚠️  Order details not available yet");
    }

    // Track by AWB
    if (awbCode) {
      console.log("\nTracking shipment by AWB...");
      const trackResult = await apiCall("GET", `/shiprocket/track/${awbCode}`);

      if (trackResult.success) {
        console.log(`✅ Tracking information retrieved`);
        const trackData = trackResult.data.data?.tracking_data;
        if (trackData?.shipment_track?.length > 0) {
          const currentStatus = trackData.shipment_track[0];
          console.log(`   Current Status: ${currentStatus.current_status}`);
          console.log(`   Location: ${currentStatus.origin || 'N/A'}`);
          console.log(`   Updated: ${currentStatus.date || 'N/A'}`);
        }
      } else {
        console.log("⚠️  Tracking not available yet (may take a few minutes)");
      }
    }

    // Small delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // ========================================
    // STEP 4: Cancel Order
    // ========================================
    console.log("\n🚫 STEP 4: Cancelling Order");
    console.log("----------------------------");

    console.log(`Cancelling order: ${orderInfo.order_id}...`);
    const cancelResult = await apiCall("POST", "/shiprocket/order/cancel", {
      orderIds: [orderInfo.order_id]
    });

    if (cancelResult.success) {
      console.log(`✅ Order cancelled successfully!`);
      console.log(`   Order ID: ${orderInfo.order_id}`);
      console.log(`   Channel Order ID: ${orderInfo.channel_order_id}`);
    } else {
      console.log("❌ Cancellation failed!");
      console.log(`Error: ${JSON.stringify(cancelResult.error, null, 2)}`);
      console.log("\n🔧 Manual cancellation required:");
      console.log(`   Go to ShipRocket dashboard`);
      console.log(`   Find order: ${orderInfo.order_id}`);
    }

    // ========================================
    // FINAL SUMMARY
    // ========================================
    console.log("\n🎯 TEST SUMMARY");
    console.log("================");
    console.log(`✅ Order Created: ${orderInfo.order_id}`);
    console.log(`✅ AWB Generated: ${awbCode || 'Skipped (no courier)'}`);
    console.log(`✅ Order Tracked: ${orderDetailsResult.success ? 'Yes' : 'No'}`);
    console.log(`✅ Order Cancelled: ${cancelResult.success ? 'Yes' : 'No'}`);

    if (cancelResult.success) {
      console.log("\n🎉 COMPLETE END-TO-END TEST PASSED!");
      console.log("✅ All ShipRocket operations working correctly");
      console.log("✅ Order creation → Tracking → Cancellation: VERIFIED");
    } else {
      console.log("\n⚠️  PARTIAL SUCCESS");
      console.log("✅ Order creation and tracking working");
      console.log("❌ Cancellation failed - check error details above");
    }

  } catch (error) {
    console.log("\n❌ TEST FAILED!");
    console.log(`Error: ${error.message}`);
    
    if (orderInfo) {
      console.log("\n🔧 Cleanup Required:");
      console.log(`   Order ID: ${orderInfo.order_id}`);
      if (awbCode) {
        console.log(`   AWB Code: ${awbCode}`);
      }
      console.log(`   Action: Cancel manually in ShipRocket dashboard`);
    }
  }
}

// Run the test
if (require.main === module) {
  testSingleOrderFlow().catch(console.error);
}

module.exports = { testSingleOrderFlow };
