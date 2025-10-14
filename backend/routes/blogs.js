import express from 'express';
import Blog from '../models/Blog.js';
import BlogComment from '../models/BlogComment.js';
import User from '../models/User.js';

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

    let sort = {};
    
    // Apply sorting based on filter
    switch (filter) {
      case 'new':
        sort = { createdAt: -1 };
        break;
      case 'recent':
        sort = { updatedAt: -1 };
        break;
      case 'popular':
        sort = { likesCount: -1, viewsCount: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    const blogs = await Blog.find(query)
      .sort(sort)
      .populate('author', 'name studentId email')
      .lean();

    // Add comment counts for each blog (including all replies)
    const blogsWithComments = await Promise.all(
      blogs.map(async (blog) => {
        // Count ALL comments for this blog (including nested replies)
        const commentCount = await BlogComment.countDocuments({ blog: blog._id });
        return {
          ...blog,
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
    ).populate('author', 'name studentId email');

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
router.post('/', async (req, res) => {
  try {
    const { title, content, tags, author, category } = req.body;

    // Validate required fields
    if (!title || !content || !author) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, content, and author'
      });
    }

    // Verify author exists
    const user = await User.findById(author);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Author not found'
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
      .populate('author', 'name studentId email');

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
      .populate('author', 'name studentId email');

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
router.post('/:id/reaction', async (req, res) => {
  try {
    const { userId, action } = req.body; // action: 'like', 'dislike', or 'unlike'

    if (!userId || !action) {
      return res.status(400).json({
        success: false,
        message: 'Please provide userId and action'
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

    const updatedBlog = await Blog.findById(blog._id).populate('author', 'name studentId email');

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

// GET comments for a blog
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await BlogComment.find({ blog: req.params.id, parentComment: null })
      .populate('author', 'name studentId email')
      .populate({
        path: 'replies',
        populate: [
          {
            path: 'author',
            select: 'name studentId email'
          },
          {
            path: 'replies',
            populate: {
              path: 'author',
              select: 'name studentId email'
            }
          }
        ]
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: comments.length,
      data: comments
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
router.post('/:id/comments', async (req, res) => {
  try {
    const { content, author, parentComment } = req.body;

    if (!content || !author) {
      return res.status(400).json({
        success: false,
        message: 'Please provide content and author'
      });
    }

    const comment = new BlogComment({
      blog: req.params.id,
      author,
      content,
      parentComment: parentComment || null
    });

    await comment.save();

    // If it's a reply, add to parent's replies
    if (parentComment) {
      await BlogComment.findByIdAndUpdate(
        parentComment,
        { $push: { replies: comment._id } }
      );
    }

    const populatedComment = await BlogComment.findById(comment._id)
      .populate('author', 'name studentId email');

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
router.put('/comments/:commentId', async (req, res) => {
  try {
    const { content } = req.body;

    const comment = await BlogComment.findByIdAndUpdate(
      req.params.commentId,
      { content, isEdited: true },
      { new: true }
    ).populate('author', 'name studentId email');

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: comment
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
