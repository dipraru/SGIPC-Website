import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  TrendingUp,
  Clock,
  Heart,
  MessageCircle,
  Eye,
  Plus,
  X,
  Image as ImageIcon,
  Send,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Edit,
  MoreVertical,
  Sparkles,
  Calendar,
  User,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const Blogs = () => {
  const [activeFilter, setActiveFilter] = useState('new');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [showComments, setShowComments] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);

  // Mock current user
  const currentUser = {
    id: 1,
    name: 'Dipra Datta',
    avatar: null
  };

  // Mock blogs data
  const [blogs, setBlogs] = useState([
    {
      id: 1,
      title: 'Dynamic Programming: From Basics to Advanced',
      content: 'Dynamic Programming is one of the most powerful techniques in competitive programming. In this comprehensive guide, I will walk you through the fundamentals and gradually move to advanced concepts...',
      author: { id: 1, name: 'Dipra Datta', avatar: null },
      images: ['https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800'],
      tags: ['Dynamic Programming', 'Algorithms', 'Tutorial'],
      likes: 156,
      dislikes: 3,
      comments: 45,
      views: 1240,
      createdAt: '2 hours ago',
      isLiked: false,
      isDisliked: false,
      isEdited: false
    },
    {
      id: 2,
      title: 'Graph Theory for Competitive Programming',
      content: 'Graphs are everywhere in competitive programming. Understanding graph algorithms is crucial for solving complex problems. Let me share some insights and techniques...',
      author: { id: 2, name: 'John Doe', avatar: null },
      images: [],
      tags: ['Graph Theory', 'Algorithms', 'CP'],
      likes: 234,
      dislikes: 5,
      comments: 67,
      views: 2150,
      createdAt: '5 hours ago',
      isLiked: true,
      isDisliked: false,
      isEdited: false
    },
    {
      id: 3,
      title: 'How I Reached Expert on Codeforces',
      content: 'My journey from a beginner to an expert on Codeforces was filled with challenges and learning. Here are the strategies that helped me improve consistently...',
      author: { id: 3, name: 'Jane Smith', avatar: null },
      images: ['https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800'],
      tags: ['Codeforces', 'Journey', 'Motivation'],
      likes: 567,
      dislikes: 8,
      comments: 123,
      views: 4560,
      createdAt: '1 day ago',
      isLiked: false,
      isDisliked: false,
      isEdited: true
    },
    {
      id: 4,
      title: 'Binary Search: Beyond the Basics',
      content: 'Binary search is not just about finding elements in sorted arrays. Learn about binary search on answer, ternary search, and other advanced applications...',
      author: { id: 4, name: 'Mike Johnson', avatar: null },
      images: [],
      tags: ['Binary Search', 'Tutorial', 'Advanced'],
      likes: 189,
      dislikes: 2,
      comments: 34,
      views: 987,
      createdAt: '3 days ago',
      isLiked: false,
      isDisliked: false,
      isEdited: false
    },
    {
      id: 5,
      title: 'Understanding Time Complexity Analysis',
      content: 'Time complexity is fundamental to algorithm design. This guide will help you understand Big O notation, analyze algorithms, and optimize your solutions...',
      author: { id: 5, name: 'Sarah Williams', avatar: null },
      images: ['https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800'],
      tags: ['Time Complexity', 'Basics', 'Tutorial'],
      likes: 423,
      dislikes: 6,
      comments: 89,
      views: 3210,
      createdAt: '5 days ago',
      isLiked: true,
      isDisliked: false,
      isEdited: false
    }
  ]);

  // Mock comments data
  const [comments, setComments] = useState({
    1: [
      {
        id: 1,
        author: { id: 2, name: 'John Doe' },
        content: 'Great explanation! This really helped me understand DP better.',
        likes: 12,
        dislikes: 0,
        replies: [
          {
            id: 2,
            author: { id: 1, name: 'Dipra Datta' },
            content: 'Thanks! Glad it helped you.',
            likes: 5,
            dislikes: 0,
            createdAt: '1 hour ago'
          }
        ],
        createdAt: '1 hour ago',
        isEdited: false
      },
      {
        id: 3,
        author: { id: 3, name: 'Jane Smith' },
        content: 'Could you add some practice problems for each concept?',
        likes: 8,
        dislikes: 1,
        replies: [],
        createdAt: '30 minutes ago',
        isEdited: false
      }
    ]
  });

  const filterOptions = [
    { id: 'new', label: 'New Posts', icon: Sparkles },
    { id: 'recent', label: 'Recent Activity', icon: Clock },
    { id: 'popular', label: 'Popular Posts', icon: TrendingUp },
    { id: 'my', label: 'My Posts', icon: User }
  ];

  const handleLike = (blogId) => {
    setBlogs(blogs.map(blog => {
      if (blog.id === blogId) {
        if (blog.isLiked) {
          return { ...blog, likes: blog.likes - 1, isLiked: false };
        } else if (blog.isDisliked) {
          return { ...blog, likes: blog.likes + 1, dislikes: blog.dislikes - 1, isLiked: true, isDisliked: false };
        } else {
          return { ...blog, likes: blog.likes + 1, isLiked: true };
        }
      }
      return blog;
    }));
  };

  const handleDislike = (blogId) => {
    setBlogs(blogs.map(blog => {
      if (blog.id === blogId) {
        if (blog.isDisliked) {
          return { ...blog, dislikes: blog.dislikes - 1, isDisliked: false };
        } else if (blog.isLiked) {
          return { ...blog, likes: blog.likes - 1, dislikes: blog.dislikes + 1, isLiked: false, isDisliked: true };
        } else {
          return { ...blog, dislikes: blog.dislikes + 1, isDisliked: true };
        }
      }
      return blog;
    }));
  };

  const filteredBlogs = blogs
    .filter(blog => {
      if (activeFilter === 'my') {
        return blog.author.id === currentUser.id;
      }
      return true;
    })
    .filter(blog => {
      if (searchQuery) {
        return blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
               blog.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
               blog.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      }
      return true;
    })
    .sort((a, b) => {
      if (activeFilter === 'popular') {
        return (b.likes - b.dislikes) - (a.likes - a.dislikes);
      }
      return 0; // Keep original order for 'new' and 'recent'
    });

  const CreateBlogModal = () => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [tags, setTags] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      // Handle blog creation
      setShowCreateModal(false);
    };

    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-dark-900 border border-dark-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up">
          <div className="sticky top-0 bg-dark-900 border-b border-dark-800 p-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <Plus className="h-6 w-6 mr-2 text-primary-500" />
              Create New Blog Post
            </h2>
            <button
              onClick={() => setShowCreateModal(false)}
              className="p-2 hover:bg-dark-800 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-dark-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter blog title..."
                className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Content
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your blog content..."
                rows={10}
                className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors resize-none"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Image URL (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="flex-1 px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
                />
                <button
                  type="button"
                  className="px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-dark-300 hover:text-white hover:border-primary-500 transition-colors"
                >
                  <ImageIcon className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs text-dark-500 mt-2">Add an image URL to display with your blog</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Tags
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., Dynamic Programming, Tutorial, Advanced"
                className="w-full px-4 py-3 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
              />
              <p className="text-xs text-dark-500 mt-2">Separate tags with commas</p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                <Send className="h-4 w-4 mr-2 inline-block" />
                Publish Blog
              </button>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary px-8"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const BlogCard = ({ blog }) => {
    const [showFullContent, setShowFullContent] = useState(false);
    const contentPreview = blog.content.substring(0, 200);

    return (
      <div className="card group">
        {/* Author Info */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
              {blog.author.name.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-white">{blog.author.name}</p>
              <div className="flex items-center space-x-2 text-xs text-dark-500">
                <Calendar className="h-3 w-3" />
                <span>{blog.createdAt}</span>
                {blog.isEdited && <span className="text-dark-600">(edited)</span>}
              </div>
            </div>
          </div>
          {blog.author.id === currentUser.id && (
            <button className="p-2 hover:bg-dark-800 rounded-lg transition-colors">
              <MoreVertical className="h-5 w-5 text-dark-400" />
            </button>
          )}
        </div>

        {/* Blog Title */}
        <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-primary-400 transition-colors cursor-pointer">
          {blog.title}
        </h2>

        {/* Blog Image */}
        {blog.images.length > 0 && (
          <div className="mb-4 rounded-lg overflow-hidden">
            <img
              src={blog.images[0]}
              alt={blog.title}
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}

        {/* Blog Content */}
        <div className="text-dark-300 mb-4">
          <p className={showFullContent ? '' : 'line-clamp-3'}>
            {showFullContent ? blog.content : contentPreview}
            {blog.content.length > 200 && !showFullContent && '...'}
          </p>
          {blog.content.length > 200 && (
            <button
              onClick={() => setShowFullContent(!showFullContent)}
              className="text-primary-500 hover:text-primary-400 text-sm font-medium mt-2 flex items-center"
            >
              {showFullContent ? (
                <>
                  Show Less <ChevronUp className="h-4 w-4 ml-1" />
                </>
              ) : (
                <>
                  Read More <ChevronDown className="h-4 w-4 ml-1" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {blog.tags.map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-primary-900/30 border border-primary-700/50 text-primary-400 text-xs font-medium rounded-full"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Engagement Stats */}
        <div className="flex items-center justify-between pt-4 border-t border-dark-800">
          <div className="flex items-center space-x-4">
            {/* Like/Dislike */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleLike(blog.id)}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all ${
                  blog.isLiked
                    ? 'bg-code-green/20 text-code-green'
                    : 'text-dark-400 hover:bg-dark-800 hover:text-code-green'
                }`}
              >
                <ThumbsUp className="h-4 w-4" />
                <span className="text-sm font-medium">{blog.likes}</span>
              </button>
              <button
                onClick={() => handleDislike(blog.id)}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-all ${
                  blog.isDisliked
                    ? 'bg-red-900/20 text-red-400'
                    : 'text-dark-400 hover:bg-dark-800 hover:text-red-400'
                }`}
              >
                <ThumbsDown className="h-4 w-4" />
                <span className="text-sm font-medium">{blog.dislikes}</span>
              </button>
            </div>

            {/* Comments */}
            <button
              onClick={() => setShowComments({ ...showComments, [blog.id]: !showComments[blog.id] })}
              className="flex items-center space-x-2 px-3 py-1.5 text-dark-400 hover:bg-dark-800 hover:text-primary-400 rounded-lg transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="text-sm font-medium">{blog.comments}</span>
            </button>

            {/* Views */}
            <div className="flex items-center space-x-2 px-3 py-1.5 text-dark-500">
              <Eye className="h-4 w-4" />
              <span className="text-sm font-medium">{blog.views}</span>
            </div>
          </div>

          {blog.author.id === currentUser.id && (
            <button className="flex items-center space-x-2 px-3 py-1.5 text-dark-400 hover:bg-dark-800 hover:text-primary-400 rounded-lg transition-all">
              <Edit className="h-4 w-4" />
              <span className="text-sm font-medium">Edit</span>
            </button>
          )}
        </div>

        {/* Comments Section */}
        {showComments[blog.id] && (
          <div className="mt-6 pt-6 border-t border-dark-800 space-y-4">
            {/* Comment Input */}
            <div className="flex gap-3">
              <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  className="w-full px-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors text-sm"
                />
              </div>
              <button className="btn-primary px-4 py-2">
                <Send className="h-4 w-4" />
              </button>
            </div>

            {/* Comments List */}
            {comments[blog.id] && comments[blog.id].map((comment) => (
              <div key={comment.id} className="space-y-3">
                <div className="flex gap-3">
                  <div className="h-8 w-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {comment.author.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="bg-dark-800 rounded-lg p-3">
                      <p className="font-semibold text-white text-sm mb-1">{comment.author.name}</p>
                      <p className="text-dark-300 text-sm">{comment.content}</p>
                    </div>
                    <div className="flex items-center space-x-4 mt-2 text-xs">
                      <button className="flex items-center space-x-1 text-dark-500 hover:text-code-green transition-colors">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{comment.likes}</span>
                      </button>
                      <button className="flex items-center space-x-1 text-dark-500 hover:text-red-400 transition-colors">
                        <ThumbsDown className="h-3 w-3" />
                        <span>{comment.dislikes}</span>
                      </button>
                      <button className="flex items-center space-x-1 text-dark-500 hover:text-primary-400 transition-colors">
                        <Reply className="h-3 w-3" />
                        <span>Reply</span>
                      </button>
                      <span className="text-dark-600">{comment.createdAt}</span>
                    </div>

                    {/* Replies */}
                    {comment.replies.length > 0 && (
                      <div className="ml-6 mt-3 space-y-3">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-3">
                            <div className="h-7 w-7 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                              {reply.author.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                              <div className="bg-dark-800/50 rounded-lg p-3">
                                <p className="font-semibold text-white text-sm mb-1">{reply.author.name}</p>
                                <p className="text-dark-300 text-sm">{reply.content}</p>
                              </div>
                              <div className="flex items-center space-x-4 mt-2 text-xs">
                                <button className="flex items-center space-x-1 text-dark-500 hover:text-code-green transition-colors">
                                  <ThumbsUp className="h-3 w-3" />
                                  <span>{reply.likes}</span>
                                </button>
                                <button className="flex items-center space-x-1 text-dark-500 hover:text-red-400 transition-colors">
                                  <ThumbsDown className="h-3 w-3" />
                                  <span>{reply.dislikes}</span>
                                </button>
                                <span className="text-dark-600">{reply.createdAt}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Header Section */}
      <section className="bg-gradient-to-br from-dark-900 via-dark-950 to-dark-900 border-b border-dark-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
                <span className="gradient-text">Blog</span> Community
              </h1>
              <p className="text-lg text-dark-400">
                Share knowledge, learn from others, and grow together
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center justify-center space-x-2"
            >
              <Plus className="h-5 w-5" />
              <span>Create Blog</span>
            </button>
          </div>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="sticky top-16 z-40 bg-dark-950/95 backdrop-blur-lg border-b border-dark-800 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-dark-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search blogs by title, content, or tags..."
                  className="w-full pl-10 pr-4 py-3 bg-dark-900 border border-dark-800 rounded-lg text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 transition-colors"
                />
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    onClick={() => setActiveFilter(option.id)}
                    className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-all font-medium ${
                      activeFilter === option.id
                        ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                        : 'bg-dark-900 text-dark-400 hover:text-white hover:bg-dark-800 border border-dark-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Filter Info */}
          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-dark-400">
              Showing <span className="text-white font-medium">{filteredBlogs.length}</span> blog{filteredBlogs.length !== 1 ? 's' : ''}
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-primary-500 hover:text-primary-400 flex items-center space-x-1"
              >
                <X className="h-4 w-4" />
                <span>Clear search</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Blog Posts */}
      <section className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredBlogs.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="h-20 w-20 text-dark-700 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-2">No blogs found</h3>
              <p className="text-dark-400 mb-6">
                {searchQuery
                  ? 'Try adjusting your search criteria'
                  : 'Be the first to create a blog post!'}
              </p>
              {!searchQuery && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4 mr-2 inline-block" />
                  Create Your First Blog
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6">
              {filteredBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Create Blog Modal */}
      {showCreateModal && <CreateBlogModal />}
    </div>
  );
};

export default Blogs;
