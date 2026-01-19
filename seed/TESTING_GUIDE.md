# Shiprocket Testing Guide

## Quick Start

### 1. Setup Environment Variables
Make sure your `.env` file has the following variables set:

```env
SHIPROCKET_EMAIL=your_actual_email@example.com
SHIPROCKET_PASSWORD=your_actual_password
```

Get your Shiprocket credentials from: https://app.shiprocket.in/

### 2. Start the Backend Server
```bash
cd e:\WebDisenoIntern\duoco\Duco_backend
npm run dev
```

### 3. Run Automated Tests
```bash
node seed/testShiprocket.js
```

## Manual Testing with Postman/Thunder Client

### Test 1: Check Pincode Serviceability
**Endpoint:** `GET http://localhost:3000/api/shiprocket/pincode/check`

**Query Params:**
```json
{
  "pickupPincode": "110001",
  "deliveryPincode": "400001",
  "weight": "0.5",
  "codAmount": "0"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Pincode serviceability checked",
  "data": {
    "available_courier_companies": [
      {
        "courier_name": "BlueDart",
        "rate": 45,
        "estimated_delivery_days": "2-3"
      }
    ]
  }
}
```

---

### Test 2: Create Shiprocket Order
**Endpoint:** `POST http://localhost:3000/api/shiprocket/order/create`

**Body (JSON):**
```json
{
  "orderId": "TEST-ORDER-123",
  "orderDate": "2026-01-18T10:00:00.000Z",
  "billingCustomerName": "John",
  "billingLastName": "Doe",
  "billingAddress": "123 Test Street",
  "billingCity": "Mumbai",
  "billingPincode": "400001",
  "billingState": "Maharashtra",
  "billingCountry": "India",
  "billingEmail": "john@example.com",
  "billingPhone": "9876543210",
  "shippingIsBilling": true,
  "orderItems": [
    {
      "name": "Test T-Shirt",
      "sku": "TEST-001",
      "units": 2,
      "selling_price": 599
    }
  ],
  "paymentMethod": "Prepaid",
  "subTotal": 1198,
  "weight": 0.5,
  "length": 15,
  "breadth": 15,
  "height": 10
}
```

---

### Test 3: Get Courier List
**Endpoint:** `GET http://localhost:3000/api/shiprocket/couriers`

---

### Test 4: Check Wallet Balance
**Endpoint:** `GET http://localhost:3000/api/shiprocket/wallet/balance`

---

### Test 5: Track Shipment
**Endpoint:** `GET http://localhost:3000/api/shiprocket/track/{awbCode}`

Replace `{awbCode}` with actual AWB code from created order.

---

## Frontend Component Testing

### Test PincodeChecker Component

1. Import and add to your page:
```jsx
import PincodeChecker from './Components/PincodeChecker';

function TestPage() {
  return (
    <div className="container mx-auto p-4">
      <PincodeChecker />
    </div>
  );
}
```

2. Test inputs:
   - Pickup: `110001`
   - Delivery: `400001`
   - Weight: `0.5`
   - Click "Check Serviceability"

### Test ShipmentManager Component

```jsx
import ShipmentManager from './Components/ShipmentManager';

function TestShipment() {
  const testOrder = {
    orderId: "TEST-123",
    customerName: "John Doe",
    address: "123 Test St",
    city: "Mumbai",
    pincode: "400001",
    state: "Maharashtra",
    email: "john@example.com",
    phone: "9876543210",
    deliveryPincode: "400001",
    items: [
      { name: "T-Shirt", sku: "SKU-001", quantity: 1, price: 599 }
    ],
    paymentMethod: "Prepaid",
    total: 599,
    weight: 0.5
  };

  return <ShipmentManager orderDetails={testOrder} />;
}
```

### Test ShiprocketTracking Component

```jsx
import ShiprocketTracking from './Components/ShiprocketTracking';

function TestTracking() {
  return <ShiprocketTracking />;
}
```

Test with:
- AWB: Enter actual AWB from created shipment
- Order ID: Enter your test order ID

---

## Common Test Scenarios

### Scenario 1: Complete Order Flow
1. Check pincode serviceability
2. Create order
3. Get available couriers
4. Generate AWB
5. Schedule pickup
6. Track shipment

### Scenario 2: COD Order
Use test data from `shiprocketTestData.testCODOrder`

### Scenario 3: Return Order
Create a return shipment using return test data

---

## Troubleshooting

### Error: "Missing API key"
- Check `.env` file has `SHIPROCKET_EMAIL` and `SHIPROCKET_PASSWORD`
- Restart the server after updating `.env`

### Error: "Authentication failed"
- Verify credentials at https://app.shiprocket.in/
- Check if account is active

### Error: "Pincode not serviceable"
- Use valid Indian pincodes
- Check if courier serves that area

### Error: "Insufficient balance"
- Add funds to Shiprocket wallet
- Use test mode if available

---

## Test Data Reference

All test data is available in `seed/shiprocketTestData.js`:
- `shiprocketTestData.testOrder` - Sample prepaid order
- `shiprocketTestData.testCODOrder` - Sample COD order
- `shiprocketTestData.testPincodes` - Valid pincode pairs
- `generateRandomTestOrder()` - Generate random test order

---

## Next Steps After Testing

1. **Update Test Data**: Replace test shipment IDs with actual values from your tests
2. **Configure Pickup Location**: Set up your warehouse address in Shiprocket dashboard
3. **Add Webhooks**: Implement webhook handlers for automatic status updates
4. **Production Setup**: Switch to production credentials before going live

---

**Last Updated:** January 2026
