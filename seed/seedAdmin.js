const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const EmployeesAcc = require('../DataBase/Models/EmployessAcc');
require('dotenv').config();

async function seedAdmin() {
  try {
    // Connect to DB (adjust if your connection string differs)
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/duoco');

    // Check if admin already exists
    const existingAdmin = await EmployeesAcc.findOne({ employeeid: 'admin123' });
    if (existingAdmin) {
      console.log('Admin already exists!');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('yourpassword', 10);

    // Create admin
    const admin = new EmployeesAcc({
      url: 'duoco-admin',
      employeeid: 'admin123',
      password: hashedPassword,
      employeesdetails: {
        name: 'Admin User',
        email: 'admin@duoco.com',
        role: 'admin'
      },
      employeesNote: 'Seeded admin account'
    });

    await admin.save();
    console.log('Admin user created successfully!');
    console.log('Login with: userid=admin123, password=yourpassword');
  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    mongoose.connection.close();
  }
}

seedAdmin();