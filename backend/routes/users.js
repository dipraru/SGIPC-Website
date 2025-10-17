import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get current user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    // req.user is already populated by authenticate middleware
    // Just fetch additional fields without Team population (Team model not yet implemented)
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('approvedBy', 'name')
      .populate('bannedBy', 'name')
      .lean();
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get user profile by ID (for viewing other users)
router.get('/profile/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -mustChangePassword')
      .populate('approvedBy', 'name');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Hide sensitive info for non-admin users
    if (!req.user.isAdmin) {
      user.email = undefined;
      user.phone = undefined;
      user.isBanned = undefined;
      user.banReason = undefined;
      user.bannedUntil = undefined;
      user.bannedBy = undefined;
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { name, phone, department, batch, bio, codingProfiles } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (department) user.department = department;
    if (batch) user.batch = batch;
    if (bio !== undefined) user.bio = bio;
    if (codingProfiles !== undefined) user.codingProfiles = codingProfiles;

    await user.save();

    const updatedUser = await User.findById(req.user._id).select('-password');
    
    res.json({ 
      success: true, 
      message: 'Profile updated successfully',
      data: updatedUser 
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Change password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Current password and new password are required' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'New password must be at least 6 characters long' 
      });
    }

    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: 'Current password is incorrect' 
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.mustChangePassword = false;

    await user.save();

    res.json({ 
      success: true, 
      message: 'Password changed successfully' 
    });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update profile picture
router.put('/profile-picture', authenticate, async (req, res) => {
  try {
    const { profilePicture } = req.body;

    if (!profilePicture) {
      return res.status(400).json({ 
        success: false, 
        message: 'Profile picture URL is required' 
      });
    }

    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.profilePicture = profilePicture;
    await user.save();

    res.json({ 
      success: true, 
      message: 'Profile picture updated successfully',
      data: { profilePicture: user.profilePicture }
    });
  } catch (error) {
    console.error('Error updating profile picture:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get user statistics
router.get('/statistics', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('totalContestsParticipated totalProblemsAttempted totalProblemsSolved');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const stats = {
      contestsParticipated: user.totalContestsParticipated || 0,
      problemsAttempted: user.totalProblemsAttempted || 0,
      problemsSolved: user.totalProblemsSolved || 0,
      solveRate: user.totalProblemsAttempted > 0 
        ? ((user.totalProblemsSolved / user.totalProblemsAttempted) * 100).toFixed(1)
        : 0
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get leaderboard
router.get('/leaderboard', authenticate, async (req, res) => {
  try {
    const users = await User.find({ 
      registrationStatus: 'approved',
      isActive: true 
    })
    .select('name studentId batch department totalProblemsSolved totalContestsParticipated profilePicture')
    .sort({ totalProblemsSolved: -1 })
    .limit(50);

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
