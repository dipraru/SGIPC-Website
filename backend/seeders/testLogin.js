import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const testLogin = async () => {
  try {
    await connectDB();

    console.log('\n🔐 Testing Login Functionality\n');

    // Test credentials
    const testUsers = [
      { email: 'admin@sgipc.ac.bd', password: 'Admin@123', name: 'Admin' },
      { email: 'dipra@sgipc.com', password: 'Password123', name: 'Dipra' }
    ];

    for (const testUser of testUsers) {
      console.log(`\n📧 Testing: ${testUser.name} (${testUser.email})`);
      console.log(`   Password: ${testUser.password}`);

      // Find user
      const user = await User.findOne({ email: testUser.email.toLowerCase() });

      if (!user) {
        console.log(`   ❌ User not found in database`);
        continue;
      }

      console.log(`   ✅ User found in database`);
      console.log(`   - Name: ${user.name}`);
      console.log(`   - Student ID: ${user.studentId}`);
      console.log(`   - Status: ${user.registrationStatus}`);
      console.log(`   - Is Admin: ${user.isAdmin}`);
      console.log(`   - Is Active: ${user.isActive}`);

      // Test password
      const isPasswordValid = await bcrypt.compare(testUser.password, user.password);
      console.log(`   - Password Match: ${isPasswordValid ? '✅' : '❌'}`);

      // Check approval
      if (user.registrationStatus !== 'approved' && !user.isAdmin) {
        console.log(`   ⚠️  Login would fail: User status is '${user.registrationStatus}'`);
      } else if (!user.isActive) {
        console.log(`   ⚠️  Login would fail: User is inactive`);
      } else if (isPasswordValid) {
        console.log(`   ✅ Login would succeed!`);
      } else {
        console.log(`   ❌ Login would fail: Password mismatch`);
      }
    }

    console.log('\n✅ Test complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
};

testLogin();
