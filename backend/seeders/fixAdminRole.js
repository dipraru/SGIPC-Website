import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const fixAdminRole = async () => {
  try {
    await connectDB();

    console.log('\n🔧 Fixing admin user role...\n');

    const admin = await User.findOne({ email: 'admin@sgipc.ac.bd' });

    if (!admin) {
      console.log('❌ Admin user not found');
      process.exit(1);
    }

    console.log('Current admin data:');
    console.log('  Name:', admin.name);
    console.log('  Email:', admin.email);
    console.log('  Current Role:', admin.role);
    console.log('  Is Admin:', admin.isAdmin);

    // Update to a valid role
    admin.role = 'admin';  // Use admin as the proper role
    await admin.save({ validateBeforeSave: false });

    console.log('\n✅ Admin role updated to: admin');
    console.log('✅ Admin user fixed!\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
};

fixAdminRole();
