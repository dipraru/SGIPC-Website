import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import { connectDB } from './config/db.js';

dotenv.config();

const seedUser = async () => {
  try {
    await connectDB();

    // Check if user already exists
    const existingUser = await User.findOne({ email: 'dipra@sgipc.com' });
    
    if (existingUser) {
      console.log('✅ Demo user already exists!');
      console.log('User ID:', existingUser._id);
      console.log('Name:', existingUser.name);
      console.log('Email:', existingUser.email);
      process.exit(0);
    }

    // Create demo user
    const demoUser = new User({
      name: 'Dipra Datta',
      email: 'dipra@sgipc.com',
      password: 'password123',
      studentId: 'CSE2001042',
      batch: '2020-2024',
      department: 'Computer Science and Engineering',
      phone: '+880 1234567890',
      role: 'member',
      registrationStatus: 'approved',
      approvedDate: new Date(),
      isActive: true,
      totalContestsParticipated: 5,
      totalProblemsSolved: 120
    });

    await demoUser.save();

    console.log('🎉 Demo user created successfully!');
    console.log('=====================================');
    console.log('User ID:', demoUser._id);
    console.log('Name:', demoUser.name);
    console.log('Email:', demoUser.email);
    console.log('Student ID:', demoUser.studentId);
    console.log('Role:', demoUser.role);
    console.log('=====================================');
    console.log('Save this User ID for creating blogs!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding user:', error);
    process.exit(1);
  }
};

seedUser();
