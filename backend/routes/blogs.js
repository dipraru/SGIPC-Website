import express from 'express';
import Blog from '../models/Blog.js';
import BlogComment from '../models/BlogComment.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { createCommentNotification, createReplyNotification } from '../utils/notificationHelper.js';

const router = express.Router();

// GET all blogs with filters and search
router.get('/', async (req, res) => {
  try {
    const { filter, search, author } = req.query;
    let query = {};

    // Apply author filter
    if (author) {
      query.author = author;
    }

    // Apply search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let blogs;
    
    // Handle recent activity filter differently
    if (filter === 'recent') {
      // Aggregate to get the most recent comment/reply for each blog
      const blogsWithActivity = await Blog.aggregate([
        { $match: query },
        {
          $lookup: {
            from: 'blogcomments',
            localField: '_id',
            foreignField: 'blog',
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
      blogs = await Blog.populate(blogsWithActivity, {
        path: 'author',
        select: 'name studentId email role'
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
        default:
          sort = { createdAt: -1 };
      }

      blogs = await Blog.find(query)
        .sort(sort)
        .populate('author', 'name studentId email role')
        .lean();
    }

    // Add comment counts for each blog (including all replies)
    const blogsWithComments = await Promise.all(
      blogs.map(async (blog) => {
        // Count ALL comments for this blog (including nested replies)
        // Handle both aggregation results and lean() results
        const blogId = blog._id.toString ? blog._id.toString() : blog._id;
        const commentCount = await BlogComment.countDocuments({ blog: blogId });
        
        // Ensure the blog object is a plain JavaScript object
        const blogObj = blog._doc || blog;
        
        return {
          ...blogObj,
          _id: blogId,
          commentsCount: commentCount
        };
      })
    );

    res.json({
      success: true,
      count: blogsWithComments.length,
      data: blogsWithComments
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// GET single blog by ID
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate('author', 'name studentId email role');

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    res.json({
      success: true,
      data: blog
    });
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST create new blog
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, tags, category } = req.body;
    const author = req.user._id; // Get author from authenticated user

    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title and content'
      });
    }

    const blog = new Blog({
      title,
      content,
      author,
      tags: tags || [],
      category: category || 'General',
      likesCount: 0,
      dislikesCount: 0,
      likedBy: [],
      dislikedBy: [],
      viewsCount: 0
    });

    await blog.save();

    const populatedBlog = await Blog.findById(blog._id)
      .populate('author', 'name studentId email role');

    res.status(201).json({
      success: true,
      message: 'Blog created successfully',
      data: populatedBlog
    });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// PUT update blog
router.put('/:id', async (req, res) => {
  try {
    const { title, content, tags, category } = req.body;

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Update fields
    if (title) blog.title = title;
    if (content) blog.content = content;
    if (tags) blog.tags = tags;
    if (category) blog.category = category;

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id)
      .populate('author', 'name studentId email role');

    res.json({
      success: true,
      message: 'Blog updated successfully',
      data: updatedBlog
    });
  } catch (error) {
    console.error('Error updating blog:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST like/dislike blog
router.post('/:id/reaction', authenticate, async (req, res) => {
  try {
    const { action } = req.body; // action: 'like', 'dislike', or 'unlike'
    const userId = req.user._id.toString(); // Get userId from authenticated user

    if (!action) {
      return res.status(400).json({
        success: false,
        message: 'Please provide action'
      });
    }

    const blog = await Blog.findById(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog not found'
      });
    }

    // Initialize arrays if they don't exist
    if (!blog.likedBy) blog.likedBy = [];
    if (!blog.dislikedBy) blog.dislikedBy = [];

    // Remove previous reactions first
    blog.likedBy = blog.likedBy.filter(id => id.toString() !== userId);
    blog.dislikedBy = blog.dislikedBy.filter(id => id.toString() !== userId);

    // Add new reaction (skip if action is 'unlike')
    if (action === 'like') {
      blog.likedBy.push(userId);
    } else if (action === 'dislike') {
      blog.dislikedBy.push(userId);
    }

    // Update counts
    blog.likesCount = blog.likedBy.length;
    blog.dislikesCount = blog.dislikedBy.length;

    await blog.save();

    const updatedBlog = await Blog.findById(blog._id).populate('author', 'name studentId email role');

    res.json({
      success: true,
      message: `Blog ${action} successfully`,
      data: {
        _id: updatedBlog._id,
        likesCount: updatedBlog.likesCount,
        dislikesCount: updatedBlog.dislikesCount,
        likedBy: updatedBlog.likedBy,
        dislikedBy: updatedBlog.dislikedBy
      }
    });
  } catch (error) {
    console.error('Error reacting to blog:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Helper function to flatten comments beyond level 7 and populate deeply
const createNestedPopulate = (level = 7) => {
  if (level === 0) return null;
  
  const populate = {
    path: 'replies',
    populate: [
      {
        path: 'author',
        select: 'name studentId email role'
      }
    ]
  };
  
  if (level > 1) {
    const nestedPopulate = createNestedPopulate(level - 1);
    if (nestedPopulate) {
      populate.populate.push(nestedPopulate);
    }
  }
  
  return populate;
};

// Helper function to flatten replies beyond level 7
const flattenDeepReplies = (comments, currentLevel = 0, maxLevel = 6) => {
  return comments.map(comment => {
    const flatComment = { ...comment.toObject ? comment.toObject() : comment };
    
    if (flatComment.replies && flatComment.replies.length > 0) {
      if (currentLevel >= maxLevel) {
        // At max level, flatten all nested replies into this level
        const allReplies = [];
        const collectReplies = (replies) => {
          replies.forEach(reply => {
            const flatReply = { ...reply.toObject ? reply.toObject() : reply };
            if (flatReply.replies && flatReply.replies.length > 0) {
              const nestedReplies = flatReply.replies;
              flatReply.replies = []; // Remove nested structure
              allReplies.push(flatReply);
              collectReplies(nestedReplies); // Collect deeper replies
            } else {
              allReplies.push(flatReply);
            }
          });
        };
        collectReplies(flatComment.replies);
        flatComment.replies = allReplies;
      } else {
        // Recursively flatten deeper levels
        flatComment.replies = flattenDeepReplies(flatComment.replies, currentLevel + 1, maxLevel);
      }
    }
    
    return flatComment;
  });
};

// GET comments for a blog
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await BlogComment.find({ blog: req.params.id, parentComment: null })
      .populate('author', 'name studentId email role')
      .populate(createNestedPopulate(10)) // Fetch deep to catch all levels
      .sort({ createdAt: -1 });

    // Flatten replies beyond level 6 (0-indexed)
    const flattenedComments = flattenDeepReplies(comments);

    res.json({
      success: true,
      count: flattenedComments.length,
      data: flattenedComments
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// POST create comment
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

    const comment = new BlogComment({
      blog: req.params.id,
      author,
      content,
      parentComment: parentComment || null
    });

    await comment.save();

    // If it's a reply, add to parent's replies and send notification
    if (parentComment) {
      const parentCommentDoc = await BlogComment.findByIdAndUpdate(
        parentComment,
        { $push: { replies: comment._id } },
        { new: true }
      ).populate('author', 'name studentId email');

      // Send notification to parent comment author
      await createReplyNotification({
        parentCommentAuthorId: parentCommentDoc.author._id,
        replyAuthorId: req.user._id,
        replyAuthorName: req.user.name,
        parentCommentContent: parentCommentDoc.content,
        blogId: req.params.id,
        type: 'comment_reply'
      });
    } else {
      // It's a direct comment on the blog, notify blog owner
      const blog = await Blog.findById(req.params.id).populate('author', 'name');
      if (blog) {
        await createCommentNotification({
          blogOwnerId: blog.author._id,
          commentAuthorId: req.user._id,
          commentAuthorName: req.user.name,
          blogTitle: blog.title,
          blogId: req.params.id,
          type: 'blog_comment'
        });
      }
    }

    const populatedComment = await BlogComment.findById(comment._id)
      .populate('author', 'name studentId email role');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: populatedComment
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
router.put('/comments/:commentId', authenticate, async (req, res) => {
  try {
    const { content } = req.body;

    const comment = await BlogComment.findById(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check if user is the comment author
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments'
      });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    const updatedComment = await BlogComment.findById(comment._id)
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

export default router;
