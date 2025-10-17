import express from 'express';
import Resource from '../models/Resource.js';
import ResourceComment from '../models/ResourceComment.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { createResourceCommentNotification, createReplyNotification } from '../utils/notificationHelper.js';

const router = express.Router();

// Helper function to flatten deeply nested replies (7+ levels)
const flattenDeepReplies = (comments, maxLevel = 7) => {
  const processComment = (comment, currentLevel = 1) => {
    if (!comment.replies || comment.replies.length === 0) {
      return comment;
    }

    if (currentLevel >= maxLevel) {
      // Flatten all nested replies into this level
      const flattenedReplies = [];
      const collectReplies = (replies) => {
        replies.forEach(reply => {
          flattenedReplies.push({
            ...reply,
            replies: [] // Remove nested replies
          });
          if (reply.replies && reply.replies.length > 0) {
            collectReplies(reply.replies);
          }
        });
      };
      collectReplies(comment.replies);
      
      return {
        ...comment,
        replies: flattenedReplies
      };
    }

    return {
      ...comment,
      replies: comment.replies.map(reply => processComment(reply, currentLevel + 1))
    };
  };

  return comments.map(comment => processComment(comment));
};

// GET all resources with filters and search
router.get('/', async (req, res) => {
  try {
    const { filter, search, author, category, resourceType } = req.query;
    let query = { isDeleted: false }; // Exclude deleted resources

    // Apply author filter
    if (author) {
      query.author = author;
    }

    // Apply category filter
    if (category) {
      query.category = category;
    }

    // Apply resource type filter
    if (resourceType) {
      query.resourceType = resourceType;
    }

    // Apply search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let resources;
    
    // Handle recent activity filter differently
    if (filter === 'recent') {
      // Aggregate to get the most recent comment/reply for each resource
      const resourcesWithActivity = await Resource.aggregate([
        { $match: query },
        {
          $lookup: {
            from: 'resourcecomments',
            localField: '_id',
            foreignField: 'resource',
            as: 'comments'
          }
        },
        {
          $addFields: {
            lastActivityDate: {
              $max: [
                '$updatedAt',
                { $max: '$comments.createdAt' }
              ]
            }
          }
        },
        { $sort: { lastActivityDate: -1 } }
      ]);

      // Populate author information
      resources = await Resource.populate(resourcesWithActivity, {
        path: 'author',
        select: 'name studentId email'
      });
    } else {
      // For other filters, use regular sorting
      let sort = {};
      
      switch (filter) {
        case 'new':
          sort = { createdAt: -1 };
          break;
        case 'popular':
          sort = { likesCount: -1, viewsCount: -1 };
          break;
        case 'mostDownloaded':
          sort = { downloadsCount: -1 };
          break;
        default:
          sort = { createdAt: -1 };
      }

      resources = await Resource.find(query)
        .sort(sort)
        .populate('author', 'name studentId email role')
        .lean();
    }

    // Add comment counts for each resource (including all replies)
    const resourcesWithComments = await Promise.all(
      resources.map(async (resource) => {
        // Count ALL comments for this resource (including nested replies)
        // Handle both aggregation results and lean() results
        const resourceId = resource._id.toString ? resource._id.toString() : resource._id;
        const commentCount = await ResourceComment.countDocuments({ resource: resourceId });
        
        // Ensure the resource object is a plain JavaScript object
        const resourceObj = resource._doc || resource;
        
        return {
          ...resourceObj,
          _id: resourceId,
          commentsCount: commentCount
        };
      })
    );

    res.json({
      success: true,
      count: resourcesWithComments.length,
      data: resourcesWithComments
    });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// GET single resource by ID
router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate('author', 'name studentId email role');

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    res.json({
      success: true,
      data: resource
    });
  } catch (error) {
    console.error('Error fetching resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST create new resource
router.post('/', async (req, res) => {
  try {
    const { title, description, resourceType, resourceLinks, category, tags, author } = req.body;

    // Validate required fields
    if (!title || !description || !author || !resourceType || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, author, resourceType, and category'
      });
    }

    if (!resourceLinks || resourceLinks.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one resource link'
      });
    }

    const resource = await Resource.create({
      title,
      description,
      resourceType,
      resourceLinks,
      category,
      tags: tags || [],
      author
    });

    const populatedResource = await Resource.findById(resource._id)
      .populate('author', 'name studentId email role');

    res.status(201).json({
      success: true,
      message: 'Resource created successfully',
      data: populatedResource
    });
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// PUT update resource
router.put('/:id', async (req, res) => {
  try {
    const { title, description, resourceType, resourceLinks, category, tags } = req.body;

    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Update fields
    if (title !== undefined) resource.title = title;
    if (description !== undefined) resource.description = description;
    if (resourceType !== undefined) resource.resourceType = resourceType;
    if (resourceLinks !== undefined) resource.resourceLinks = resourceLinks;
    if (category !== undefined) resource.category = category;
    if (tags !== undefined) resource.tags = tags;
    
    resource.isEdited = true;
    resource.lastEditedAt = new Date();

    await resource.save();

    const updatedResource = await Resource.findById(resource._id)
      .populate('author', 'name studentId email role');

    res.json({
      success: true,
      message: 'Resource updated successfully',
      data: updatedResource
    });
  } catch (error) {
    console.error('Error updating resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// DELETE resource with cascade deletion of comments
router.delete('/:id', async (req, res) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Start a transaction for atomic deletion
    const session = await Resource.startSession();
    session.startTransaction();

    try {
      // Soft delete the resource
      resource.isDeleted = true;
      resource.deletedAt = new Date();
      resource.isActive = false;
      await resource.save({ session });

      // Delete all comments and replies associated with this resource
      await ResourceComment.deleteMany({ resource: req.params.id }, { session });

      // Commit the transaction
      await session.commitTransaction();
      session.endSession();

      res.json({
        success: true,
        message: 'Resource and all associated comments deleted successfully'
      });
    } catch (error) {
      // Rollback on error
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    console.error('Error deleting resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST like resource
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const userId = req.user._id.toString(); // Get userId from authenticated user
    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Check if already liked
    const likeIndex = resource.likes.findIndex(
      like => like.user.toString() === userId
    );

    if (likeIndex > -1) {
      // Unlike
      resource.likes.splice(likeIndex, 1);
    } else {
      // Remove from dislikes if present
      const dislikeIndex = resource.dislikes.findIndex(
        dislike => dislike.user.toString() === userId
      );
      if (dislikeIndex > -1) {
        resource.dislikes.splice(dislikeIndex, 1);
      }
      // Add like
      resource.likes.push({ user: userId });
    }

    resource.likesCount = resource.likes.length;
    resource.dislikesCount = resource.dislikes.length;
    await resource.save();

    res.json({
      success: true,
      data: {
        likesCount: resource.likesCount,
        dislikesCount: resource.dislikesCount,
        likes: resource.likes,
        dislikes: resource.dislikes
      }
    });
  } catch (error) {
    console.error('Error liking resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST dislike resource
router.post('/:id/dislike', authenticate, async (req, res) => {
  try {
    const userId = req.user._id.toString(); // Get userId from authenticated user
    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Check if already disliked
    const dislikeIndex = resource.dislikes.findIndex(
      dislike => dislike.user.toString() === userId
    );

    if (dislikeIndex > -1) {
      // Remove dislike
      resource.dislikes.splice(dislikeIndex, 1);
    } else {
      // Remove from likes if present
      const likeIndex = resource.likes.findIndex(
        like => like.user.toString() === userId
      );
      if (likeIndex > -1) {
        resource.likes.splice(likeIndex, 1);
      }
      // Add dislike
      resource.dislikes.push({ user: userId });
    }

    resource.likesCount = resource.likes.length;
    resource.dislikesCount = resource.dislikes.length;
    await resource.save();

    res.json({
      success: true,
      data: {
        likesCount: resource.likesCount,
        dislikesCount: resource.dislikesCount,
        likes: resource.likes,
        dislikes: resource.dislikes
      }
    });
  } catch (error) {
    console.error('Error disliking resource:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST increment download count
router.post('/:id/download', async (req, res) => {
  try {
    const resource = await Resource.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $inc: { downloadsCount: 1 } },
      { new: true }
    );

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    res.json({
      success: true,
      data: { downloadsCount: resource.downloadsCount }
    });
  } catch (error) {
    console.error('Error incrementing download count:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// GET all comments for a resource (with nested replies)
router.get('/:id/comments', async (req, res) => {
  try {
    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Get all top-level comments
    const comments = await ResourceComment.find({
      resource: req.params.id,
      parentComment: null
    })
      .populate('author', 'name studentId email role')
      .sort({ createdAt: -1 })
      .lean();

    // Recursive function to populate replies
    const populateReplies = async (comment) => {
      const replies = await ResourceComment.find({ parentComment: comment._id })
        .populate('author', 'name studentId email role')
        .sort({ createdAt: 1 })
        .lean();

      const repliesWithNested = await Promise.all(
        replies.map(async (reply) => ({
          ...reply,
          replies: await populateReplies(reply)
        }))
      );

      return repliesWithNested;
    };

    // Populate all nested replies
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => ({
        ...comment,
        replies: await populateReplies(comment)
      }))
    );

    // Flatten deeply nested replies (7+ levels)
    const flattenedComments = flattenDeepReplies(commentsWithReplies);

    res.json({
      success: true,
      count: flattenedComments.length,
      data: flattenedComments
    });
  } catch (error) {
    console.error('Error fetching resource comments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST create new comment
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { content, parentComment } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide content'
      });
    }

    // Use authenticated user as author
    const author = req.user._id;

    const resource = await Resource.findOne({ _id: req.params.id, isDeleted: false });

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    const comment = await ResourceComment.create({
      resource: req.params.id,
      content,
      author,
      parentComment: parentComment || null
    });

    // If it's a reply, send notification to parent comment author
    if (parentComment) {
      const parentCommentDoc = await ResourceComment.findById(parentComment)
        .populate('author', 'name studentId email role');

      if (parentCommentDoc) {
        await createReplyNotification({
          parentCommentAuthorId: parentCommentDoc.author._id,
          replyAuthorId: req.user._id,
          replyAuthorName: req.user.name,
          parentCommentContent: parentCommentDoc.content,
          resourceId: req.params.id,
          type: 'comment_reply'
        });
      }
    } else {
      // It's a direct comment on the resource, notify resource owner
      const populatedResource = await Resource.findById(req.params.id).populate('author', 'name role');
      if (populatedResource) {
        await createResourceCommentNotification({
          blogOwnerId: populatedResource.author._id,
          commentAuthorId: req.user._id,
          commentAuthorName: req.user.name,
          blogTitle: populatedResource.title,
          blogId: req.params.id,
          type: 'resource_comment'
        });
      }
    }

    const populatedComment = await ResourceComment.findById(comment._id)
      .populate('author', 'name studentId email role')
      .lean();

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: { ...populatedComment, replies: [] }
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// PUT update comment
router.put('/:resourceId/comments/:commentId', async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide content'
      });
    }

    const comment = await ResourceComment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    comment.content = content;
    comment.isEdited = true;
    comment.lastEditedAt = new Date();
    await comment.save();

    const updatedComment = await ResourceComment.findById(comment._id)
      .populate('author', 'name studentId email role');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: updatedComment
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// DELETE comment with cascade deletion of replies
router.delete('/:resourceId/comments/:commentId', async (req, res) => {
  try {
    const comment = await ResourceComment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Recursive function to delete all nested replies
    const deleteReplies = async (commentId) => {
      const replies = await ResourceComment.find({ parentComment: commentId });
      
      for (const reply of replies) {
        await deleteReplies(reply._id); // Recursively delete nested replies
      }
      
      await ResourceComment.findByIdAndDelete(commentId);
    };

    // Delete the comment and all its replies
    await deleteReplies(req.params.commentId);

    res.json({
      success: true,
      message: 'Comment and all replies deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST like comment
router.post('/:resourceId/comments/:commentId/like', async (req, res) => {
  try {
    const { userId } = req.body;
    const comment = await ResourceComment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if already liked
    const likeIndex = comment.likes.findIndex(
      like => like.user.toString() === userId
    );

    if (likeIndex > -1) {
      // Unlike
      comment.likes.splice(likeIndex, 1);
    } else {
      // Remove from dislikes if present
      const dislikeIndex = comment.dislikes.findIndex(
        dislike => dislike.user.toString() === userId
      );
      if (dislikeIndex > -1) {
        comment.dislikes.splice(dislikeIndex, 1);
      }
      // Add like
      comment.likes.push({ user: userId });
    }

    comment.likesCount = comment.likes.length;
    comment.dislikesCount = comment.dislikes.length;
    await comment.save();

    res.json({
      success: true,
      data: {
        likesCount: comment.likesCount,
        dislikesCount: comment.dislikesCount,
        likes: comment.likes,
        dislikes: comment.dislikes
      }
    });
  } catch (error) {
    console.error('Error liking comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST dislike comment
router.post('/:resourceId/comments/:commentId/dislike', async (req, res) => {
  try {
    const { userId } = req.body;
    const comment = await ResourceComment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if already disliked
    const dislikeIndex = comment.dislikes.findIndex(
      dislike => dislike.user.toString() === userId
    );

    if (dislikeIndex > -1) {
      // Remove dislike
      comment.dislikes.splice(dislikeIndex, 1);
    } else {
      // Remove from likes if present
      const likeIndex = comment.likes.findIndex(
        like => like.user.toString() === userId
      );
      if (likeIndex > -1) {
        comment.likes.splice(likeIndex, 1);
      }
      // Add dislike
      comment.dislikes.push({ user: userId });
    }

    comment.likesCount = comment.likes.length;
    comment.dislikesCount = comment.dislikes.length;
    await comment.save();

    res.json({
      success: true,
      data: {
        likesCount: comment.likesCount,
        dislikesCount: comment.dislikesCount,
        likes: comment.likes,
        dislikes: comment.dislikes
      }
    });
  } catch (error) {
    console.error('Error disliking comment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

export default router;
