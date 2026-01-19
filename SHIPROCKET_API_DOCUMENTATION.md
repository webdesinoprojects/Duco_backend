# 📦 ShipRocket API Documentation

**Version:** 1.0.0  
**Last Updated:** January 19, 2026  
**Base URL:** `http://localhost:3000/api/shiprocket` (Development)  
**Production URL:** `https://yourdomain.com/api/shiprocket`

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Order Management](#order-management)
4. [Tracking & Monitoring](#tracking--monitoring)
5. [Serviceability & Delivery](#serviceability--delivery)
6. [Shipment Operations](#shipment-operations)
7. [Webhooks](#webhooks)
8. [Error Handling](#error-handling)
9. [Frontend Integration Examples](#frontend-integration-examples)

---

## 🔍 Overview

This documentation covers all ShipRocket API endpoints integrated in the frontend application. All endpoints return a consistent response structure and support real-time order tracking, delivery verification, and shipment management.

### Base Response Structure

All successful API responses follow this structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data specific to the endpoint
  }
}
```

### Error Response Structure

All error responses follow this structure:

```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "error": {
    // Additional error details
  }
}
```

---

## 🔐 Authentication

ShipRocket API uses Bearer token authentication. The backend handles authentication automatically - frontend doesn't need to manage ShipRocket credentials.

**Backend Authentication Flow:**
1. Backend authenticates with ShipRocket using email/password
2. Receives JWT Bearer token
3. Automatically includes token in all API requests
4. Token is cached and refreshed as needed

**Frontend Integration:** No authentication required - all endpoints are publicly accessible or protected by your application's authentication.

---

## 📦 Order Management

### 1. Create ShipRocket Order

**Endpoint:** `POST /api/shiprocket/order/create`

**Description:** Creates a new order in ShipRocket for shipping and tracking.

**Request Headers:**
```json
{
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "orderId": "ORDER-123456",
  "orderDate": "2026-01-19T10:00:00Z",
  "pickupLocation": "Primary",
  "channelId": "",
  "billingCustomerName": "John",
  "billingLastName": "Doe",
  "billingAddress": "123 Main Street",
  "billingCity": "Mumbai",
  "billingPincode": "400001",
  "billingState": "Maharashtra",
  "billingCountry": "India",
  "billingEmail": "john.doe@example.com",
  "billingPhone": "9876543210",
  "shippingIsBilling": true,
  "shippingCustomerName": "John",
  "shippingLastName": "Doe",
  "shippingAddress": "123 Main Street",
  "shippingCity": "Mumbai",
  "shippingPincode": "400001",
  "shippingState": "Maharashtra",
  "shippingCountry": "India",
  "shippingEmail": "john.doe@example.com",
  "shippingPhone": "9876543210",
  "orderItems": [
    {
      "name": "Premium T-Shirt",
      "sku": "TSHIRT-001",
      "units": 2,
      "selling_price": 499,
      "discount": 50,
      "tax": 0,
      "hsn": 0
    }
  ],
  "paymentMethod": "Prepaid",
  "shippingCharges": 0,
  "giftwrapCharges": 0,
  "transactionCharges": 0,
  "totalDiscount": 100,
  "subTotal": 898,
  "length": 10,
  "breadth": 10,
  "height": 10,
  "weight": 0.5
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `orderId` | String | Yes | Unique order identifier from your system |
| `orderDate` | String (ISO 8601) | No | Order creation date (defaults to current time) |
| `pickupLocation` | String | No | Pickup location name (default: "Primary") |
| `billingCustomerName` | String | Yes | Customer first name |
| `billingLastName` | String | No | Customer last name |
| `billingAddress` | String | Yes | Complete billing address |
| `billingCity` | String | Yes | Billing city name |
| `billingPincode` | String | Yes | 6-digit billing pincode |
| `billingState` | String | Yes | Billing state name |
| `billingCountry` | String | No | Country (default: "India") |
| `billingEmail` | String | Yes | Customer email address |
| `billingPhone` | String | Yes | 10-digit phone number |
| `shippingIsBilling` | Boolean | No | Use billing address for shipping (default: true) |
| `orderItems` | Array | Yes | List of order items (at least 1 required) |
| `orderItems[].name` | String | Yes | Product name |
| `orderItems[].sku` | String | Yes | Product SKU code |
| `orderItems[].units` | Number | Yes | Quantity ordered |
| `orderItems[].selling_price` | Number | Yes | Price per unit |
| `paymentMethod` | String | Yes | "Prepaid" or "COD" |
| `subTotal` | Number | Yes | Order total amount |
| `length` | Number | No | Package length in cm (default: 10) |
| `breadth` | Number | No | Package breadth in cm (default: 10) |
| `height` | Number | No | Package height in cm (default: 10) |
| `weight` | Number | No | Package weight in kg (default: 0.5) |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Shiprocket order created successfully",
  "data": {
    "order_id": 1142655173,
    "shipment_id": 1139011485,
    "status": "NEW",
    "status_code": 1,
    "onboarding_completed_now": 0,
    "awb_code": null,
    "courier_company_id": null,
    "courier_name": null
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `order_id` | Number | ShipRocket order ID |
| `shipment_id` | Number | ShipRocket shipment ID |
| `status` | String | Order status ("NEW", "READY", etc.) |
| `awb_code` | String/null | Airway Bill number (null until generated) |
| `courier_company_id` | Number/null | Assigned courier ID |
| `courier_name` | String/null | Assigned courier name |

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Order ID and order items are required",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": "Missing required fields"
  }
}
```

**Frontend Usage Example:**
```javascript
import shiprocketService from '../Service/shiprocketService';

const createShipment = async (orderData) => {
  try {
    const result = await shiprocketService.createOrder({
      orderId: "ORD-12345",
      billingCustomerName: "John",
      billingAddress: "123 Main St",
      billingCity: "Mumbai",
      billingPincode: "400001",
      billingState: "Maharashtra",
      billingEmail: "john@example.com",
      billingPhone: "9876543210",
      orderItems: [{
        name: "T-Shirt",
        sku: "TSH-001",
        units: 1,
        selling_price: 499
      }],
      paymentMethod: "Prepaid",
      subTotal: 499
    });
    
    console.log('Order created:', result.data.order_id);
  } catch (error) {
    console.error('Order creation failed:', error);
  }
};
```

---

### 2. Get Order Details

**Endpoint:** `GET /api/shiprocket/order/:orderId`

**Description:** Retrieves complete order details from ShipRocket.

**Request Parameters:**

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `orderId` | Number | URL Path | Yes | ShipRocket order ID |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Order details retrieved successfully",
  "data": {
    "id": 1142655173,
    "channel_id": "",
    "channel_name": "",
    "courier_company_id": null,
    "courier_name": null,
    "awb_code": null,
    "order_id": "ORDER-123456",
    "order_date": "2026-01-19 10:00:00",
    "pickup_location": "Primary",
    "billing_customer_name": "John",
    "billing_last_name": "Doe",
    "billing_address": "123 Main Street",
    "billing_city": "Mumbai",
    "billing_pincode": "400001",
    "billing_state": "Maharashtra",
    "billing_country": "India",
    "billing_email": "john.doe@example.com",
    "billing_phone": "9876543210",
    "shipping_is_billing": true,
    "shipping_customer_name": "John",
    "shipping_last_name": "Doe",
    "shipping_address": "123 Main Street",
    "shipping_city": "Mumbai",
    "shipping_pincode": "400001",
    "shipping_state": "Maharashtra",
    "shipping_country": "India",
    "shipping_email": "john.doe@example.com",
    "shipping_phone": "9876543210",
    "order_items": [
      {
        "name": "Premium T-Shirt",
        "sku": "TSHIRT-001",
        "units": 2,
        "selling_price": "499",
        "discount": "50",
        "tax": "0",
        "hsn": 0
      }
    ],
    "payment_method": "Prepaid",
    "shipping_charges": "0",
    "giftwrap_charges": "0",
    "transaction_charges": "0",
    "total_discount": "100",
    "sub_total": 898,
    "length": 10,
    "breadth": 10,
    "height": 10,
    "weight": "0.5",
    "status": "NEW",
    "status_code": 1
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Order not found",
  "error": {
    "error_id": "019bd632-684c-73d3-a60c-e4161c66e779",
    "message": "record not found",
    "status_code": 404
  }
}
```

**Frontend Usage Example:**
```javascript
const fetchOrderDetails = async (orderId) => {
  try {
    const result = await shiprocketService.getOrderDetails(orderId);
    console.log('Order status:', result.data.status);
    console.log('AWB Code:', result.data.awb_code);
  } catch (error) {
    console.error('Failed to fetch order:', error);
  }
};
```

---

### 3. Cancel Order

**Endpoint:** `POST /api/shiprocket/order/cancel`

**Description:** Cancels one or more ShipRocket orders (works even without AWB).

**Request Body:**
```json
{
  "orderIds": [1142655173, 1142655174]
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `orderIds` | Array[Number] | Yes | Array of ShipRocket order IDs to cancel |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Orders cancelled successfully",
  "data": {
    "message": "Orders cancelled successfully",
    "cancelled_orders": [1142655173, 1142655174]
  }
}
```

**Frontend Usage Example:**
```javascript
const cancelOrders = async (orderIds) => {
  try {
    const result = await shiprocketService.cancelOrder(orderIds);
    console.log('Cancelled orders:', result.data.cancelled_orders);
  } catch (error) {
    console.error('Cancellation failed:', error);
  }
};
```

---

## 🚚 Tracking & Monitoring

### 4. Track Shipment by AWB Code

**Endpoint:** `GET /api/shiprocket/track/:awbCode`

**Description:** Track shipment status using Airway Bill (AWB) number.

**Request Parameters:**

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `awbCode` | String | URL Path | Yes | Airway Bill tracking number |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Tracking information retrieved successfully",
  "data": {
    "tracking_data": {
      "track_status": 1,
      "shipment_status": "Delivered",
      "shipment_track": [
        {
          "id": 1,
          "awb_code": "SR123456789",
          "courier_company_id": 1,
          "shipment_id": 1139011485,
          "order_id": 1142655173,
          "pickup_date": "2026-01-19 10:30:00",
          "delivered_date": "2026-01-21 16:45:00",
          "weight": "0.5",
          "packages": 1,
          "current_status": "Delivered",
          "delivered_to": "John Doe",
          "destination": "Mumbai",
          "consignee_name": "John Doe",
          "origin": "Delhi",
          "courier_agent_details": null,
          "edd": "2026-01-21"
        }
      ],
      "shipment_track_activities": [
        {
          "date": "2026-01-21 16:45:00",
          "status": "Delivered",
          "activity": "Shipment delivered to John Doe",
          "location": "Mumbai, Maharashtra",
          "sr-status": "8",
          "sr-status-label": "Delivered"
        },
        {
          "date": "2026-01-21 09:30:00",
          "status": "Out for Delivery",
          "activity": "Shipment out for delivery",
          "location": "Mumbai Hub",
          "sr-status": "7",
          "sr-status-label": "Out For Delivery"
        },
        {
          "date": "2026-01-20 14:20:00",
          "status": "In Transit",
          "activity": "Shipment in transit",
          "location": "Delhi Hub",
          "sr-status": "6",
          "sr-status-label": "In Transit"
        },
        {
          "date": "2026-01-19 10:30:00",
          "status": "Picked Up",
          "activity": "Shipment picked up from origin",
          "location": "Delhi Warehouse",
          "sr-status": "5",
          "sr-status-label": "Picked Up"
        }
      ]
    }
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `track_status` | Number | Tracking status code (1 = Active) |
| `shipment_status` | String | Current shipment status |
| `shipment_track` | Array | Shipment tracking summary |
| `shipment_track_activities` | Array | Detailed tracking timeline |
| `current_status` | String | Latest shipment status |
| `edd` | String | Estimated delivery date |

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Tracking information not found",
  "error": {
    "message": "AWB code not found or invalid"
  }
}
```

**Frontend Usage Example:**
```javascript
const trackShipment = async (awbCode) => {
  try {
    const result = await shiprocketService.trackByAWB(awbCode);
    const activities = result.data.tracking_data.shipment_track_activities;
    
    activities.forEach(activity => {
      console.log(`${activity.date}: ${activity.status} - ${activity.activity}`);
    });
  } catch (error) {
    console.error('Tracking failed:', error);
  }
};
```

---

### 5. Track Shipment by Order ID

**Endpoint:** `GET /api/shiprocket/track/order/:orderId`

**Description:** Track shipment using your original order ID.

**Request Parameters:**

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `orderId` | String | URL Path | Yes | Your system's order ID |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Tracking information retrieved successfully",
  "data": {
    // Same structure as Track by AWB response
    "tracking_data": {
      "track_status": 1,
      "shipment_status": "In Transit",
      "shipment_track": [...],
      "shipment_track_activities": [...]
    }
  }
}
```

**Frontend Usage Example:**
```javascript
const trackByOrderId = async (orderId) => {
  try {
    const result = await shiprocketService.trackByOrderId(orderId);
    console.log('Shipment status:', result.data.tracking_data.shipment_status);
  } catch (error) {
    console.error('Tracking failed:', error);
  }
};
```

---

## 📍 Serviceability & Delivery

### 6. Check Pincode Serviceability

**Endpoint:** `GET /api/shiprocket/pincode/check`

**Description:** Check if delivery is available to a specific pincode and get courier options.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `pickupPincode` | String | Yes | 6-digit pickup location pincode |
| `deliveryPincode` | String | Yes | 6-digit delivery destination pincode |
| `weight` | Number | Yes | Package weight in kg |
| `codAmount` | Number | No | COD amount (default: "0") |

**Example Request:**
```
GET /api/shiprocket/pincode/check?pickupPincode=110001&deliveryPincode=400001&weight=0.5&codAmount=0
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Pincode serviceability check completed",
  "data": {
    "delivery_postcode": "400001",
    "pickup_postcode": "110001",
    "weight": 0.5,
    "cod": 0,
    "is_serviceable": true,
    "available_courier_companies": [
      {
        "courier_company_id": 1,
        "courier_name": "Delhivery Surface",
        "rate": 45.5,
        "etd": "2-3 days",
        "estimated_delivery_days": "2026-01-21",
        "cod_charges": 0,
        "freight_charge": 45.5,
        "rating": 4.5,
        "is_surface": true,
        "recommendation_score": 8.5
      },
      {
        "courier_company_id": 12,
        "courier_name": "BlueDart",
        "rate": 68.0,
        "etd": "1-2 days",
        "estimated_delivery_days": "2026-01-20",
        "cod_charges": 0,
        "freight_charge": 68.0,
        "rating": 4.8,
        "is_surface": false,
        "recommendation_score": 9.2
      }
    ]
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `is_serviceable` | Boolean | Whether delivery is available |
| `available_courier_companies` | Array | List of available couriers |
| `courier_name` | String | Courier company name |
| `rate` | Number | Shipping cost |
| `etd` | String | Estimated delivery time |
| `estimated_delivery_days` | String | Expected delivery date |
| `rating` | Number | Courier rating (0-5) |
| `recommendation_score` | Number | Recommendation score (0-10) |

**Error Response (422 Unprocessable Entity):**
```json
{
  "success": false,
  "message": "Invalid pincode or serviceability check failed",
  "error": {
    "message": "Required field missing",
    "errors": {
      "delivery_postcode": ["Invalid Delivery Pincode"]
    },
    "status_code": 422
  }
}
```

**Frontend Usage Example:**
```javascript
const checkDelivery = async (deliveryPincode) => {
  try {
    const result = await shiprocketService.checkPincodeServiceability(
      '110001',  // pickup pincode
      deliveryPincode,
      0.5  // weight
    );
    
    if (result.data.is_serviceable) {
      const couriers = result.data.available_courier_companies;
      console.log(`${couriers.length} couriers available`);
      console.log('Fastest delivery:', couriers[0].etd);
    } else {
      console.log('Delivery not available to this pincode');
    }
  } catch (error) {
    console.error('Serviceability check failed:', error);
  }
};
```

---

### 7. Check Courier Serviceability

**Endpoint:** `GET /api/shiprocket/serviceability`

**Description:** Get detailed courier serviceability information with pricing.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `pickupPostcode` | String | Yes | 6-digit pickup pincode |
| `deliveryPostcode` | String | Yes | 6-digit delivery pincode |
| `weight` | Number | Yes | Package weight in kg |
| `cod` | Number | No | COD amount (default: 0) |

**Example Request:**
```
GET /api/shiprocket/serviceability?pickupPostcode=110001&deliveryPostcode=400001&weight=0.5&cod=0
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Serviceability information retrieved",
  "data": {
    "available_courier_companies": [
      {
        "courier_company_id": 1,
        "courier_name": "Delhivery Surface",
        "city": "Mumbai",
        "rate": 45.5,
        "estimated_delivery_days": "2026-01-21",
        "etd": "2-3 days",
        "is_hyperlocal": false,
        "is_surface": true,
        "pickup_performance": 4.5,
        "rating": 4.5,
        "recommendation_score": 8.5,
        "cod_charges": 0,
        "cod_multiplier": 0,
        "freight_charge": 45.5,
        "min_weight": 0.5,
        "weight_cases": [],
        "call_before_delivery": "Not Available",
        "mode": "Surface"
      }
    ]
  }
}
```

**Frontend Usage Example:**
```javascript
const getShippingOptions = async (deliveryPincode, weight) => {
  try {
    const result = await shiprocketService.checkServiceability(
      '110001',
      deliveryPincode,
      weight,
      0
    );
    
    const options = result.data.available_courier_companies.map(courier => ({
      name: courier.courier_name,
      cost: courier.rate,
      delivery: courier.etd
    }));
    
    return options;
  } catch (error) {
    console.error('Failed to get shipping options:', error);
    return [];
  }
};
```

---

## 📮 Shipment Operations

### 8. Generate AWB

**Endpoint:** `POST /api/shiprocket/awb/generate`

**Description:** Generate Airway Bill (AWB) number for a shipment.

**Request Body:**
```json
{
  "shipmentId": 1139011485,
  "courierId": 1
}
```

**Request Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `shipmentId` | Number | Yes | ShipRocket shipment ID |
| `courierId` | Number | Yes | Selected courier company ID |

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "AWB generated successfully",
  "data": {
    "awb_code": "SR123456789",
    "courier_company_id": 1,
    "courier_name": "Delhivery",
    "shipment_id": 1139011485,
    "response": {
      "data": {
        "awb_code": "SR123456789",
        "courier_company_id": 1,
        "courier_name": "Delhivery"
      }
    }
  }
}
```

**Frontend Usage Example:**
```javascript
const generateTrackingNumber = async (shipmentId, courierId) => {
  try {
    const result = await shiprocketService.generateAWB(shipmentId, courierId);
    console.log('AWB Code:', result.data.awb_code);
    console.log('Courier:', result.data.courier_name);
  } catch (error) {
    console.error('AWB generation failed:', error);
  }
};
```

---

### 9. Request Pickup

**Endpoint:** `POST /api/shiprocket/pickup/request`

**Description:** Request courier pickup for a shipment.

**Request Body:**
```json
{
  "shipmentId": 1139011485
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Pickup requested successfully",
  "data": {
    "pickup_scheduled_date": "2026-01-20",
    "pickup_token_number": "PKP123456",
    "status": "Pickup Scheduled"
  }
}
```

**Frontend Usage Example:**
```javascript
const schedulePickup = async (shipmentId) => {
  try {
    const result = await shiprocketService.requestPickup(shipmentId);
    console.log('Pickup scheduled for:', result.data.pickup_scheduled_date);
  } catch (error) {
    console.error('Pickup request failed:', error);
  }
};
```

---

### 10. Generate Shipping Label

**Endpoint:** `POST /api/shiprocket/label/generate`

**Description:** Generate shipping label PDF for shipments.

**Request Body:**
```json
{
  "shipmentIds": [1139011485, 1139011486]
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Label generated successfully",
  "data": {
    "label_url": "https://shiprocket.in/labels/SR123456789.pdf",
    "label_created": 1,
    "response": {
      "label_url": "https://shiprocket.in/labels/SR123456789.pdf"
    }
  }
}
```

**Frontend Usage Example:**
```javascript
const downloadLabel = async (shipmentIds) => {
  try {
    const result = await shiprocketService.generateLabel(shipmentIds);
    window.open(result.data.label_url, '_blank');
  } catch (error) {
    console.error('Label generation failed:', error);
  }
};
```

---

### 11. Cancel Shipment

**Endpoint:** `POST /api/shiprocket/shipment/cancel`

**Description:** Cancel shipments using AWB codes.

**Request Body:**
```json
{
  "awbCodes": ["SR123456789", "SR987654321"]
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Shipments cancelled successfully",
  "data": {
    "message": "Shipment cancelled successfully",
    "awb_codes": ["SR123456789", "SR987654321"]
  }
}
```

**Frontend Usage Example:**
```javascript
const cancelShipments = async (awbCodes) => {
  try {
    const result = await shiprocketService.cancelShipment(awbCodes);
    console.log('Cancelled AWBs:', result.data.awb_codes);
  } catch (error) {
    console.error('Cancellation failed:', error);
  }
};
```

---

## 🔔 Webhooks

### 12. ShipRocket Webhook Handler

**Endpoint:** `POST /api/shiprocket/webhook`

**Description:** Receives real-time tracking updates from ShipRocket.

**Authentication:** None (webhook endpoint)

**Request Body (ShipRocket sends):**
```json
{
  "awb": "SR123456789",
  "order_id": "ORDER-123456",
  "shipment_id": 1139011485,
  "current_status": "DELIVERED",
  "current_status_code": "DL",
  "courier_name": "Delhivery",
  "pickup_scheduled_date": "2026-01-19T10:00:00Z",
  "delivered_date": "2026-01-21T16:45:00Z",
  "current_timestamp": "2026-01-21T16:45:00Z",
  "activity": "Shipment delivered to John Doe",
  "location": "Mumbai, Maharashtra"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Webhook processed successfully",
  "data": {
    "orderId": "ORDER-123456",
    "status": "Delivered",
    "trackingStatus": "DELIVERED",
    "awbCode": "SR123456789",
    "courierName": "Delhivery"
  }
}
```

**Order Not Found Response (200 OK):**
```json
{
  "success": true,
  "message": "Webhook received but order not found",
  "data": {
    "orderId": "ORDER-123456",
    "shipmentId": 1139011485,
    "awbCode": "SR123456789",
    "processed": false,
    "reason": "Order not found in database"
  }
}
```

**Error Response (200 OK - Always returns 200):**
```json
{
  "success": false,
  "message": "Webhook processing failed",
  "data": {
    "error": "Error message",
    "processed": false
  }
}
```

**Webhook Configuration (In ShipRocket Dashboard):**
- **URL:** `https://yourdomain.com/api/shiprocket/webhook`
- **Method:** POST
- **Content-Type:** application/json
- **Authentication:** None

**Status Mapping:**

| ShipRocket Status | Your Order Status |
|-------------------|-------------------|
| PICKUP SCHEDULED | Processing |
| PICKED UP | Shipped |
| IN TRANSIT | Shipped |
| OUT FOR DELIVERY | Shipped |
| DELIVERED | Delivered |
| CANCELLED | Cancelled |
| RTO INITIATED | Processing |
| RTO DELIVERED | Cancelled |

---

## 🔍 Additional Endpoints

### 13. Get Courier List

**Endpoint:** `GET /api/shiprocket/couriers`

**Description:** Get list of all available courier companies.

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Courier list retrieved successfully",
  "data": {
    "couriers": [
      {
        "id": 1,
        "name": "Delhivery Surface",
        "is_surface": true,
        "rating": 4.5
      },
      {
        "id": 12,
        "name": "BlueDart",
        "is_surface": false,
        "rating": 4.8
      }
    ]
  }
}
```

---

### 14. Get Wallet Balance

**Endpoint:** `GET /api/shiprocket/wallet/balance`

**Description:** Get current ShipRocket wallet balance.

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Wallet balance retrieved successfully",
  "data": {
    "balance": 5000.50,
    "currency": "INR"
  }
}
```

---

### 15. Create Return Order

**Endpoint:** `POST /api/shiprocket/return/create`

**Description:** Create a return shipment order.

**Request Body:**
```json
{
  "orderId": "ORDER-123456",
  "orderDate": "2026-01-19T10:00:00Z",
  "pickupCustomerName": "John Doe",
  "pickupAddress": "123 Main Street",
  "pickupCity": "Mumbai",
  "pickupPincode": "400001",
  "pickupState": "Maharashtra",
  "pickupPhone": "9876543210",
  "returnItems": [
    {
      "name": "Premium T-Shirt",
      "sku": "TSHIRT-001",
      "units": 1,
      "selling_price": 499
    }
  ]
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Return order created successfully",
  "data": {
    "return_id": 123456,
    "order_id": "ORDER-123456",
    "status": "Return Initiated"
  }
}
```

---

## ⚠️ Error Handling

### HTTP Status Codes

| Status Code | Description | When It Occurs |
|-------------|-------------|----------------|
| 200 | Success | Request completed successfully |
| 400 | Bad Request | Invalid request parameters or missing required fields |
| 404 | Not Found | Resource (order, tracking) not found |
| 422 | Unprocessable Entity | Validation failed (invalid pincode, etc.) |
| 500 | Internal Server Error | Server or ShipRocket API error |

### Common Error Codes

| Error Code | Description | Solution |
|------------|-------------|----------|
| `VALIDATION_ERROR` | Required fields missing or invalid | Check request parameters |
| `ORDER_NOT_FOUND` | Order ID doesn't exist | Verify order ID is correct |
| `AWB_NOT_FOUND` | AWB code doesn't exist | Verify AWB code or wait for generation |
| `PINCODE_INVALID` | Invalid pincode format | Use 6-digit numeric pincode |
| `SERVICEABILITY_ERROR` | Delivery not available | Check alternate pincodes |
| `AUTHENTICATION_ERROR` | ShipRocket authentication failed | Contact backend admin |

### Error Response Examples

**Validation Error:**
```json
{
  "success": false,
  "message": "Order ID and order items are required",
  "error": {
    "code": "VALIDATION_ERROR",
    "fields": ["orderId", "orderItems"]
  }
}
```

**Not Found Error:**
```json
{
  "success": false,
  "message": "Order not found",
  "error": {
    "code": "ORDER_NOT_FOUND",
    "order_id": "999999999"
  }
}
```

**Serviceability Error:**
```json
{
  "success": false,
  "message": "Delivery not available to this pincode",
  "error": {
    "code": "SERVICEABILITY_ERROR",
    "pincode": "999999"
  }
}
```

---

## 💡 Frontend Integration Examples

### Complete Order Flow Example

```javascript
import shiprocketService from '../Service/shiprocketService';

// 1. Check delivery availability before checkout
const checkDeliveryAvailability = async (deliveryPincode, weight) => {
  try {
    const result = await shiprocketService.checkPincodeServiceability(
      '110001',  // Your warehouse pincode
      deliveryPincode,
      weight
    );
    
    if (result.success && result.data.is_serviceable) {
      const couriers = result.data.available_courier_companies;
      return {
        available: true,
        estimatedDelivery: couriers[0].estimated_delivery_days,
        shippingCost: couriers[0].rate
      };
    }
    
    return { available: false };
  } catch (error) {
    console.error('Serviceability check failed:', error);
    return { available: false, error: error.message };
  }
};

// 2. Create shipment after order confirmation
const createShipmentAfterOrder = async (orderData) => {
  try {
    const shipmentData = {
      orderId: orderData.orderId,
      billingCustomerName: orderData.customer.firstName,
      billingLastName: orderData.customer.lastName,
      billingAddress: orderData.address.street,
      billingCity: orderData.address.city,
      billingPincode: orderData.address.pincode,
      billingState: orderData.address.state,
      billingEmail: orderData.customer.email,
      billingPhone: orderData.customer.phone,
      orderItems: orderData.items.map(item => ({
        name: item.name,
        sku: item.sku,
        units: item.quantity,
        selling_price: item.price
      })),
      paymentMethod: orderData.paymentMethod,
      subTotal: orderData.total,
      weight: calculateWeight(orderData.items)
    };
    
    const result = await shiprocketService.createOrder(shipmentData);
    
    if (result.success) {
      // Store ShipRocket IDs in your database
      await updateOrderWithShipRocketData(orderData.orderId, {
        shiprocketOrderId: result.data.order_id,
        shiprocketShipmentId: result.data.shipment_id
      });
      
      return {
        success: true,
        orderId: result.data.order_id,
        shipmentId: result.data.shipment_id
      };
    }
  } catch (error) {
    console.error('Shipment creation failed:', error);
    return { success: false, error: error.message };
  }
};

// 3. Track order in real-time
const TrackingComponent = ({ orderId }) => {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchTracking = async () => {
      try {
        const result = await shiprocketService.trackByOrderId(orderId);
        if (result.success) {
          setTrackingData(result.data.tracking_data);
        }
      } catch (error) {
        console.error('Tracking fetch failed:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTracking();
    
    // Refresh tracking every 5 minutes
    const interval = setInterval(fetchTracking, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [orderId]);
  
  if (loading) return <LoadingSpinner />;
  
  return (
    <div className="tracking-timeline">
      <h3>Shipment Status: {trackingData?.shipment_status}</h3>
      {trackingData?.shipment_track_activities?.map((activity, index) => (
        <div key={index} className="tracking-step">
          <div className="date">{new Date(activity.date).toLocaleString()}</div>
          <div className="status">{activity.status}</div>
          <div className="activity">{activity.activity}</div>
          <div className="location">{activity.location}</div>
        </div>
      ))}
    </div>
  );
};

// Helper function
const calculateWeight = (items) => {
  return items.reduce((total, item) => {
    return total + (item.weight * item.quantity);
  }, 0);
};
```

### React Hook for ShipRocket

```javascript
import { useState, useEffect } from 'react';
import shiprocketService from '../Service/shiprocketService';

export const useShipRocketTracking = (orderId) => {
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchTracking = async () => {
      if (!orderId) return;
      
      try {
        setLoading(true);
        const result = await shiprocketService.trackByOrderId(orderId);
        
        if (result.success) {
          setTrackingData(result.data.tracking_data);
          setError(null);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTracking();
  }, [orderId]);
  
  return { trackingData, loading, error };
};

// Usage in component
const OrderDetailsPage = ({ orderId }) => {
  const { trackingData, loading, error } = useShipRocketTracking(orderId);
  
  if (loading) return <div>Loading tracking...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <div>
      <h2>Order Status: {trackingData?.shipment_status}</h2>
      {/* Display tracking timeline */}
    </div>
  );
};
```

---

## 🔐 Security Best Practices

1. **Environment Variables:** Always use environment variables for API URLs
   ```javascript
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
   ```

2. **Error Handling:** Never expose sensitive error details to users
   ```javascript
   catch (error) {
     console.error('Detailed error:', error);
     showUserMessage('Unable to process request. Please try again.');
   }
   ```

3. **Input Validation:** Validate all user inputs before API calls
   ```javascript
   if (!/^\d{6}$/.test(pincode)) {
     throw new Error('Pincode must be 6 digits');
   }
   ```

4. **Rate Limiting:** Implement debounce for frequent API calls
   ```javascript
   const debouncedCheck = debounce(checkServiceability, 500);
   ```

---

## 📊 Response Time & Performance

| Endpoint | Avg Response Time | Caching |
|----------|------------------|---------|
| Create Order | 500-1000ms | No |
| Track Shipment | 200-500ms | Yes (5 min) |
| Check Serviceability | 300-600ms | Yes (1 hour) |
| Get Order Details | 200-400ms | Yes (5 min) |
| Webhook | < 100ms | No |

**Optimization Tips:**
- Cache serviceability checks for frequently used pincodes
- Batch track multiple shipments in single request
- Use webhooks for real-time updates instead of polling
- Implement loading states for better UX during API calls

---

## 📝 Testing & Development

### Test Credentials (Sandbox)
```
Email: test@shiprocket.com
Password: test123
```

### Test Pincodes
- **Serviceable:** 110001 (Delhi), 400001 (Mumbai), 560001 (Bangalore)
- **Non-Serviceable:** 999999, 000000

### Test Order IDs
Use incrementing IDs: ORDER-1001, ORDER-1002, etc.

### Postman Collection
Download the complete Postman collection from:
`/docs/SHIPROCKET_POSTMAN_COLLECTION.json`

---

## 🆘 Support & Troubleshooting

### Common Issues

**Issue:** Order creation fails with "Invalid pincode"
- **Solution:** Ensure pincode is exactly 6 digits and valid

**Issue:** Tracking returns "Not Found"
- **Solution:** Wait 5-10 minutes after order creation for tracking to activate

**Issue:** Serviceability check returns empty array
- **Solution:** Verify both pincodes are valid and serviceable

**Issue:** Webhook not receiving updates
- **Solution:** Verify webhook URL is accessible publicly (not localhost)

### Contact Information

- **Technical Support:** shiprocket-support@yourdomain.com
- **API Issues:** api-support@yourdomain.com
- **Documentation:** https://docs.yourdomain.com/shiprocket

---

## 📚 Additional Resources

- [ShipRocket Official API Docs](https://apidocs.shiprocket.in/)
- [Frontend Service Implementation](../Duco_frontend/src/Service/shiprocketService.js)
- [Backend Controller](./Controller/shiprocketController.js)
- [Webhook Handler Documentation](./WEBHOOK_INTEGRATION.md)

---

**Last Updated:** January 19, 2026  
**Version:** 1.0.0  
**Maintained By:** Development Team
