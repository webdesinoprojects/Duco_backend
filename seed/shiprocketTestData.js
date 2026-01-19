// seed/shiprocketTestData.js
/**
 * Test data for Shiprocket integration testing
 * Use this data to test all Shiprocket endpoints without making real shipments
 */

const shiprocketTestData = {
  // Test Order Data for Creating Shiprocket Orders
  testOrder: {
    orderId: "TEST-ORDER-" + Date.now(),
    orderDate: new Date().toISOString(),
    pickupLocation: "Primary",
    channelId: "",
    billingCustomerName: "John",
    billingLastName: "Doe",
    billingAddress: "123 Test Street, Apartment 4B",
    billingCity: "Mumbai",
    billingPincode: "400001",
    billingState: "Maharashtra",
    billingCountry: "India",
    billingEmail: "john.doe@example.com",
    billingPhone: "9876543210",
    shippingIsBilling: true,
    orderItems: [
      {
        name: "Test T-Shirt",
        sku: "TEST-SKU-001",
        units: 2,
        selling_price: 599,
        discount: 0,
        tax: 0,
        hsn: 441122,
      },
      {
        name: "Test Mug",
        sku: "TEST-SKU-002",
        units: 1,
        selling_price: 299,
        discount: 0,
        tax: 0,
        hsn: 441122,
      },
    ],
    paymentMethod: "Prepaid", // or "COD"
    shippingCharges: 0,
    giftwrapCharges: 0,
    transactionCharges: 0,
    totalDiscount: 0,
    subTotal: 1497,
    length: 15,
    breadth: 15,
    height: 10,
    weight: 0.5,
  },

  // Test Order with COD
  testCODOrder: {
    orderId: "TEST-COD-ORDER-" + Date.now(),
    orderDate: new Date().toISOString(),
    pickupLocation: "Primary",
    billingCustomerName: "Jane",
    billingLastName: "Smith",
    billingAddress: "456 Test Avenue, Floor 2",
    billingCity: "Delhi",
    billingPincode: "110001",
    billingState: "Delhi",
    billingCountry: "India",
    billingEmail: "jane.smith@example.com",
    billingPhone: "9876543211",
    shippingIsBilling: true,
    orderItems: [
      {
        name: "Test Poster",
        sku: "TEST-SKU-003",
        units: 1,
        selling_price: 399,
        discount: 0,
        tax: 0,
        hsn: 441122,
      },
    ],
    paymentMethod: "COD",
    shippingCharges: 50,
    giftwrapCharges: 0,
    transactionCharges: 0,
    totalDiscount: 0,
    subTotal: 449,
    length: 30,
    breadth: 20,
    height: 2,
    weight: 0.3,
  },

  // Test Pincode Pairs for Serviceability Testing
  testPincodes: {
    serviceable: [
      { pickup: "110001", delivery: "400001", weight: 0.5, cod: 0 }, // Delhi to Mumbai
      { pickup: "560001", delivery: "600001", weight: 1.0, cod: 0 }, // Bangalore to Chennai
      { pickup: "700001", delivery: "500001", weight: 0.3, cod: 500 }, // Kolkata to Hyderabad (COD)
    ],
    nonServiceable: [
      { pickup: "110001", delivery: "999999", weight: 0.5, cod: 0 }, // Invalid pincode
    ],
  },

  // Test Shipment IDs (Replace with actual IDs from your test orders)
  testShipmentIds: {
    validShipmentId: 12345678, // Replace after creating a test shipment
    validAWBCode: "TEST123456789", // Replace after generating AWB
    validOrderId: "TEST-ORDER-123", // Your test order ID
  },

  // Test Courier Data
  testCourier: {
    courierId: 1, // Replace with actual courier ID from serviceability check
    courierName: "Test Courier",
  },

  // Test Return Order Data
  testReturnOrder: {
    order_id: "TEST-RETURN-" + Date.now(),
    order_date: new Date().toISOString(),
    channel_id: "",
    pickup_customer_name: "John Doe",
    pickup_last_name: "",
    pickup_address: "123 Test Street",
    pickup_city: "Mumbai",
    pickup_state: "Maharashtra",
    pickup_country: "India",
    pickup_pincode: "400001",
    pickup_email: "john.doe@example.com",
    pickup_phone: "9876543210",
    shipping_customer_name: "Duco Store",
    shipping_last_name: "",
    shipping_address: "789 Warehouse Street",
    shipping_city: "Delhi",
    shipping_state: "Delhi",
    shipping_country: "India",
    shipping_pincode: "110001",
    shipping_email: "returns@ducoart.com",
    shipping_phone: "9876543212",
    order_items: [
      {
        name: "Returned T-Shirt",
        sku: "TEST-SKU-001",
        units: 1,
        selling_price: 599,
      },
    ],
    payment_method: "Prepaid",
    sub_total: 599,
    length: 15,
    breadth: 15,
    height: 10,
    weight: 0.5,
  },
};

// Helper function to generate random test order
const generateRandomTestOrder = () => {
  const orderId = "TEST-ORDER-" + Date.now();
  const cities = [
    { city: "Mumbai", pincode: "400001", state: "Maharashtra" },
    { city: "Delhi", pincode: "110001", state: "Delhi" },
    { city: "Bangalore", pincode: "560001", state: "Karnataka" },
    { city: "Chennai", pincode: "600001", state: "Tamil Nadu" },
    { city: "Hyderabad", pincode: "500001", state: "Telangana" },
  ];

  const randomCity = cities[Math.floor(Math.random() * cities.length)];

  return {
    orderId,
    orderDate: new Date().toISOString(),
    pickupLocation: "Primary",
    billingCustomerName: "Test Customer",
    billingLastName: Math.random().toString(36).substring(7),
    billingAddress: `${Math.floor(Math.random() * 999)} Test Street`,
    billingCity: randomCity.city,
    billingPincode: randomCity.pincode,
    billingState: randomCity.state,
    billingCountry: "India",
    billingEmail: `test${Date.now()}@example.com`,
    billingPhone: `98765${Math.floor(Math.random() * 90000) + 10000}`,
    shippingIsBilling: true,
    orderItems: [
      {
        name: "Test Product",
        sku: `TEST-SKU-${Math.floor(Math.random() * 1000)}`,
        units: Math.floor(Math.random() * 3) + 1,
        selling_price: Math.floor(Math.random() * 1000) + 100,
        discount: 0,
        tax: 0,
        hsn: 441122,
      },
    ],
    paymentMethod: Math.random() > 0.5 ? "Prepaid" : "COD",
    subTotal: Math.floor(Math.random() * 2000) + 500,
    weight: Math.random() * 2 + 0.3,
    length: 15,
    breadth: 15,
    height: 10,
  };
};

module.exports = {
  shiprocketTestData,
  generateRandomTestOrder,
};
