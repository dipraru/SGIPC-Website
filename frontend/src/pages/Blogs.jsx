import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  Edit2, 
  TrendingUp,
  Clock,
  Filter,
  BookOpen,
  Tag,
  Send,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  Megaphone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { blogAPI } from '../services/api';
import { getRelativeTime, getFormattedDateTime } from '../utils/timeUtils';

const Blogs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('new');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);

  // Current user from auth context
  const currentUser = user ? {
    id: user.id || user._id,
    name: user.name,
    studentId: user.studentId,
    role: user.role
  } : null;

  // Fetch blogs from API
  useEffect(() => {
    fetchBlogs();
  }, [activeFilter, searchQuery]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await blogAPI.getAllBlogs(activeFilter, searchQuery);
      setBlogs(response.data || []);
    } catch (err) {
      console.error('Error fetching blogs:', err);
      setError('Failed to load blogs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch comments for a blog
  const fetchComments = async (blogId) => {
    try {
      const response = await blogAPI.getComments(blogId);
      setComments(prev => ({
        ...prev,
        [blogId]: response.data || []
      }));
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };

  const toggleComments = (blogId) => {
    setShowComments(prev => ({
      ...prev,
      [blogId]: !prev[blogId]
    }));

    if (!comments[blogId]) {
      fetchComments(blogId);
    }
  };

  const handleLike = async (blogId, currentReaction) => {
    try {
      const action = currentReaction === 'liked' ? 'unlike' : 'like';
      const response = await blogAPI.reactToBlog(blogId, currentUser.id, action);
      
      // Update the blog in state immediately
      if (response.success) {
        setBlogs(prevBlogs => 
          prevBlogs.map(blog => 
            blog._id === blogId 
              ? { 
                  ...blog, 
                  likesCount: response.data.likesCount,
                  dislikesCount: response.data.dislikesCount,
                  likedBy: response.data.likedBy,
                  dislikedBy: response.data.dislikedBy
                }
              : blog
          )
        );
      }
    } catch (err) {
      console.error('Error liking blog:', err);
    }
  };

  const handleDislike = async (blogId, currentReaction) => {
    try {
      const action = currentReaction === 'disliked' ? 'unlike' : 'dislike';
      const response = await blogAPI.reactToBlog(blogId, currentUser.id, action);
      
      // Update the blog in state immediately
      if (response.success) {
        setBlogs(prevBlogs => 
          prevBlogs.map(blog => 
            blog._id === blogId 
              ? { 
                  ...blog, 
                  likesCount: response.data.likesCount,
                  dislikesCount: response.data.dislikesCount,
                  likedBy: response.data.likedBy,
                  dislikedBy: response.data.dislikedBy
                }
              : blog
          )
        );
      }
    } catch (err) {
      console.error('Error disliking blog:', err);
    }
  };

  const handleAddComment = async (blogId, content, parentComment = null) => {
    if (!currentUser) {
      alert('You must be logged in to comment');
      return;
    }
    
    try {
      const response = await blogAPI.createComment(blogId, {
        content,
        parentComment
      });
      
      if (response.success) {
        // Refresh comments to show the new one
        await fetchComments(blogId);
        
        // Update comment count in the blog list
        setBlogs(prevBlogs =>
          prevBlogs.map(blog =>
            blog._id === blogId
              ? { ...blog, commentsCount: (blog.commentsCount || 0) + 1 }
              : blog
          )
        );
      }
      
      setReplyingTo(null);
    } catch (err) {
      console.error('Error adding comment:', err);
    }
  };

  const handleEditBlog = async (blogId, blogData) => {
    try {
      const response = await blogAPI.updateBlog(blogId, blogData);
      
      if (response.success) {
        // Update the blog in state
        setBlogs(prevBlogs =>
          prevBlogs.map(blog =>
            blog._id === blogId
              ? { ...blog, ...response.data }
              : blog
          )
        );
      }
    } catch (err) {
      console.error('Error editing blog:', err);
      alert('Failed to update blog. Please try again.');
    }
  };

  const handleEditComment = async (commentId, content) => {
    try {
      const response = await blogAPI.updateComment(commentId, content);
      
      if (response.success) {
        // Refresh comments to show the updated one
        const blogId = Object.keys(comments).find(id => 
          comments[id].some(c => findCommentById(c, commentId))
        );
        
        if (blogId) {
          await fetchComments(blogId);
        }
      }
    } catch (err) {
      console.error('Error editing comment:', err);
      alert('Failed to update comment. Please try again.');
    }
  };

  // Helper function to find a comment by ID in nested structure
  const findCommentById = (comment, id) => {
    if (comment._id === id) return true;
    if (comment.replies && comment.replies.length > 0) {
      return comment.replies.some(reply => findCommentById(reply, id));
    }
    return false;
  };

  const filters = [
    { id: 'new', label: 'New', icon: Clock },
    { id: 'recent', label: 'Recent', icon: TrendingUp },
    { id: 'popular', label: 'Popular', icon: ThumbsUp },
    { id: 'my', label: 'My Posts', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-light-900 dark:text-white mb-2">
                <span className="gradient-text">Programming</span> Blogs
              </h1>
              <p className="text-light-600 dark:text-dark-400">
                Share knowledge, learn from others, and grow together
              </p>
            </div>
            <Link
              to="/notices"
              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            >
              <Megaphone className="h-5 w-5" />
              <span>View Notices</span>
            </Link>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="card mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto">
              {filters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                      activeFilter === filter.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-light-200 dark:bg-dark-800 text-light-700 dark:text-dark-300 hover:bg-light-300 dark:hover:bg-dark-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{filter.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search */}
            <div className="flex items-center space-x-3">
              <div className="relative flex-1 lg:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-light-500 dark:text-dark-500" />
                <input
                  type="text"
                  placeholder="Search blogs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="h-5 w-5" />
                <span className="hidden md:inline">New Blog</span>
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-light-600 dark:text-dark-400">Loading blogs...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="card bg-red-100 dark:bg-red-900/20 border-red-300 dark:border-red-700">
            <p className="text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && blogs.length === 0 && (
          <div className="card text-center py-12">
            <BookOpen className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-light-900 dark:text-white mb-2">No blogs found</h3>
            <p className="text-light-600 dark:text-dark-400 mb-6">
              {searchQuery ? 'Try a different search term' : 'Be the first to create a blog post!'}
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              Create Your First Blog
            </button>
          </div>
        )}

        {/* Blogs List */}
        {!loading && !error && blogs.length > 0 && (
          <div className="space-y-6">
            {blogs.map((blog) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                currentUser={currentUser}
                onLike={handleLike}
                onDislike={handleDislike}
                onToggleComments={toggleComments}
                showComments={showComments[blog._id]}
                comments={comments[blog._id] || []}
                onAddComment={handleAddComment}
                onEditBlog={handleEditBlog}
                onEditComment={handleEditComment}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
              />
            ))}
          </div>
        )}

        {/* Create Blog Modal */}
        {showCreateModal && (
          <CreateBlogModal
            currentUser={currentUser}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              fetchBlogs();
            }}
          />
        )}
      </div>
    </div>
  );
};

// Blog Card Component
const BlogCard = ({ blog, currentUser, onLike, onDislike, onToggleComments, showComments, comments, onAddComment, onEditBlog, onEditComment, replyingTo, setReplyingTo }) => {
  const navigate = useNavigate();
  const [showFullContent, setShowFullContent] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTexts, setReplyTexts] = useState({});
  const [isEditingBlog, setIsEditingBlog] = useState(false);
  const [editBlogData, setEditBlogData] = useState({
    title: blog.title,
    content: blog.content,
    tags: blog.tags || []
  });

  if (!currentUser) return null;

  const currentUserId = currentUser.id?.toString();
  // likedBy and dislikedBy are arrays of user IDs (as ObjectIds or strings)
  // Need to check if current user's ID is in the arrays
  const isLiked = !!(currentUserId && blog.likedBy?.some(id => id?.toString() === currentUserId));
  const isDisliked = !!(currentUserId && blog.dislikedBy?.some(id => id?.toString() === currentUserId));
  const isAuthor = blog.author?._id?.toString?.() === currentUserId;
  const isAuthorAdmin = blog.author?.role === 'admin';

  const handleAuthorClick = (e) => {
    e.stopPropagation(); // Prevent event bubbling
    // Don't allow non-admin users to navigate to admin profile
    // But allow admins to view any profile
    const isCurrentUserAdmin = currentUser && currentUser.role === 'admin';
    if (isAuthorAdmin && !isCurrentUserAdmin) return;
    if (blog.author?._id) {
      navigate(`/profile/${blog.author._id}`);
    }
  };

  const handleSubmitComment = () => {
    if (commentText.trim()) {
      onAddComment(blog._id, commentText);
      setCommentText('');
    }
  };

  const handleSubmitReply = (parentId) => {
    const replyText = replyTexts[parentId] || '';
    if (replyText.trim()) {
      onAddComment(blog._id, replyText, parentId);
      setReplyTexts(prev => ({ ...prev, [parentId]: '' }));
      setReplyingTo(null);
    }
  };

  const handleReplyTextChange = (commentId, text) => {
    setReplyTexts(prev => ({ ...prev, [commentId]: text }));
  };

  const handleEditBlog = () => {
    setIsEditingBlog(true);
    setEditBlogData({
      title: blog.title,
      content: blog.content,
      tags: blog.tags || []
    });
  };

  const handleSaveBlog = async () => {
    await onEditBlog(blog._id, editBlogData);
    setIsEditingBlog(false);
  };

  const handleCancelEdit = () => {
    setIsEditingBlog(false);
    setEditBlogData({
      title: blog.title,
      content: blog.content,
      tags: blog.tags || []
    });
  };

  const contentPreview = blog.content.substring(0, 200);
  const shouldTruncate = blog.content.length > 200;

  return (
    <div className="card group">
      {/* Author Info */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-start space-x-3">
          <div 
            className={`h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold ${!isAuthorAdmin || (currentUser && currentUser.role === 'admin') ? 'cursor-pointer hover:ring-2 hover:ring-primary-300' : ''}`}
            onClick={handleAuthorClick}
          >
            {blog.author?.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p 
              className={`font-medium text-light-900 dark:text-white ${!isAuthorAdmin || (currentUser && currentUser.role === 'admin') ? 'cursor-pointer hover:text-primary-600' : ''}`}
              onClick={handleAuthorClick}
            >
              {blog.author?.name || 'Unknown'}
              {isAuthorAdmin && <span className="ml-2 text-xs px-2 py-0.5 bg-red-500 text-white rounded">Admin</span>}
            </p>
            <p 
              className="text-xs text-light-600 dark:text-dark-500 cursor-help" 
              title={getFormattedDateTime(blog.createdAt)}
            >
              {getRelativeTime(blog.createdAt)}
              {blog.updatedAt && blog.updatedAt !== blog.createdAt && ' (edited)'}
            </p>
          </div>
        </div>
        
        {/* Edit Button - Only show if user is author */}
        {isAuthor && !isEditingBlog && (
          <button
            onClick={handleEditBlog}
            className="p-2 text-light-600 dark:text-dark-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
            title="Edit blog"
          >
            <Edit2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {isEditingBlog ? (
        /* Edit Mode */
        <div className="space-y-4">
          <input
            type="text"
            value={editBlogData.title}
            onChange={(e) => setEditBlogData(prev => ({ ...prev, title: e.target.value }))}
            className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="Blog title..."
          />
          <textarea
            value={editBlogData.content}
            onChange={(e) => setEditBlogData(prev => ({ ...prev, content: e.target.value }))}
            className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows="6"
            placeholder="Blog content..."
          />
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveBlog}
              className="btn-primary flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </button>
            <button
              onClick={handleCancelEdit}
              className="btn-secondary flex items-center space-x-2"
            >
              <X className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        /* View Mode */
        <>
          {/* Blog Content */}
          <h3 className="text-xl font-bold text-light-900 dark:text-white mb-3 group-hover:text-primary-500 transition-colors">
            {blog.title}
          </h3>

          <p className="text-light-700 dark:text-dark-300 mb-4 whitespace-pre-wrap">
            {showFullContent ? blog.content : contentPreview}
            {!showFullContent && shouldTruncate && '...'}
          </p>

          {shouldTruncate && (
            <button
              onClick={() => setShowFullContent(!showFullContent)}
              className="text-primary-500 hover:text-primary-600 text-sm font-medium mb-4"
            >
              {showFullContent ? 'Show Less' : 'Read More'}
            </button>
          )}

          {/* Tags */}
          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {blog.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs rounded-full"
                >
                  <Tag className="h-3 w-3 mr-1" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-light-300 dark:border-dark-800">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => onLike(blog._id, isLiked ? 'liked' : null)}
                className={`flex items-center space-x-1 transition-all ${
                  isLiked
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-light-600 dark:text-dark-400 hover:text-blue-500'
                }`}
              >
                <ThumbsUp
                  className="h-5 w-5"
                  fill={isLiked ? 'currentColor' : 'none'}
                />
                <span className="font-medium">{blog.likesCount || 0}</span>
              </button>

              <button
                onClick={() => onDislike(blog._id, isDisliked ? 'disliked' : null)}
                className={`flex items-center space-x-1 transition-all ${
                  isDisliked
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-light-600 dark:text-dark-400 hover:text-red-500'
                }`}
              >
                <ThumbsDown
                  className="h-5 w-5"
                  fill={isDisliked ? 'currentColor' : 'none'}
                />
                <span className="font-medium">{blog.dislikesCount || 0}</span>
              </button>

              <button
                onClick={() => onToggleComments(blog._id)}
                className="flex items-center space-x-1 text-light-600 dark:text-dark-400 hover:text-primary-500 transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
                <span className="font-medium">{blog.commentsCount || 0}</span>
              </button>
            </div>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="mt-4 pt-4 border-t border-light-300 dark:border-dark-800">
              {/* Add Comment */}
              <div className="mb-4">
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                      rows="2"
                    />
                    <button
                      onClick={handleSubmitComment}
                      disabled={!commentText.trim()}
                      className="mt-2 btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" />
                      <span>Comment</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Comments List */}
              <div className="space-y-4">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment._id}
                    comment={comment}
                    currentUser={currentUser}
                    replyingTo={replyingTo}
                    setReplyingTo={setReplyingTo}
                    replyTexts={replyTexts}
                    onReplyTextChange={handleReplyTextChange}
                    onSubmitReply={handleSubmitReply}
                    onEditComment={onEditComment}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Comment Item Component with collapse/expand functionality
const CommentItem = ({ comment, currentUser, replyingTo, setReplyingTo, replyTexts, onReplyTextChange, onSubmitReply, onEditComment, depth = 0 }) => {
  const navigate = useNavigate();
  const [showReplies, setShowReplies] = useState(false);
  const [visibleRepliesCount, setVisibleRepliesCount] = useState(2); // Show 2 replies initially
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  
  // Cap indentation at level 6 (0-indexed), so level 7 and beyond stay at the same indent
  const maxDepth = 6;
  const currentDepth = Math.min(depth, maxDepth);
  const marginLeft = currentDepth > 0 ? `ml-8` : '';
  
  const hasReplies = comment.replies && comment.replies.length > 0;
  const totalReplies = hasReplies ? comment.replies.length : 0;
  const visibleReplies = showReplies ? comment.replies.slice(0, visibleRepliesCount) : [];
  const hasMoreReplies = showReplies && visibleRepliesCount < totalReplies;
  const isAuthor = comment.author?._id === currentUser?.id;
  const isAuthorAdmin = comment.author?.role === 'admin';
  
  const handleAuthorClick = () => {
    // Don't allow non-admin users to navigate to admin profile
    // But allow admins to view any profile
    const isCurrentUserAdmin = currentUser && currentUser.role === 'admin';
    if (isAuthorAdmin && !isCurrentUserAdmin) return;
    navigate(`/profile/${comment.author._id}`);
  };
  
  const handleShowReplies = () => {
    setShowReplies(true);
    setVisibleRepliesCount(2); // Start by showing 2 replies
  };
  
  const handleShowMoreReplies = () => {
    setVisibleRepliesCount(prev => Math.min(prev + 3, totalReplies)); // Show 3 more replies
  };
  
  const handleHideReplies = () => {
    setShowReplies(false);
    setVisibleRepliesCount(2);
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(comment.content);
  };

  const handleSaveEdit = async () => {
    if (editContent.trim() && editContent !== comment.content) {
      await onEditComment(comment._id, editContent);
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(comment.content);
  };
  
  return (
    <div className="space-y-3">
      <div className="flex items-start space-x-3">
        <div 
          className={`h-8 w-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${!isAuthorAdmin || (currentUser && currentUser.role === 'admin') ? 'cursor-pointer hover:ring-2 hover:ring-purple-300' : ''}`}
          onClick={handleAuthorClick}
        >
          {comment.author?.name?.charAt(0) || 'U'}
        </div>
        <div className="flex-1 min-w-0">
          {isEditing ? (
            /* Edit Mode */
            <div className="space-y-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-3 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
                rows="3"
              />
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={!editContent.trim()}
                  className="btn-primary text-xs py-1 px-3 disabled:opacity-50 flex items-center space-x-1"
                >
                  <Save className="h-3 w-3" />
                  <span>Save</span>
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="btn-secondary text-xs py-1 px-3 flex items-center space-x-1"
                >
                  <X className="h-3 w-3" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          ) : (
            /* View Mode */
            <>
              <div className="bg-light-100 dark:bg-dark-800 rounded-lg p-3">
                <div className="flex items-start justify-between">
                  <p 
                    className={`text-sm font-medium text-light-900 dark:text-white ${!isAuthorAdmin || (currentUser && currentUser.role === 'admin') ? 'cursor-pointer hover:text-primary-600' : ''}`}
                    onClick={handleAuthorClick}
                  >
                    {comment.author?.name || 'Unknown'}
                    {isAuthorAdmin && <span className="ml-2 text-xs px-1.5 py-0.5 bg-red-500 text-white rounded">Admin</span>}
                  </p>
                  {isAuthor && (
                    <button
                      onClick={handleEdit}
                      className="p-1 text-light-600 dark:text-dark-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors flex-shrink-0"
                      title="Edit comment"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-light-700 dark:text-dark-300 mt-1 whitespace-pre-wrap">
                  {comment.content}
                </p>
                {comment.isEdited && (
                  <span className="text-xs text-light-500 dark:text-dark-500 italic mt-1 block">
                    (edited)
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-4 mt-2">
                <span 
                  className="text-xs text-light-500 dark:text-dark-500 cursor-help" 
                  title={getFormattedDateTime(comment.createdAt)}
                >
                  {getRelativeTime(comment.createdAt)}
                </span>
                <button
                  onClick={() => setReplyingTo(comment._id)}
                  className="text-xs text-primary-500 hover:text-primary-600 font-medium"
                >
                  Reply
                </button>
                
                {/* Show/Hide Replies Button */}
                {hasReplies && (
                  <>
                    {!showReplies ? (
                      <button
                        onClick={handleShowReplies}
                        className="text-xs text-primary-500 hover:text-primary-600 font-medium flex items-center space-x-1"
                      >
                        <span>Show {totalReplies} {totalReplies === 1 ? 'reply' : 'replies'}</span>
                        <ChevronDown className="h-3 w-3" />
                      </button>
                    ) : (
                      <button
                        onClick={handleHideReplies}
                        className="text-xs text-primary-500 hover:text-primary-600 font-medium flex items-center space-x-1"
                      >
                        <span>Hide replies</span>
                        <ChevronUp className="h-3 w-3" />
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* Reply Form */}
              {replyingTo === comment._id && (
                <div className="mt-3 ml-4">
                  <textarea
                    value={replyTexts[comment._id] || ''}
                    onChange={(e) => onReplyTextChange(comment._id, e.target.value)}
                    placeholder="Write a reply..."
                    className="w-full px-3 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none text-sm"
                    rows="2"
                  />
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      onClick={() => onSubmitReply(comment._id)}
                      disabled={!(replyTexts[comment._id] || '').trim()}
                      className="btn-primary text-sm py-1 px-3 disabled:opacity-50"
                    >
                      Reply
                    </button>
                    <button
                      onClick={() => {
                        setReplyingTo(null);
                        onReplyTextChange(comment._id, '');
                      }}
                      className="btn-secondary text-sm py-1 px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Nested Replies - Only show if expanded */}
              {showReplies && visibleReplies.length > 0 && (
                <div className={`${marginLeft} mt-3 space-y-3`}>
                  {visibleReplies.map((reply) => (
                    <CommentItem
                      key={reply._id}
                      comment={reply}
                      currentUser={currentUser}
                      replyingTo={replyingTo}
                      setReplyingTo={setReplyingTo}
                      replyTexts={replyTexts}
                      onReplyTextChange={onReplyTextChange}
                      onSubmitReply={onSubmitReply}
                      onEditComment={onEditComment}
                      depth={depth + 1}
                    />
                  ))}
                  
                  {/* Show More Replies Button */}
                  {hasMoreReplies && (
                    <button
                      onClick={handleShowMoreReplies}
                      className="text-xs text-primary-500 hover:text-primary-600 font-medium flex items-center space-x-1 ml-2"
                    >
                      <span>Show more replies ({totalReplies - visibleRepliesCount} remaining)</span>
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Create Blog Modal Component
const CreateBlogModal = ({ currentUser, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [category, setCategory] = useState('General');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      setCreating(true);
      setError(null);

      const blogData = {
        title: title.trim(),
        content: content.trim(),
        author: currentUser.id,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        category
      };

      await blogAPI.createBlog(blogData);
      onSuccess();
    } catch (err) {
      console.error('Error creating blog:', err);
      setError('Failed to create blog. Please try again.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-light-300 dark:border-dark-800">
        <div className="p-6 border-b border-light-300 dark:border-dark-800">
          <h2 className="text-2xl font-bold text-light-900 dark:text-white">Create New Blog Post</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter blog title..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">
              Content *
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Write your blog content here..."
              rows="10"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g., JavaScript, React, Tutorial"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="General">General</option>
              <option value="Tutorial">Tutorial</option>
              <option value="Discussion">Discussion</option>
              <option value="News">News</option>
              <option value="Resources">Resources</option>
            </select>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={creating}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={creating}
            >
              {creating ? 'Creating...' : 'Create Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Blogs;
