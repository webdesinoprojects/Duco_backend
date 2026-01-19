// utils/shiprocket.js
const axios = require("axios");

const SHIPROCKET_API_BASE = "https://apiv2.shiprocket.in/v1/external";

class ShiprocketService {
  constructor() {
    this.email = process.env.SHIPROCKET_EMAIL;
    this.password = process.env.SHIPROCKET_PASSWORD;
    this.token = null;
    this.tokenExpiry = null;
  }

  /**
   * Authenticate with Shiprocket and get access token
   */
  async authenticate() {
    try {
      // Check if token is still valid
      if (this.token && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        return this.token;
      }

      const response = await axios.post(`${SHIPROCKET_API_BASE}/auth/login`, {
        email: this.email,
        password: this.password,
      });

      this.token = response.data.token;
      // Token expires in 10 days, set expiry to 9 days from now
      this.tokenExpiry = Date.now() + 9 * 24 * 60 * 60 * 1000;

      return this.token;
    } catch (error) {
      console.error("Shiprocket authentication error:", error.response?.data || error.message);
      throw new Error("Failed to authenticate with Shiprocket");
    }
  }

  /**
   * Get authorization headers
   */
  async getHeaders() {
    const token = await this.authenticate();
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Create a Shiprocket order
   * @param {Object} orderData - Order details
   */
  async createOrder(orderData) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/orders/create/adhoc`,
        orderData,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket create order error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Generate AWB (Airway Bill) for shipment
   * @param {Number} shipmentId - Shiprocket shipment ID
   * @param {Number} courierId - Courier company ID
   */
  async generateAWB(shipmentId, courierId) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/courier/assign/awb`,
        {
          shipment_id: shipmentId,
          courier_id: courierId,
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket generate AWB error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Request pickup for shipment
   * @param {Number} shipmentId - Shiprocket shipment ID
   */
  async requestPickup(shipmentId) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/courier/generate/pickup`,
        {
          shipment_id: [shipmentId],
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket request pickup error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Track shipment by AWB code
   * @param {String} awbCode - AWB tracking number
   */
  async trackShipment(awbCode) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/courier/track/awb/${awbCode}`,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket track shipment error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Track shipment by order ID
   * @param {String} orderId - Order ID
   */
  async trackByOrderId(orderId) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/courier/track?order_id=${orderId}`,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket track by order error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get available courier services for delivery
   * @param {Object} deliveryDetails - Pickup and delivery details
   */
  async getServiceability(deliveryDetails) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/courier/serviceability`,
        {
          headers,
          params: deliveryDetails,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket serviceability error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Cancel shipment by AWB codes
   * @param {Array} awbCodes - Array of AWB codes to cancel
   */
  async cancelShipment(awbCodes) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/orders/cancel/shipment/awbs`,
        {
          awbs: awbCodes,
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket cancel shipment error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Cancel order by order IDs (works without AWB)
   * @param {Array} orderIds - Array of ShipRocket order IDs to cancel
   */
  async cancelOrder(orderIds) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/orders/cancel`,
        {
          ids: orderIds,
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket cancel order error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get order details from Shiprocket
   * @param {String} orderId - Order ID
   */
  async getOrderDetails(orderId) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/orders/show/${orderId}`,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket get order error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Generate shipping label
   * @param {Array} shipmentIds - Array of shipment IDs
   */
  async generateLabel(shipmentIds) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/courier/generate/label`,
        {
          shipment_id: shipmentIds,
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket generate label error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Generate manifest for shipments
   * @param {Array} shipmentIds - Array of shipment IDs
   */
  async generateManifest(shipmentIds) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/manifests/generate`,
        {
          shipment_id: shipmentIds,
        },
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket generate manifest error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Check pincode serviceability
   * @param {String} pickupPincode - Pickup pincode
   * @param {String} deliveryPincode - Delivery pincode
   * @param {Number} weight - Package weight in kg
   * @param {String} codAmount - COD amount (optional)
   */
  async checkPincodeServiceability(pickupPincode, deliveryPincode, weight, codAmount = "0") {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/courier/serviceability`,
        {
          headers,
          params: {
            pickup_postcode: pickupPincode,
            delivery_postcode: deliveryPincode,
            weight: weight,
            cod: codAmount === "0" ? 0 : 1,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket pincode check error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get list of available couriers
   */
  async getCourierList() {
    try {
      const headers = await this.getHeaders();
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/courier/courierListWithCounts`,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket get courier list error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Get Shiprocket wallet balance
   * Note: This endpoint may not be available for all account types
   */
  async getWalletBalance() {
    try {
      const headers = await this.getHeaders();
      // Try the documented endpoint, but handle if not available
      const response = await axios.get(
        `${SHIPROCKET_API_BASE}/account/wallet-balance`,
        { headers }
      );
      return response.data;
    } catch (error) {
      // If 404, wallet balance is not available for this account
      if (error.response?.status === 404) {
        console.warn("Wallet balance endpoint not available for this ShipRocket account");
        return { 
          success: false, 
          message: "Wallet balance not available for this account type",
          balance: 0 
        };
      }
      console.error("Shiprocket wallet balance error:", error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Create return order
   * @param {Object} returnData - Return order details
   */
  async createReturn(returnData) {
    try {
      const headers = await this.getHeaders();
      const response = await axios.post(
        `${SHIPROCKET_API_BASE}/orders/create/return`,
        returnData,
        { headers }
      );
      return response.data;
    } catch (error) {
      console.error("Shiprocket create return error:", error.response?.data || error.message);
      throw error;
    }
  }
}

module.exports = new ShiprocketService();
