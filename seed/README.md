# Seed Files for Testing

This directory contains test data and testing scripts for the Duco backend.

## Files

- **`shiprocketTestData.js`** - Test data for Shiprocket integration
- **`testShiprocket.js`** - Automated test script for all Shiprocket endpoints
- **`TESTING_GUIDE.md`** - Complete testing guide with examples

## Quick Start

1. Make sure your `.env` file is configured with all required credentials
2. Start the backend server: `npm run dev`
3. Run tests: `node seed/testShiprocket.js`

## Adding More Test Data

You can add test data for other modules by creating similar files in this directory.
