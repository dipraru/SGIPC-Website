import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Blog API
export const blogAPI = {
  // Get all blogs with filters
  getAllBlogs: async (filter = 'new', search = '', author = '') => {
    try {
      const params = {};
      if (filter) params.filter = filter;
      if (search) params.search = search;
      if (author) params.author = author;
      
      const response = await api.get('/blogs', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  // Get single blog
  getBlogById: async (id) => {
    try {
      const response = await api.get(`/blogs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching blog:', error);
      throw error;
    }
  },

  // Create new blog
  createBlog: async (blogData) => {
    try {
      const response = await api.post('/blogs', blogData);
      return response.data;
    } catch (error) {
      console.error('Error creating blog:', error);
      throw error;
    }
  },

  // Update blog
  updateBlog: async (id, blogData) => {
    try {
      const response = await api.put(`/blogs/${id}`, blogData);
      return response.data;
    } catch (error) {
      console.error('Error updating blog:', error);
      throw error;
    }
  },

  // Like/Dislike blog
  reactToBlog: async (id, userId, action) => {
    try {
      const response = await api.post(`/blogs/${id}/reaction`, { userId, action });
      return response.data;
    } catch (error) {
      console.error('Error reacting to blog:', error);
      throw error;
    }
  },

  // Get comments for a blog
  getComments: async (blogId) => {
    try {
      const response = await api.get(`/blogs/${blogId}/comments`);
      return response.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Create comment
  createComment: async (blogId, commentData) => {
    try {
      const response = await api.post(`/blogs/${blogId}/comments`, commentData);
      return response.data;
    } catch (error) {
      console.error('Error creating comment:', error);
      throw error;
    }
  },

  // Update comment
  updateComment: async (commentId, content) => {
    try {
      const response = await api.put(`/blogs/comments/${commentId}`, { content });
      return response.data;
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  },
};

export default api;
