import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const router = express.Router();

// JWT Secret (should be in .env in production)
const JWT_SECRET = process.env.JWT_SECRET || 'sgipc_secret_key_change_in_production';
const JWT_EXPIRY = '7d'; // Token expires in 7 days

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, studentId, batch, department, phone } = req.body;

    // Validation
    if (!name || !email || !password || !studentId || !batch || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { studentId }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email.toLowerCase() 
          ? 'Email already registered' 
          : 'Student ID already registered'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      studentId,
      batch,
      department,
      phone,
      registrationStatus: 'pending' // Awaiting admin approval
    });

    // Create notification for admin about new approval request
    const admins = await User.find({ isAdmin: true }).select('_id');
    if (admins.length > 0) {
      const adminNotifications = admins.map(admin => ({
        recipient: admin._id,
        type: 'approval_request',
        title: 'New User Registration',
        message: `${name} (${studentId}) has registered and is awaiting approval.`,
        relatedEntity: {
          entityType: 'User',
          entityId: user._id
        },
        actionUrl: '/admin',
        priority: 'high'
      }));
      await Notification.insertMany(adminNotifications);
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful! Your account is pending approval from the admin.',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        status: user.registrationStatus
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password, adminLogin = false } = req.body;

    console.log('🔐 Login attempt:', { email, adminLogin, timestamp: new Date().toISOString() });

    // Validation
    if (!email || !password) {
      console.log('❌ Login failed: Missing credentials');
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.log('❌ Login failed: User not found -', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('✅ User found:', { name: user.name, email: user.email, isAdmin: user.isAdmin, status: user.registrationStatus });

    // Check if login type matches user type
    if (adminLogin && !user.isAdmin) {
      console.log('❌ Login failed: Non-admin trying to access admin login');
      return res.status(403).json({
        success: false,
        message: 'This login is for administrators only. Please use the member login.'
      });
    }

    if (!adminLogin && user.isAdmin) {
      console.log('❌ Login failed: Admin trying to use member login');
      return res.status(403).json({
        success: false,
        message: 'Administrators must use the admin login panel.'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      console.log('❌ Login failed: Invalid password for', email);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('✅ Password validated');

    // Check if user is banned
    if (user.isBanned) {
      const now = new Date();
      const banStillActive = !user.bannedUntil || user.bannedUntil > now;

      if (banStillActive) {
        const banMessage = user.bannedUntil 
          ? `Your account has been banned until ${user.bannedUntil.toLocaleDateString()}. Reason: ${user.banReason || 'Not specified'}`
          : `Your account has been permanently banned. Reason: ${user.banReason || 'Not specified'}`;
        
        console.log('❌ Login failed: User banned');
        return res.status(403).json({
          success: false,
          message: banMessage
        });
      }

      // Ban expired — fully restore access
      user.isBanned = false;
      user.bannedUntil = null;
      user.banReason = null;
      user.bannedBy = null;
      user.isActive = true;
      await user.save();
      console.log('✅ Ban expired, user unbanned automatically');
    }

    // Check if account is approved
    if (user.registrationStatus !== 'approved' && !user.isAdmin) {
      console.log('❌ Login failed: User not approved -', user.registrationStatus);
      return res.status(403).json({
        success: false,
        message: user.registrationStatus === 'pending' 
          ? 'Your account is pending approval from the admin'
          : 'Your account has been rejected. Please contact the admin.',
        status: user.registrationStatus
      });
    }

    // Check if user is active
    if (!user.isActive) {
      console.log('❌ Login failed: User inactive');
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact the admin.'
      });
    }

    console.log('✅ All checks passed, generating token...');

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        isAdmin: user.isAdmin,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    console.log('✅ Login successful for:', user.email);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          studentId: user.studentId,
          role: user.role,
          isAdmin: user.isAdmin,
          mustChangePassword: user.mustChangePassword,
          profilePicture: user.profilePicture
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
});

// Get current user (verify token)
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        role: user.role,
        isAdmin: user.isAdmin,
        mustChangePassword: user.mustChangePassword,
        profilePicture: user.profilePicture,
        registrationStatus: user.registrationStatus
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    console.error('Auth verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Change password
router.post('/change-password', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const { currentPassword, newPassword } = req.body;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    user.password = hashedPassword;
    user.mustChangePassword = false; // Clear flag after password change
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
    console.error('Password change error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Logout (client-side will remove token, this is just for logging)
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      console.log(`User ${decoded.email} logged out at ${new Date().toISOString()}`);
    }

    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    // Even if token verification fails, we still want to allow logout
    res.json({
      success: true,
      message: 'Logout successful'
    });
  }
});

export default router;
