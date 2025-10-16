import express from 'express';
import Notice from '../models/Notice.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all notices (public - for approved users)
router.get('/', authenticate, async (req, res) => {
  try {
    const notices = await Notice.find({ isActive: true })
      .populate('postedBy', 'name role')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: notices.length,
      data: notices
    });
  } catch (error) {
    console.error('Error fetching notices:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get single notice
router.get('/:id', authenticate, async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id)
      .populate('postedBy', 'name role');

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.json({
      success: true,
      data: notice
    });
  } catch (error) {
    console.error('Error fetching notice:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Create notice (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, content, priority, expiresAt, targetAudience, targetBatch, targetDepartment } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }

    const notice = new Notice({
      title,
      content,
      postedBy: req.user._id,
      priority: priority || 'medium',
      expiresAt: expiresAt || null,
      targetAudience: targetAudience || 'all',
      targetBatch: targetBatch || null,
      targetDepartment: targetDepartment || null
    });

    await notice.save();

    // Build user query based on target audience
    let userQuery = { 
      registrationStatus: 'approved',
      isAdmin: false 
    };

    if (targetAudience === 'batch' && targetBatch) {
      userQuery.batch = targetBatch;
    } else if (targetAudience === 'department' && targetDepartment) {
      userQuery.department = targetDepartment;
    } else if (targetAudience === 'panel') {
      userQuery.role = { $nin: ['admin', 'member'] };
    }

    // Get targeted users
    const users = await User.find(userQuery).select('_id');

    // Create notifications for all users
    const notifications = users.map(user => ({
      recipient: user._id,
      type: 'notice',
      title: `New Notice: ${title}`,
      message: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
      relatedEntity: {
        entityType: 'Notice',
        entityId: notice._id
      },
      actionUrl: `/notices/${notice._id}`,
      priority: priority || 'medium'
    }));

    // Bulk insert notifications
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    const populatedNotice = await Notice.findById(notice._id)
      .populate('postedBy', 'name role');

    res.status(201).json({
      success: true,
      message: `Notice created and sent to ${notifications.length} users`,
      data: populatedNotice
    });
  } catch (error) {
    console.error('Error creating notice:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update notice (admin only)
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, content, priority, isActive, expiresAt } = req.body;

    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    if (title) notice.title = title;
    if (content) notice.content = content;
    if (priority) notice.priority = priority;
    if (typeof isActive !== 'undefined') notice.isActive = isActive;
    if (expiresAt) notice.expiresAt = expiresAt;

    await notice.save();

    const populatedNotice = await Notice.findById(notice._id)
      .populate('postedBy', 'name role');

    res.json({
      success: true,
      message: 'Notice updated successfully',
      data: populatedNotice
    });
  } catch (error) {
    console.error('Error updating notice:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete notice (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    await Notice.findByIdAndDelete(req.params.id);

    // Delete related notifications
    await Notification.deleteMany({
      'relatedEntity.entityType': 'Notice',
      'relatedEntity.entityId': req.params.id
    });

    res.json({
      success: true,
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notice:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

export default router;
