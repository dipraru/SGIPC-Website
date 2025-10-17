import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const resourceAPI = {
  // Resource CRUD operations
  getAllResources: async (params = {}) => {
    const response = await axios.get(`${API_URL}/resources`, { params });
    return response.data;
  },

  getResourceById: async (id) => {
    const response = await axios.get(`${API_URL}/resources/${id}`);
    return response.data;
  },

  createResource: async (resourceData) => {
    const response = await axios.post(`${API_URL}/resources`, resourceData);
    return response.data;
  },

  updateResource: async (id, resourceData) => {
    const response = await axios.put(`${API_URL}/resources/${id}`, resourceData);
    return response.data;
  },

  deleteResource: async (id) => {
    const response = await axios.delete(`${API_URL}/resources/${id}`);
    return response.data;
  },

  // Resource engagement
  likeResource: async (id, userId) => {
    // Don't send userId - backend gets it from authentication
    const response = await axios.post(`${API_URL}/resources/${id}/like`);
    return response.data;
  },

  dislikeResource: async (id, userId) => {
    // Don't send userId - backend gets it from authentication
    const response = await axios.post(`${API_URL}/resources/${id}/dislike`);
    return response.data;
  },

  incrementDownloadCount: async (id) => {
    const response = await axios.post(`${API_URL}/resources/${id}/download`);
    return response.data;
  },

  // Comment operations
  getComments: async (resourceId) => {
    const response = await axios.get(`${API_URL}/resources/${resourceId}/comments`);
    return response.data;
  },

  createComment: async (resourceId, commentData) => {
    const response = await axios.post(`${API_URL}/resources/${resourceId}/comments`, commentData);
    return response.data;
  },

  updateComment: async (resourceId, commentId, content) => {
    const response = await axios.put(`${API_URL}/resources/${resourceId}/comments/${commentId}`, { content });
    return response.data;
  },

  deleteComment: async (resourceId, commentId) => {
    const response = await axios.delete(`${API_URL}/resources/${resourceId}/comments/${commentId}`);
    return response.data;
  },

  // Comment engagement
  likeComment: async (resourceId, commentId, userId) => {
    const response = await axios.post(`${API_URL}/resources/${resourceId}/comments/${commentId}/like`, { userId });
    return response.data;
  },

  dislikeComment: async (resourceId, commentId, userId) => {
    const response = await axios.post(`${API_URL}/resources/${resourceId}/comments/${commentId}/dislike`, { userId });
    return response.data;
  }
};

export default resourceAPI;
