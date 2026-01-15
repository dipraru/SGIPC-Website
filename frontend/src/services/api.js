import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Use the default axios instance that AuthContext configures
// This ensures all API calls include the auth token
const api = axios;

// Blog API
export const blogAPI = {
  // Get all blogs with filters
  getAllBlogs: async (filter = 'new', search = '', author = '') => {
    try {
      const params = {};
      if (filter) params.filter = filter;
      if (search) params.search = search;
      if (author) params.author = author;
      
      const response = await api.get(`${API_BASE_URL}/blogs`, { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching blogs:', error);
      throw error;
    }
  },

  // Get single blog
  getBlogById: async (id) => {
    try {
      const response = await api.get(`${API_BASE_URL}/blogs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching blog:', error);
      throw error;
    }
  },

  // Create new blog
  createBlog: async (blogData) => {
    try {
      // Don't send author - backend gets it from authentication
      const { author, ...dataToSend } = blogData;
      const response = await api.post(`${API_BASE_URL}/blogs`, dataToSend);
      return response.data;
    } catch (error) {
      console.error('Error creating blog:', error);
      throw error;
    }
  },

  // Update blog
  updateBlog: async (id, blogData) => {
    try {
      const response = await api.put(`${API_BASE_URL}/blogs/${id}`, blogData);
      return response.data;
    } catch (error) {
      console.error('Error updating blog:', error);
      throw error;
    }
  },

  // Like/Dislike blog
  reactToBlog: async (id, userId, action) => {
    try {
      // Don't send userId - backend gets it from authentication
      const response = await api.post(`${API_BASE_URL}/blogs/${id}/reaction`, { action });
      return response.data;
    } catch (error) {
      console.error('Error reacting to blog:', error);
      throw error;
    }
  },

  // Get comments for a blog
  getComments: async (blogId) => {
    try {
      const response = await api.get(`${API_BASE_URL}/blogs/${blogId}/comments`);
      return response.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Create comment
  createComment: async (blogId, commentData) => {
    try {
      const response = await api.post(`${API_BASE_URL}/blogs/${blogId}/comments`, commentData);
      return response.data;
    } catch (error) {
      console.error('Error creating comment:', error);
      throw error;
    }
  },

  // Update comment
  updateComment: async (commentId, content) => {
    try {
      const response = await api.put(`${API_BASE_URL}/blogs/comments/${commentId}`, { content });
      return response.data;
    } catch (error) {
      console.error('Error updating comment:', error);
      throw error;
    }
  },
};

// Achievements API
export const achievementsAPI = {
  getAll: async () => {
    const response = await api.get(`${API_BASE_URL}/achievements`);
    return response.data;
  },
  create: async (payload) => {
    const response = await api.post(`${API_BASE_URL}/achievements`, payload);
    return response.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`${API_BASE_URL}/achievements/${id}`, payload);
    return response.data;
  },
  remove: async (id) => {
    const response = await api.delete(`${API_BASE_URL}/achievements/${id}`);
    return response.data;
  },
  reorder: async (orderedIds) => {
    const response = await api.post(`${API_BASE_URL}/achievements/reorder`, { orderedIds });
    return response.data;
  }
};

// Alumni API
export const alumniAPI = {
  getAll: async () => {
    const response = await api.get(`${API_BASE_URL}/alumni`);
    return response.data;
  },
  create: async (payload) => {
    const response = await api.post(`${API_BASE_URL}/alumni`, payload);
    return response.data;
  },
  update: async (id, payload) => {
    const response = await api.put(`${API_BASE_URL}/alumni/${id}`, payload);
    return response.data;
  },
  remove: async (id) => {
    const response = await api.delete(`${API_BASE_URL}/alumni/${id}`);
    return response.data;
  },
  reorder: async (orderedIds) => {
    const response = await api.post(`${API_BASE_URL}/alumni/reorder`, { orderedIds });
    return response.data;
  }
};

export default api;
