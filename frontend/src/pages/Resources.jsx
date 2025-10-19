import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  Trash2,
  Download,
  ExternalLink,
  FileText,
  Video,
  Code,
  Link as LinkIcon,
  Book,
  AlertTriangle
} from 'lucide-react';
import resourceAPI from '../services/resourceAPI';
import { getRelativeTime, getFormattedDateTime } from '../utils/timeUtils';
import { useAuth } from '../context/AuthContext';

const Resources = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const normalizeId = (value) => {
    if (!value) return null;
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      if (value._id) return normalizeId(value._id);
      if (typeof value.toString === 'function') return value.toString();
    }
    return null;
  };

  const currentUserId = normalizeId(user?.id || user?._id);
  const currentUser = user ? {
    id: currentUserId,
    name: user.name,
    studentId: user.studentId,
    role: user.role
  } : null;

  const isCurrentUserAdmin = currentUser?.role === 'admin';
  const isInAdminSection = location.pathname.startsWith('/admin');

  const [activeFilter, setActiveFilter] = useState('new');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingResource, setEditingResource] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [collapsedReplies, setCollapsedReplies] = useState({});

  const canNavigateToProfile = (author) => {
    if (!author || !author._id) return false;
    if (author.role === 'admin' && !isCurrentUserAdmin) return false;
    return true;
  };

  const navigateToAuthorProfile = (author) => {
    if (!author) return;
    if (!canNavigateToProfile(author)) return;
    const targetId = normalizeId(author._id);
    if (!targetId) return;
    const profilePath = isCurrentUserAdmin && isInAdminSection
      ? `/admin/profile/${targetId}`
      : `/profile/${targetId}`;
    navigate(profilePath);
  };

  const resourceTypeIcons = {
    document: FileText,
    video: Video,
    code: Code,
    link: LinkIcon,
    book: Book,
    tutorial: BookOpen,
    other: FileText
  };

  const resourceCategories = [
    { value: 'algorithms', label: 'Algorithms' },
    { value: 'data_structures', label: 'Data Structures' },
    { value: 'web_development', label: 'Web Development' },
    { value: 'mobile_development', label: 'Mobile Development' },
    { value: 'machine_learning', label: 'Machine Learning' },
    { value: 'competitive_programming', label: 'Competitive Programming' },
    { value: 'database', label: 'Database' },
    { value: 'other', label: 'Other' }
  ];

  const resourceTypes = [
    { value: 'document', label: 'PDF Document' },
    { value: 'video', label: 'Video Tutorial' },
    { value: 'link', label: 'External Link' },
    { value: 'code', label: 'Code Repository' },
    { value: 'tutorial', label: 'Tutorial' },
    { value: 'book', label: 'Book' },
    { value: 'other', label: 'Other' }
  ];

  // Fetch resources from API
  useEffect(() => {
    fetchResources();
  }, [activeFilter, searchQuery]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await resourceAPI.getAllResources({
        filter: activeFilter,
        search: searchQuery
      });
      setResources(response.data || []);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setError('Failed to load resources. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch comments for a resource
  const fetchComments = async (resourceId) => {
    try {
      const response = await resourceAPI.getComments(resourceId);
      setComments(prev => ({
        ...prev,
        [resourceId]: response.data || []
      }));
    } catch (err) {
      console.error('Error fetching comments:', err);
    }
  };

  const toggleComments = (resourceId) => {
    setShowComments(prev => ({
      ...prev,
      [resourceId]: !prev[resourceId]
    }));

    if (!comments[resourceId]) {
      fetchComments(resourceId);
    }
  };

  const handleLike = async (resourceId, currentReaction) => {
    if (!currentUserId) return;
    try {
      const response = await resourceAPI.likeResource(resourceId, currentUserId);
      
      if (response.success) {
        setResources(prevResources => 
          prevResources.map(resource => 
            resource._id === resourceId 
              ? { 
                  ...resource, 
                  likesCount: response.data.likesCount,
                  dislikesCount: response.data.dislikesCount,
                  likes: response.data.likes,
                  dislikes: response.data.dislikes
                }
              : resource
          )
        );
      }
    } catch (err) {
      console.error('Error liking resource:', err);
    }
  };

  const handleDislike = async (resourceId, currentReaction) => {
    if (!currentUserId) return;
    try {
      const response = await resourceAPI.dislikeResource(resourceId, currentUserId);
      
      if (response.success) {
        setResources(prevResources => 
          prevResources.map(resource => 
            resource._id === resourceId 
              ? { 
                  ...resource, 
                  likesCount: response.data.likesCount,
                  dislikesCount: response.data.dislikesCount,
                  likes: response.data.likes,
                  dislikes: response.data.dislikes
                }
              : resource
          )
        );
      }
    } catch (err) {
      console.error('Error disliking resource:', err);
    }
  };

  const handleDownload = async (resourceId, url) => {
    try {
      await resourceAPI.incrementDownloadCount(resourceId);
      window.open(url, '_blank');
      
      // Update download count in UI
      setResources(prevResources => 
        prevResources.map(resource => 
          resource._id === resourceId 
            ? { ...resource, downloadsCount: (resource.downloadsCount || 0) + 1 }
            : resource
        )
      );
    } catch (err) {
      console.error('Error tracking download:', err);
      // Still open the link even if tracking fails
      window.open(url, '_blank');
    }
  };

  const handleDeleteResource = async (resourceId) => {
    try {
      const response = await resourceAPI.deleteResource(resourceId);
      
      if (response.success) {
        setResources(prevResources => 
          prevResources.filter(resource => resource._id !== resourceId)
        );
        setDeleteConfirm(null);
        alert('Resource and all its comments have been deleted successfully');
      }
    } catch (err) {
      console.error('Error deleting resource:', err);
      alert('Failed to delete resource. Please try again.');
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    if (!currentUserId) return;
    const formData = new FormData(e.target);
    
    const resourceLinks = [];
    const linkUrl = formData.get('resourceUrl');
    const linkTitle = formData.get('resourceLinkTitle');
    
    if (linkUrl) {
      resourceLinks.push({
        url: linkUrl,
        title: linkTitle || 'Resource Link'
      });
    }

    const tags = formData.get('tags')
      ? formData.get('tags').split(',').map(tag => tag.trim())
      : [];

    const resourceData = {
      title: formData.get('title'),
      description: formData.get('description'),
      resourceType: formData.get('resourceType'),
      category: formData.get('category'),
      resourceLinks,
      tags,
      author: currentUserId
    };

    try {
      const response = await resourceAPI.createResource(resourceData);
      if (response.success) {
        setShowCreateModal(false);
        fetchResources();
        e.target.reset();
      }
    } catch (err) {
      console.error('Error creating resource:', err);
      alert('Failed to create resource. Please try again.');
    }
  };

  const handleEditResource = async (resourceId, resourceData) => {
    try {
      const response = await resourceAPI.updateResource(resourceId, resourceData);
      
      if (response.success) {
        setResources(prevResources =>
          prevResources.map(resource =>
            resource._id === resourceId ? response.data : resource
          )
        );
        setEditingResource(null);
      }
    } catch (err) {
      console.error('Error updating resource:', err);
      alert('Failed to update resource. Please try again.');
    }
  };

  const handleCommentLike = async (resourceId, commentId, currentReaction) => {
    if (!currentUserId) return;
    try {
      const response = await resourceAPI.likeComment(resourceId, commentId, currentUserId);
      
      if (response.success) {
        updateCommentInState(resourceId, commentId, response.data);
      }
    } catch (err) {
      console.error('Error liking comment:', err);
    }
  };

  const handleCommentDislike = async (resourceId, commentId, currentReaction) => {
    if (!currentUserId) return;
    try {
      const response = await resourceAPI.dislikeComment(resourceId, commentId, currentUserId);
      
      if (response.success) {
        updateCommentInState(resourceId, commentId, response.data);
      }
    } catch (err) {
      console.error('Error disliking comment:', err);
    }
  };

  const updateCommentInState = (resourceId, commentId, updatedData) => {
    setComments(prevComments => {
      const resourceComments = prevComments[resourceId] || [];
      
      const updateComment = (commentsList) => {
        return commentsList.map(comment => {
          if (comment._id === commentId) {
            return { ...comment, ...updatedData };
          }
          if (comment.replies && comment.replies.length > 0) {
            return { ...comment, replies: updateComment(comment.replies) };
          }
          return comment;
        });
      };

      return {
        ...prevComments,
        [resourceId]: updateComment(resourceComments)
      };
    });
  };

  const handleComment = async (resourceId, content, parentCommentId = null) => {
    if (!currentUserId) return;
    try {
      const response = await resourceAPI.createComment(resourceId, {
        content,
        author: currentUserId,
        parentComment: parentCommentId
      });

      if (response.success) {
        if (!parentCommentId) {
          setComments(prev => ({
            ...prev,
            [resourceId]: [response.data, ...(prev[resourceId] || [])]
          }));
        } else {
          fetchComments(resourceId);
        }
        setReplyingTo(null);
      }
    } catch (err) {
      console.error('Error posting comment:', err);
    }
  };

  const handleEditComment = async (resourceId, commentId, content) => {
    try {
      const response = await resourceAPI.updateComment(resourceId, commentId, content);
      
      if (response.success) {
        const updatedComment = response.data;
        updateCommentInState(resourceId, commentId, updatedComment);
        setEditingComment(null);
      }
    } catch (err) {
      console.error('Error updating comment:', err);
      alert('Failed to update comment. Please try again.');
    }
  };

  const handleDeleteComment = async (resourceId, commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment and all its replies?')) {
      return;
    }

    try {
      const response = await resourceAPI.deleteComment(resourceId, commentId);
      
      if (response.success) {
        fetchComments(resourceId);
      }
    } catch (err) {
      console.error('Error deleting comment:', err);
      alert('Failed to delete comment. Please try again.');
    }
  };

  const toggleReplies = (commentId) => {
    setCollapsedReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const getUserReaction = (item) => {
    if (!currentUserId) return null;
    const liked = item.likes?.some(like => 
      normalizeId(like.user) === currentUserId
    );
    const disliked = item.dislikes?.some(dislike => 
      normalizeId(dislike.user) === currentUserId
    );

    if (liked) return 'liked';
    if (disliked) return 'disliked';
    return null;
  };

  const renderComment = (comment, resourceId, depth = 0) => {
    const isEditing = editingComment === comment._id;
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isCollapsed = collapsedReplies[comment._id];
    const userReaction = getUserReaction(comment);

    return (
      <div key={comment._id} className={`${depth > 0 ? 'ml-8 mt-3' : 'mb-4'} border-l-2 border-light-300 dark:border-dark-700 pl-4`}>
        <div className="bg-light-100 dark:bg-dark-800 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => navigateToAuthorProfile(comment.author)}
                  disabled={!canNavigateToProfile(comment.author)}
                  className={`font-medium text-left ${canNavigateToProfile(comment.author)
                    ? 'text-primary-600 dark:text-primary-400 hover:underline cursor-pointer'
                    : 'text-light-900 dark:text-white cursor-default'
                  }`}
                >
                  {comment.author?.name || 'Unknown'}
                </button>
                <span className="text-xs text-light-500 dark:text-dark-400">{comment.author?.studentId}</span>
                <span className="text-xs text-light-400 dark:text-dark-500">•</span>
                <span 
                  className="text-xs text-light-500 dark:text-dark-400"
                  title={getFormattedDateTime(comment.createdAt)}
                >
                  {getRelativeTime(comment.createdAt)}
                </span>
                {comment.isEdited && (
                  <span className="text-xs text-light-400 dark:text-dark-500 italic">(edited)</span>
                )}
              </div>
              
              {isEditing ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    defaultValue={comment.content}
                    id={`edit-comment-${comment._id}`}
                    className="flex-1 px-3 py-2 bg-white dark:bg-dark-900 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    onClick={() => {
                      const input = document.getElementById(`edit-comment-${comment._id}`);
                      handleEditComment(resourceId, comment._id, input.value);
                    }}
                    className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                    title="Save"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setEditingComment(null)}
                    className="p-2 text-light-600 dark:text-dark-400 hover:bg-light-200 dark:hover:bg-dark-700 rounded-lg transition-colors"
                    title="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <p className="text-light-700 dark:text-dark-300">{comment.content}</p>
              )}
            </div>
            
            {currentUserId && normalizeId(comment.author?._id) === currentUserId && !isEditing && (
              <div className="flex gap-1 ml-2">
                <button
                  onClick={() => setEditingComment(comment._id)}
                  className="p-1.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                  title="Edit comment"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteComment(resourceId, comment._id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Delete comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={() => handleCommentLike(resourceId, comment._id, userReaction)}
              className={`flex items-center gap-1 text-sm transition-colors ${
                userReaction === 'liked' 
                  ? 'text-primary-600 dark:text-primary-400' 
                  : 'text-light-600 dark:text-dark-400 hover:text-primary-600'
              }`}
            >
              <ThumbsUp
                className="w-4 h-4"
                fill={userReaction === 'liked' ? 'currentColor' : 'none'}
              />
              <span>{comment.likesCount || 0}</span>
            </button>
            
            <button
              onClick={() => handleCommentDislike(resourceId, comment._id, userReaction)}
              className={`flex items-center gap-1 text-sm transition-colors ${
                userReaction === 'disliked' 
                  ? 'text-red-600 dark:text-red-400' 
                  : 'text-light-600 dark:text-dark-400 hover:text-red-600'
              }`}
            >
              <ThumbsDown
                className="w-4 h-4"
                fill={userReaction === 'disliked' ? 'currentColor' : 'none'}
              />
              <span>{comment.dislikesCount || 0}</span>
            </button>

            {depth < 7 && (
              <button
                onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                className="text-sm text-light-600 dark:text-dark-400 hover:text-primary-600 transition-colors"
              >
                Reply
              </button>
            )}

            {hasReplies && (
              <button
                onClick={() => toggleReplies(comment._id)}
                className="flex items-center gap-1 text-sm text-light-600 dark:text-dark-400 hover:text-primary-600 transition-colors"
              >
                {isCollapsed ? (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Show {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    Hide replies
                  </>
                )}
              </button>
            )}
          </div>

          {replyingTo === comment._id && (
            <div className="mt-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const content = e.target.elements.replyContent.value;
                  if (content.trim()) {
                    handleComment(resourceId, content, comment._id);
                    e.target.reset();
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  name="replyContent"
                  placeholder="Write a reply..."
                  className="flex-1 px-4 py-2 bg-white dark:bg-dark-900 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  className="btn-primary"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>

        {hasReplies && !isCollapsed && (
          <div className="mt-2">
            {comment.replies.map(reply => renderComment(reply, resourceId, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderResource = (resource) => {
    const userReaction = getUserReaction(resource);
    const ResourceIcon = resourceTypeIcons[resource.resourceType] || FileText;
    const isEditing = editingResource === resource._id;

    return (
      <div key={resource._id} className="card">
        <div className="p-0">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                  <ResourceIcon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  {isEditing ? (
                    <input
                      type="text"
                      defaultValue={resource.title}
                      id={`edit-title-${resource._id}`}
                      className="text-xl font-bold bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  ) : (
                    <h3 className="text-xl font-bold text-light-900 dark:text-white">{resource.title}</h3>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => navigateToAuthorProfile(resource.author)}
                      disabled={!canNavigateToProfile(resource.author)}
                      className={`text-sm text-left ${canNavigateToProfile(resource.author)
                        ? 'text-primary-600 dark:text-primary-400 hover:underline cursor-pointer'
                        : 'text-light-600 dark:text-dark-400 cursor-default'
                      }`}
                    >
                      {resource.author?.name || 'Unknown'}
                    </button>
                    <span className="text-xs text-light-400 dark:text-dark-500">•</span>
                    <span 
                      className="text-sm text-light-500 dark:text-dark-400"
                      title={getFormattedDateTime(resource.createdAt)}
                    >
                      {getRelativeTime(resource.createdAt)}
                    </span>
                    {resource.isEdited && (
                      <span className="text-xs text-light-400 dark:text-dark-500 italic">(edited)</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {currentUserId && normalizeId(resource.author?._id) === currentUserId && (
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={() => {
                        const title = document.getElementById(`edit-title-${resource._id}`).value;
                        const description = document.getElementById(`edit-description-${resource._id}`).value;
                        handleEditResource(resource._id, { title, description });
                      }}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Save changes"
                    >
                      <Save className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setEditingResource(null)}
                      className="p-2 text-light-600 dark:text-dark-400 hover:bg-light-200 dark:hover:bg-dark-700 rounded-lg transition-colors"
                      title="Cancel editing"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setEditingResource(resource._id)}
                      className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                      title="Edit resource"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(resource._id)}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Delete resource"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Description */}
          {isEditing ? (
            <textarea
              defaultValue={resource.description}
              id={`edit-description-${resource._id}`}
              rows={3}
              className="w-full bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white mb-4 border border-light-300 dark:border-dark-700 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          ) : (
            <p className="text-light-700 dark:text-dark-300 mb-4 line-clamp-3">{resource.description}</p>
          )}

          {/* Tags and Category */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
              {resource.resourceType}
            </span>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
              {resource.category?.replace('_', ' ')}
            </span>
            {resource.tags?.map((tag, idx) => (
              <span key={idx} className="px-3 py-1 bg-light-200 dark:bg-dark-700 text-light-700 dark:text-dark-300 rounded-full text-xs">
                #{tag}
              </span>
            ))}
          </div>

          {/* Resource Links */}
          {resource.resourceLinks && resource.resourceLinks.length > 0 && (
            <div className="mb-4">
              {resource.resourceLinks.map((link, idx) => (
                <button
                  key={idx}
                  onClick={() => handleDownload(resource._id, link.url)}
                  className="flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 px-3 py-2 rounded-lg transition-colors w-full"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="text-sm font-medium">{link.title || 'Access Resource'}</span>
                </button>
              ))}
            </div>
          )}

          {/* Engagement Stats */}
          <div className="flex items-center gap-6 pt-4 border-t border-light-300 dark:border-dark-700">
            <button
              onClick={() => handleLike(resource._id, userReaction)}
              className={`flex items-center gap-2 transition-colors ${
                userReaction === 'liked' 
                  ? 'text-primary-600 dark:text-primary-400' 
                  : 'text-light-600 dark:text-dark-400 hover:text-primary-600'
              }`}
            >
              <ThumbsUp
                className="w-5 h-5"
                fill={userReaction === 'liked' ? 'currentColor' : 'none'}
              />
              <span className="font-medium">{resource.likesCount || 0}</span>
            </button>

            <button
              onClick={() => handleDislike(resource._id, userReaction)}
              className={`flex items-center gap-2 transition-colors ${
                userReaction === 'disliked' 
                  ? 'text-red-600 dark:text-red-400' 
                  : 'text-light-600 dark:text-dark-400 hover:text-red-600'
              }`}
            >
              <ThumbsDown
                className="w-5 h-5"
                fill={userReaction === 'disliked' ? 'currentColor' : 'none'}
              />
              <span className="font-medium">{resource.dislikesCount || 0}</span>
            </button>

            <button
              onClick={() => toggleComments(resource._id)}
              className="flex items-center gap-2 text-light-600 dark:text-dark-400 hover:text-primary-600 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="font-medium">{resource.commentsCount || 0}</span>
            </button>

            <div className="flex items-center gap-2 text-light-600 dark:text-dark-400">
              <Download className="w-5 h-5" />
              <span className="font-medium">{resource.downloadsCount || 0}</span>
            </div>
          </div>

          {/* Comments Section */}
          {showComments[resource._id] && (
            <div className="mt-6 pt-6 border-t border-light-300 dark:border-dark-700">
              {/* Comment Input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const content = e.target.elements.commentContent.value;
                  if (content.trim()) {
                    handleComment(resource._id, content);
                    e.target.reset();
                  }
                }}
                className="mb-6"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="commentContent"
                    placeholder="Write a comment..."
                    className="flex-1 px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    type="submit"
                    className="btn-primary flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Post</span>
                  </button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-4">
                {comments[resource._id]?.length > 0 ? (
                  comments[resource._id].map(comment => renderComment(comment, resource._id))
                ) : (
                  <p className="text-center text-light-500 dark:text-dark-400 py-4">No comments yet. Be the first to comment!</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Learning Resources</h1>
          <p className="text-light-700 dark:text-dark-300">Explore and share valuable learning materials</p>
        </div>

        {/* Filters and Search */}
        <div className="card mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Bar */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light-500 dark:text-dark-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              {[
                { id: 'new', label: 'Latest', icon: Clock },
                { id: 'popular', label: 'Popular', icon: TrendingUp },
                { id: 'recent', label: 'Recent Activity', icon: MessageCircle },
                { id: 'mostDownloaded', label: 'Most Downloaded', icon: Download }
              ].map(filter => {
                const Icon = filter.icon;
                return (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                      activeFilter === filter.id
                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                        : 'bg-light-200 dark:bg-dark-800 text-light-700 dark:text-dark-300 hover:bg-light-300 dark:hover:bg-dark-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* Create Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              <span className="font-medium">Add Resource</span>
            </button>
          </div>
        </div>

        {/* Resources List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            <p className="mt-4 text-light-600 dark:text-dark-400">Loading resources...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-light-600 dark:text-dark-400 text-lg">No resources found</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {resources.map(resource => renderResource(resource))}
          </div>
        )}

        {/* Create Resource Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-900 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-light-300 dark:border-dark-700">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-light-900 dark:text-white">Add New Resource</h2>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="p-2 hover:bg-light-200 dark:hover:bg-dark-800 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6 text-light-600 dark:text-dark-400" />
                  </button>
                </div>

                <form onSubmit={handleCreateResource} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Resource title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Description *</label>
                    <textarea
                      name="description"
                      required
                      rows={4}
                      className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Describe the resource"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Type *</label>
                      <select
                        name="resourceType"
                        required
                        className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        {resourceTypes.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Category *</label>
                      <select
                        name="category"
                        required
                        className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        {resourceCategories.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Resource URL *</label>
                    <input
                      type="url"
                      name="resourceUrl"
                      required
                      className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="https://example.com/resource"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Link Title</label>
                    <input
                      type="text"
                      name="resourceLinkTitle"
                      className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Optional: Custom link text"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-900 dark:text-white mb-2">Tags</label>
                    <input
                      type="text"
                      name="tags"
                      className="w-full px-4 py-3 bg-light-100 dark:bg-dark-800 text-light-900 dark:text-white border border-light-300 dark:border-dark-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Separate tags with commas (e.g., python, algorithms, tutorial)"
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button
                      type="submit"
                      className="flex-1 btn-primary"
                    >
                      Create Resource
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="px-6 btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-dark-900 rounded-xl shadow-2xl max-w-md w-full p-6 border border-light-300 dark:border-dark-700">
              <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
                <AlertTriangle className="w-8 h-8" />
                <h2 className="text-xl font-bold">Delete Resource</h2>
              </div>
              
              <p className="text-light-700 dark:text-dark-300 mb-6">
                Are you sure you want to delete this resource? This will also delete all associated comments and replies. This action cannot be undone.
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => handleDeleteResource(deleteConfirm)}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium"
                >
                  Delete
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
