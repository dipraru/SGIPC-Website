import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication and admin check to all admin routes
router.use(authenticate);
router.use(requireAdmin);

// Get all pending registrations
router.get('/pending-users', async (req, res) => {
  try {
    const pendingUsers = await User.find({ 
      registrationStatus: 'pending' 
    })
      .select('-password')
      .sort({ registrationDate: -1 });

    res.json({
      success: true,
      count: pendingUsers.length,
      data: pendingUsers
    });
  } catch (error) {
    console.error('Error fetching pending users:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get all users with filter options
router.get('/users', async (req, res) => {
  try {
    const { status, role, search } = req.query;
    let query = {};

    if (status) {
      query.registrationStatus = status;
    }

    if (role) {
      query.role = role;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get user statistics
router.get('/stats', async (req, res) => {
  try {
    // Exclude admin from all counts
    const totalUsers = await User.countDocuments({ isAdmin: false });
    const pendingUsers = await User.countDocuments({ isAdmin: false, registrationStatus: 'pending' });
    const approvedUsers = await User.countDocuments({ isAdmin: false, registrationStatus: 'approved' });
    const rejectedUsers = await User.countDocuments({ isAdmin: false, registrationStatus: 'rejected' });
    const activeUsers = await User.countDocuments({ isAdmin: false, isActive: true, registrationStatus: 'approved' });

    res.json({
      success: true,
      data: {
        total: totalUsers,
        pending: pendingUsers,
        approved: approvedUsers,
        rejected: rejectedUsers,
        active: activeUsers
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Approve user
router.post('/approve-user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.registrationStatus === 'approved') {
      return res.status(400).json({
        success: false,
        message: 'User is already approved'
      });
    }

    user.registrationStatus = 'approved';
    user.approvedBy = req.user._id;
    user.approvedDate = new Date();
    user.isActive = true;

    await user.save();

    // Create notification for approved user
    await Notification.create({
      recipient: user._id,
      type: 'registration_approved',
      title: 'Account Approved',
      message: 'Your account has been approved by the admin. You can now access all features of SGIPC Programming Club.',
      priority: 'high'
    });

    // Send all existing notices to the newly approved user
    const Notice = (await import('../models/Notice.js')).default;
    const existingNotices = await Notice.find({ isActive: true }).sort({ createdAt: -1 });
    
    const noticeNotifications = existingNotices.map(notice => ({
      recipient: user._id,
      type: 'notice',
      title: `Notice: ${notice.title}`,
      message: notice.content.substring(0, 100) + (notice.content.length > 100 ? '...' : ''),
      relatedEntity: {
        entityType: 'Notice',
        entityId: notice._id
      },
      actionUrl: `/notices/${notice._id}`,
      priority: notice.priority || 'medium'
    }));

    if (noticeNotifications.length > 0) {
      await Notification.insertMany(noticeNotifications);
    }

    res.json({
      success: true,
      message: 'User approved successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.registrationStatus
      }
    });
  } catch (error) {
    console.error('Error approving user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Reject user
router.post('/reject-user/:id', async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.registrationStatus = 'rejected';
    user.approvedBy = req.user._id;
    user.approvedDate = new Date();
    user.isActive = false;

    await user.save();

    res.json({
      success: true,
      message: 'User rejected successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        status: user.registrationStatus
      }
    });
  } catch (error) {
    console.error('Error rejecting user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update user role
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: {
        id: user._id,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Deactivate user
router.post('/users/:id/deactivate', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Cannot deactivate admin users'
      });
    }

    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Activate user
router.post('/users/:id/activate', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.isActive = true;
    await user.save();

    res.json({
      success: true,
      message: 'User activated successfully'
    });
  } catch (error) {
    console.error('Error activating user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete user (permanent)
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Cannot delete admin users'
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Reset user password (admin function)
router.post('/users/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.mustChangePassword = true; // Force user to change password on next login
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successfully. User must change password on next login.'
    });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Ban user
router.post('/ban-user/:id', async (req, res) => {
  try {
    const { banReason, bannedUntil, isPermanent } = req.body;

    if (!banReason) {
      return res.status(400).json({
        success: false,
        message: 'Ban reason is required'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Cannot ban admin users'
      });
    }

    user.isBanned = true;
    user.banReason = banReason;
    user.bannedUntil = isPermanent ? null : bannedUntil;
    user.bannedBy = req.user._id;
    user.isActive = false;

    await user.save();

    // Create notification for banned user
    const banMessage = isPermanent 
      ? 'Your account has been permanently banned.'
      : `Your account has been banned until ${new Date(bannedUntil).toLocaleDateString()}.`;
    
    await Notification.create({
      recipient: user._id,
      type: 'ban',
      title: 'Account Banned',
      message: `${banMessage} Reason: ${banReason}`,
      priority: 'high'
    });

    res.json({
      success: true,
      message: `User banned ${isPermanent ? 'permanently' : 'until ' + new Date(bannedUntil).toLocaleDateString()}`,
      data: {
        id: user._id,
        name: user.name,
        isBanned: user.isBanned,
        banReason: user.banReason,
        bannedUntil: user.bannedUntil
      }
    });
  } catch (error) {
    console.error('Error banning user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Unban user
router.post('/unban-user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isBanned) {
      return res.status(400).json({
        success: false,
        message: 'User is not banned'
      });
    }

    user.isBanned = false;
    user.banReason = null;
    user.bannedUntil = null;
    user.bannedBy = null;
    user.isActive = true;

    await user.save();

    // Create notification for unbanned user
    await Notification.create({
      recipient: user._id,
      type: 'unban',
      title: 'Account Unbanned',
      message: 'Your account has been unbanned by the admin. You can now access all features of SGIPC Programming Club.',
      priority: 'high'
    });

    res.json({
      success: true,
      message: 'User unbanned successfully',
      data: {
        id: user._id,
        name: user.name,
        isBanned: user.isBanned
      }
    });
  } catch (error) {
    console.error('Error unbanning user:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

export default router;
