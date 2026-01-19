// seed/cleanupShiprocketDirect.js
/**
 * Direct cleanup script for ShipRocket orders
 * Queries ShipRocket API directly to find and cancel all test orders
 *
 * Usage: node seed/cleanupShiprocketDirect.js
 */

require('dotenv').config({ path: '.env' });
const axios = require("axios");

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";

class ShiprocketCleanup {
  constructor() {
    this.email = process.env.SHIPROCKET_EMAIL;
    this.password = process.env.SHIPROCKET_PASSWORD;
    this.token = null;
  }

  async authenticate() {
    try {
      const response = await axios.post(`${SHIPROCKET_API_BASE}/auth/login`, {
        email: this.email,
        password: this.password,
      });

      this.token = response.data.token;
      console.log("✅ Authenticated with ShipRocket");
      return this.token;
    } catch (error) {
      console.error("❌ ShipRocket authentication failed:", error.response?.data || error.message);
      throw error;
    }
  }

  async getHeaders() {
    const token = await this.authenticate();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  // Get all orders from ShipRocket (paginated)
  async getAllOrders() {
    try {
      const headers = await this.getHeaders();
      const allOrders = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const response = await axios.get(`${SHIPROCKET_API_BASE}/orders`, {
          headers,
          params: {
            page,
            per_page: 50, // Max per page
            sort: 'created_at',
            sort_by: 'DESC'
          }
        });

        const orders = response.data.data || [];
        const testOrders = orders.filter(order =>
          order.order_id && order.order_id.startsWith('TEST-ORDER-')
        );

        allOrders.push(...testOrders);

        // Check if there are more pages
        const totalPages = Math.ceil((response.data.summary?.total || 0) / 50);
        hasMore = page < totalPages && orders.length > 0;
        page++;

        // Safety break to avoid infinite loops
        if (page > 100) break;
      }

      console.log(`📋 Found ${allOrders.length} test orders in ShipRocket`);
      return allOrders;
    } catch (error) {
      console.error("❌ Error fetching orders from ShipRocket:", error.response?.data || error.message);
      return [];
    }
  }

  // Cancel shipments by AWB codes
  async cancelShipments(awbCodes) {
    if (awbCodes.length === 0) {
      console.log("ℹ️  No AWB codes to cancel");
      return { success: 0, failed: 0 };
    }

    try {
      const headers = await this.getHeaders();

      const response = await axios.post(`${SHIPROCKET_API_BASE}/orders/cancel/shipment/awbs`, {
        awb: awbCodes
      }, { headers });

      console.log(`✅ Successfully cancelled ${awbCodes.length} shipments`);
      return { success: awbCodes.length, failed: 0 };
    } catch (error) {
      console.error("❌ Error cancelling shipments:", error.response?.data || error.message);
      return { success: 0, failed: awbCodes.length };
    }
  }

  // Main cleanup function
  async cleanup() {
    console.log("🧹 DIRECT SHIPROCKET CLEANUP");
    console.log("============================");

    try {
      // Get all test orders
      const testOrders = await this.getAllOrders();

      if (testOrders.length === 0) {
        console.log("ℹ️  No test orders found in ShipRocket");
        return;
      }

      // Extract AWB codes
      const awbCodes = testOrders
        .map(order => order.awb_code)
        .filter(awb => awb); // Remove null/undefined

      console.log(`📦 Found ${awbCodes.length} AWB codes to cancel`);

      // Cancel shipments
      const result = await this.cancelShipments(awbCodes);

      console.log("\n📊 CLEANUP SUMMARY");
      console.log("==================");
      console.log(`✅ Successfully cancelled: ${result.success}`);
      console.log(`❌ Failed to cancel: ${result.failed}`);
      console.log(`📋 Total test orders processed: ${testOrders.length}`);

      if (result.success > 0) {
        console.log("\n✅ Direct cleanup completed! ShipRocket test orders have been cancelled.");
        console.log("ℹ️  You can now run fresh tests.");
      }

    } catch (error) {
      console.error("❌ Cleanup failed:", error);
    }
  }
}

// Run cleanup if called directly
if (require.main === module) {
  const cleanup = new ShiprocketCleanup();
  cleanup.cleanup().catch(console.error);
}

module.exports = { ShiprocketCleanup };