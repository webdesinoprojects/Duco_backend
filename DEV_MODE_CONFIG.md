# 🚀 Dev Mode Configuration for Shiprocket Testing

## ✅ What's Been Disabled

The following services have been **disabled** to allow server startup without all API keys:

- ❌ **Resend Email** - Emails will be logged to console instead
- ❌ **Razorpay Payments** - Payment endpoints will return 503 errors
- ❌ **ImageKit CDN** - Image upload will return 503 errors
- ❌ **Printrove** - Printrove integration disabled

## ✅ What's Still Active

- ✅ **Database** (MongoDB)
- ✅ **Shiprocket Integration** - All endpoints ready for testing
- ✅ **Server Core** - Express server running normally

## 📝 Current .env Configuration

Your `.env` file now has these settings:

```env
# Active
DB_URL=mongodb://localhost:27017/duco
PORT=3000
NODE_ENV=development

# For Shiprocket Testing (Add your credentials)
SHIPROCKET_EMAIL=your_shiprocket_email@example.com
SHIPROCKET_PASSWORD=your_shiprocket_password

# Disabled (commented out)
# RESEND_API_KEY=...
# RAZORPAY_KEY_ID=...
# RAZORPAY_KEY_SECRET=...
# PRIVATE_KEY_IMAGE=...
# PRINTROVE_EMAIL=...
# PRINTROVE_PASSWORD=...
```

## 🧪 Ready to Test Shiprocket

### Step 1: Add Your Shiprocket Credentials

Edit `.env` file and add:
```env
SHIPROCKET_EMAIL=your_actual_email@shiprocket.com
SHIPROCKET_PASSWORD=your_actual_password
```

### Step 2: Start Server

```bash
npm run dev
```

Server should start **WITHOUT ERRORS** now! 🎉

### Step 3: Run Shiprocket Tests

```bash
node seed/testShiprocket.js
```

## 📍 Available Shiprocket Endpoints

All these work without other API keys:

```
POST   /api/shiprocket/order/create
POST   /api/shiprocket/awb/generate
POST   /api/shiprocket/pickup/request
GET    /api/shiprocket/track/:awbCode
GET    /api/shiprocket/track/order/:orderId
GET    /api/shiprocket/serviceability
POST   /api/shiprocket/shipment/cancel
GET    /api/shiprocket/order/:orderId
POST   /api/shiprocket/label/generate
POST   /api/shiprocket/manifest/generate
GET    /api/shiprocket/pincode/check
GET    /api/shiprocket/couriers
GET    /api/shiprocket/wallet/balance
POST   /api/shiprocket/return/create
```

## ⚠️ What Will Happen in Dev Mode

### Email Features (Disabled)
- OTPs will be **logged to console** instead of sent
- Console will show: `⚠️ RESEND API disabled - Email not sent (Dev Mode)`
- You'll see the OTP in terminal output

### Payment Features (Disabled)
- Payment endpoints return `503 Service Unavailable`
- Console shows: `⚠️ RAZORPAY API disabled (Dev Mode)`

### Image Upload (Disabled)
- Image endpoints return `503 Service Unavailable`
- Console shows: `⚠️ IMAGEKIT API disabled (Dev Mode)`

### Printrove (Disabled)
- Printrove endpoints will skip authentication
- Console shows: `⚠️ PRINTROVE API disabled (Dev Mode)`

## 🔄 Re-enabling Other Services Later

When you want to enable other services, just uncomment them in `.env`:

```env
# Remove the # to enable
RESEND_API_KEY=your_key_here
RAZORPAY_KEY_ID=your_key_here
RAZORPAY_KEY_SECRET=your_secret_here
```

---

**Status:** ✅ Server ready for Shiprocket testing only  
**Date:** January 2026
