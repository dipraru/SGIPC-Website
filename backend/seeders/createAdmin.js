import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const createAdmin = async () => {
  try {
    // Connect to database
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({ isAdmin: true });
    
    if (existingAdmin) {
      console.log('\n⚠️  Admin user already exists!');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Name: ${existingAdmin.name}\n`);
      process.exit(0);
    }

    // Default admin credentials
    const defaultPassword = 'Admin@123';
    const adminData = {
      name: 'SGIPC Admin',
      email: 'admin@sgipc.ac.bd',
      password: defaultPassword,
      studentId: 'ADMIN001',
      batch: '2024',
      department: 'Computer Science & Engineering',
      phone: '01700000000',
      isAdmin: true,
      mustChangePassword: true, // Admin must change password on first login
      registrationStatus: 'approved',
      isActive: true,
      approvedBy: null,
      approvedDate: new Date(),
      role: 'admin'
    };

    // Hash password
    const salt = await bcrypt.genSalt(10);
    adminData.password = await bcrypt.hash(adminData.password, salt);

    // Create admin user
    const admin = await User.create(adminData);

    console.log('\n✅ Admin user created successfully!');
    console.log('\n📧 Admin Credentials:');
    console.log('   Email:', 'admin@sgipc.ac.bd');
    console.log('   Password:', defaultPassword);
    console.log('\n⚠️  IMPORTANT: Change the default password immediately after first login!');
    console.log('   The admin will be forced to change password on first login.\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();
