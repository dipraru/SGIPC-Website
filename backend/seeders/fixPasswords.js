import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

dotenv.config();

const fixUserPasswords = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('\n🔍 Checking all users...\n');

    // Get all users
    const users = await User.find({});

    console.log(`Found ${users.length} users in database:\n`);

    for (const user of users) {
      console.log(`\n📧 User: ${user.name} (${user.email})`);
      console.log(`   Student ID: ${user.studentId}`);
      console.log(`   Status: ${user.registrationStatus}`);
      console.log(`   isAdmin: ${user.isAdmin}`);
      console.log(`   isActive: ${user.isActive}`);
      
      // Check if password is hashed (bcrypt hashes start with $2a$ or $2b$)
      const isHashed = user.password && user.password.startsWith('$2');
      console.log(`   Password Hashed: ${isHashed ? '✅' : '❌'}`);

      if (!isHashed) {
        console.log(`   ⚠️  Password not hashed! Attempting to fix...`);
        
        // Ask for new password or use default
        const defaultPassword = 'Password123'; // Default password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(defaultPassword, salt);

        user.password = hashedPassword;
        user.mustChangePassword = true; // Force password change
        
        // Make sure the user is approved and active
        if (user.registrationStatus !== 'approved') {
          user.registrationStatus = 'approved';
        }
        if (!user.isActive) {
          user.isActive = true;
        }

        await user.save();

        console.log(`   ✅ Password fixed! New password: "${defaultPassword}"`);
        console.log(`   ✅ User approved and activated`);
        console.log(`   ⚠️  User must change password on next login`);
      }
    }

    console.log('\n✅ All users checked and fixed!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
};

fixUserPasswords();
