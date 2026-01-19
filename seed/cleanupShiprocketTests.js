// seed/cleanupShiprocketTests.js
/**
 * Cleanup script for ShipRocket test orders
 * Cancels all existing test orders before running fresh tests
 *
 * Usage: node seed/cleanupShiprocketTests.js
 */

const mongoose = require("mongoose");
const axios = require("axios");

const API_BASE = "http://localhost:3000/api";

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect("mongodb://localhost:27017/duco", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    process.exit(1);
  }
}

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

// Get all test orders from database
async function getTestOrders() {
  try {
    const Order = mongoose.model("Order", new mongoose.Schema({}, { strict: false }));

    // Find orders with ShipRocket data that are test orders
    const testOrders = await Order.find({
      "shiprocket.orderId": { $exists: true },
      "shiprocket.orderId": { $regex: /^TEST-ORDER-/ },
    }).select("_id shiprocket");

    console.log(`📋 Found ${testOrders.length} test orders with ShipRocket data`);
    return testOrders;
  } catch (error) {
    console.error("❌ Error fetching test orders:", error);
    return [];
  }
}

// Cancel shipments for test orders
async function cancelTestShipments(orders) {
  let cancelledCount = 0;
  let errorCount = 0;

  for (const order of orders) {
    try {
      const { awbCode, shipmentId } = order.shiprocket || {};

      if (awbCode) {
        console.log(`🔄 Cancelling shipment with AWB: ${awbCode}`);

        const cancelResult = await apiCall("POST", "/shiprocket/shipment/cancel", {
          awbCodes: [awbCode]
        });

        if (cancelResult.success) {
          console.log(`✅ Cancelled AWB: ${awbCode}`);
          cancelledCount++;
        } else {
          console.log(`❌ Failed to cancel AWB ${awbCode}:`, cancelResult.error?.message);
          errorCount++;
        }
      } else {
        console.log(`⚠️  No AWB code found for order ${order._id}`);
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error cancelling order ${order._id}:`, error);
      errorCount++;
    }
  }

  return { cancelledCount, errorCount };
}

// Main cleanup function
async function cleanupShiprocketTests() {
  console.log("🧹 CLEANUP SHIPROCKET TEST ORDERS");
  console.log("=================================");

  // Connect to database
  await connectDB();

  try {
    // Get all test orders
    const testOrders = await getTestOrders();

    if (testOrders.length === 0) {
      console.log("ℹ️  No test orders found to clean up");
      return;
    }

    // Cancel shipments
    console.log("\n🔄 Cancelling test shipments...");
    const { cancelledCount, errorCount } = await cancelTestShipments(testOrders);

    console.log("\n📊 CLEANUP SUMMARY");
    console.log("==================");
    console.log(`✅ Successfully cancelled: ${cancelledCount}`);
    console.log(`❌ Failed to cancel: ${errorCount}`);
    console.log(`📋 Total test orders processed: ${testOrders.length}`);

    if (cancelledCount > 0) {
      console.log("\n✅ Cleanup completed! You can now run fresh tests.");
    } else {
      console.log("\n⚠️  No shipments were cancelled. They may already be cancelled or have no AWB codes.");
    }

  } catch (error) {
    console.error("❌ Cleanup failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("📪 Disconnected from MongoDB");
  }
}

// Run cleanup if called directly
if (require.main === module) {
  cleanupShiprocketTests().catch(console.error);
}

module.exports = { cleanupShiprocketTests };