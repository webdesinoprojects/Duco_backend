// routes/shiprocketRoutes.js
const express = require("express");
const router = express.Router();
const shiprocketController = require("../Controller/shiprocketController");

/**
 * @route   POST /api/shiprocket/order/create
 * @desc    Create a new Shiprocket order
 * @access  Private
 */
router.post("/shiprocket/order/create", shiprocketController.createShiprocketOrder);

/**
 * @route   POST /api/shiprocket/awb/generate
 * @desc    Generate AWB for shipment
 * @access  Private
 */
router.post("/shiprocket/awb/generate", shiprocketController.generateAWB);

/**
 * @route   POST /api/shiprocket/pickup/request
 * @desc    Request pickup for shipment
 * @access  Private
 */
router.post("/shiprocket/pickup/request", shiprocketController.requestPickup);

/**
 * @route   GET /api/shiprocket/track/:awbCode
 * @desc    Track shipment by AWB code
 * @access  Public
 */
router.get("/shiprocket/track/:awbCode", shiprocketController.trackShipment);

/**
 * @route   GET /api/shiprocket/track/order/:orderId
 * @desc    Track shipment by order ID
 * @access  Public
 */
router.get("/shiprocket/track/order/:orderId", shiprocketController.trackByOrderId);

/**
 * @route   GET /api/shiprocket/serviceability
 * @desc    Check courier serviceability
 * @access  Public
 */
router.get("/shiprocket/serviceability", shiprocketController.checkServiceability);

/**
 * @route   POST /api/shiprocket/shipment/cancel
 * @desc    Cancel shipment by AWB codes
 * @access  Private
 */
router.post("/shiprocket/shipment/cancel", shiprocketController.cancelShipment);

/**
 * @route   POST /api/shiprocket/order/cancel
 * @desc    Cancel order by order IDs (works without AWB)
 * @access  Private
 */
router.post("/shiprocket/order/cancel", shiprocketController.cancelOrder);

/**
 * @route   GET /api/shiprocket/order/:orderId
 * @desc    Get order details from Shiprocket
 * @access  Private
 */
router.get("/shiprocket/order/:orderId", shiprocketController.getOrderDetails);

/**
 * @route   POST /api/shiprocket/label/generate
 * @desc    Generate shipping label
 * @access  Private
 */
router.post("/shiprocket/label/generate", shiprocketController.generateLabel);

/**
 * @route   POST /api/shiprocket/manifest/generate
 * @desc    Generate manifest
 * @access  Private
 */
router.post("/shiprocket/manifest/generate", shiprocketController.generateManifest);

/**
 * @route   GET /api/shiprocket/pincode/check
 * @desc    Check pincode serviceability
 * @access  Public
 */
router.get("/shiprocket/pincode/check", shiprocketController.checkPincodeServiceability);

/**
 * @route   GET /api/shiprocket/couriers
 * @desc    Get list of available couriers
 * @access  Public
 */
router.get("/shiprocket/couriers", shiprocketController.getCourierList);

/**
 * @route   GET /api/shiprocket/wallet/balance
 * @desc    Get Shiprocket wallet balance
 * @access  Private
 */
router.get("/shiprocket/wallet/balance", shiprocketController.getWalletBalance);

/**
 * @route   POST /api/shiprocket/return/create
 * @desc    Create return order
 * @access  Private
 */
router.post("/shiprocket/return/create", shiprocketController.createReturn);

/**
 * @route   POST /api/shiprocket/webhook
 * @desc    Receive ShipRocket webhook notifications for real-time tracking updates
 * @access  Public (webhook endpoint)
 */
router.post("/shiprocket/webhook", shiprocketController.handleWebhook);

module.exports = router;
