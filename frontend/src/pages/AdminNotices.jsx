import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Megaphone, Plus, Edit2, Trash2, X, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminNotices = () => {
  const { token } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('medium');
  const [expiresAt, setExpiresAt] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [targetBatch, setTargetBatch] = useState('');
  const [targetDepartment, setTargetDepartment] = useState('');

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/notices`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setNotices(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${API_URL}/notices`,
        {
          title,
          content,
          priority,
          expiresAt: expiresAt || null,
          targetAudience,
          targetBatch: targetAudience === 'batch' ? targetBatch : null,
          targetDepartment: targetAudience === 'department' ? targetDepartment : null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        alert(response.data.message);
        setShowCreateModal(false);
        resetForm();
        fetchNotices();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to create notice');
    }
  };

  const handleUpdateNotice = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${API_URL}/notices/${selectedNotice._id}`,
        {
          title,
          content,
          priority,
          expiresAt: expiresAt || null,
          targetAudience,
          targetBatch: targetAudience === 'batch' ? targetBatch : null,
          targetDepartment: targetAudience === 'department' ? targetDepartment : null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        alert('Notice updated successfully');
        setShowEditModal(false);
        resetForm();
        fetchNotices();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update notice');
    }
  };

  const handleDeleteNotice = async (id) => {
    if (!confirm('Are you sure you want to delete this notice? This will also delete all related notifications.')) return;
    
    try {
      const response = await axios.delete(`${API_URL}/notices/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        alert('Notice deleted successfully');
        fetchNotices();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete notice');
    }
  };

  const openEditModal = (notice) => {
    setSelectedNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setPriority(notice.priority);
    setExpiresAt(notice.expiresAt ? new Date(notice.expiresAt).toISOString().split('T')[0] : '');
    setTargetAudience(notice.targetAudience || 'all');
    setTargetBatch(notice.targetBatch || '');
    setTargetDepartment(notice.targetDepartment || '');
    setShowEditModal(true);
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setPriority('medium');
    setExpiresAt('');
    setTargetAudience('all');
    setTargetBatch('');
    setTargetDepartment('');
    setSelectedNotice(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Manage Notices</h1>
            <p className="text-light-600 dark:text-dark-300">
              Create and manage notices for all members
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Create Notice</span>
          </button>
        </div>

        {/* Notices List */}
        <div className="card">
          {loading ? (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
              <p className="mt-2 text-light-600 dark:text-dark-400">Loading notices...</p>
            </div>
          ) : notices.length === 0 ? (
            <div className="p-12 text-center">
              <Megaphone className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
              <p className="text-light-600 dark:text-dark-400">No notices yet</p>
            </div>
          ) : (
            <div className="divide-y divide-light-200 dark:divide-dark-700">
              {notices.map((notice) => (
                <div key={notice._id} className="p-6 hover:bg-light-100 dark:hover:bg-dark-800 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-light-900 dark:text-dark-50">
                          {notice.title}
                        </h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getPriorityColor(notice.priority)}`}>
                          {notice.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-light-700 dark:text-dark-300 mb-3 whitespace-pre-wrap">
                        {notice.content}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-light-600 dark:text-dark-400">
                        <span>By: {notice.author?.name || 'Unknown'}</span>
                        <span>•</span>
                        <span>{new Date(notice.createdAt).toLocaleDateString()}</span>
                        {notice.expiresAt && (
                          <>
                            <span>•</span>
                            <span className="text-red-500">
                              Expires: {new Date(notice.expiresAt).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => openEditModal(notice)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteNotice(notice._id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Notice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => {
            setShowCreateModal(false);
            resetForm();
          }}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="absolute top-4 right-4 text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200"
              >
                <X className="h-6 w-6" />
              </button>

              <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-6">Create New Notice</h2>

              <form onSubmit={handleCreateNotice} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Content <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="6"
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Expires At (Optional)
                    </label>
                    <input
                      type="date"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Target Audience
                  </label>
                  <select
                    value={targetAudience}
                    onChange={(e) => {
                      setTargetAudience(e.target.value);
                      setTargetBatch('');
                      setTargetDepartment('');
                    }}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">All Members</option>
                    <option value="batch">Specific Batch</option>
                    <option value="department">Specific Department</option>
                    <option value="panel">Panel Members Only</option>
                  </select>
                </div>

                {targetAudience === 'batch' && (
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Select Batch <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={targetBatch}
                      onChange={(e) => setTargetBatch(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="">Choose batch...</option>
                      <option value="2018">2018</option>
                      <option value="2019">2019</option>
                      <option value="2020">2020</option>
                      <option value="2021">2021</option>
                      <option value="2022">2022</option>
                      <option value="2023">2023</option>
                      <option value="2024">2024</option>
                      <option value="2025">2025</option>
                    </select>
                  </div>
                )}

                {targetAudience === 'department' && (
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Select Department <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={targetDepartment}
                      onChange={(e) => setTargetDepartment(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="">Choose department...</option>
                      <option value="CSE">Computer Science and Engineering</option>
                      <option value="EEE">Electrical and Electronic Engineering</option>
                      <option value="CE">Civil Engineering</option>
                      <option value="ME">Mechanical Engineering</option>
                      <option value="IPE">Industrial and Production Engineering</option>
                      <option value="TE">Textile Engineering</option>
                      <option value="URP">Urban and Regional Planning</option>
                      <option value="Arch">Architecture</option>
                      <option value="BBA">Business Administration</option>
                      <option value="Chem">Chemistry</option>
                      <option value="Math">Mathematics</option>
                      <option value="Phy">Physics</option>
                    </select>
                  </div>
                )}

                {targetAudience === 'panel' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This notice will only be sent to panel members (excluding regular members and admins).
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      This notice will be sent as a notification to {
                        targetAudience === 'all' ? 'all approved members' :
                        targetAudience === 'batch' ? `members from batch ${targetBatch || '(select batch)'}` :
                        targetAudience === 'department' ? `members from ${targetDepartment || '(select department)'}` :
                        'panel members only'
                      }.
                    </p>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      resetForm();
                    }}
                    className="flex-1 px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg text-light-700 dark:text-dark-200 hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                  >
                    Create Notice
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Notice Modal */}
      {showEditModal && selectedNotice && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => {
            setShowEditModal(false);
            resetForm();
          }}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6">
              <button
                onClick={() => {
                  setShowEditModal(false);
                  resetForm();
                }}
                className="absolute top-4 right-4 text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200"
              >
                <X className="h-6 w-6" />
              </button>

              <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-6">Edit Notice</h2>

              <form onSubmit={handleUpdateNotice} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Content <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows="6"
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Priority
                    </label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Expires At (Optional)
                    </label>
                    <input
                      type="date"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Target Audience
                  </label>
                  <select
                    value={targetAudience}
                    onChange={(e) => {
                      setTargetAudience(e.target.value);
                      setTargetBatch('');
                      setTargetDepartment('');
                    }}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="all">All Members</option>
                    <option value="batch">Specific Batch</option>
                    <option value="department">Specific Department</option>
                    <option value="panel">Panel Members Only</option>
                  </select>
                </div>

                {targetAudience === 'batch' && (
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Select Batch <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={targetBatch}
                      onChange={(e) => setTargetBatch(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="">Choose batch...</option>
                      <option value="2018">2018</option>
                      <option value="2019">2019</option>
                      <option value="2020">2020</option>
                      <option value="2021">2021</option>
                      <option value="2022">2022</option>
                      <option value="2023">2023</option>
                      <option value="2024">2024</option>
                      <option value="2025">2025</option>
                    </select>
                  </div>
                )}

                {targetAudience === 'department' && (
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Select Department <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={targetDepartment}
                      onChange={(e) => setTargetDepartment(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      required
                    >
                      <option value="">Choose department...</option>
                      <option value="CSE">Computer Science and Engineering</option>
                      <option value="EEE">Electrical and Electronic Engineering</option>
                      <option value="CE">Civil Engineering</option>
                      <option value="ME">Mechanical Engineering</option>
                      <option value="IPE">Industrial and Production Engineering</option>
                      <option value="TE">Textile Engineering</option>
                      <option value="URP">Urban and Regional Planning</option>
                      <option value="Arch">Architecture</option>
                      <option value="BBA">Business Administration</option>
                      <option value="Chem">Chemistry</option>
                      <option value="Math">Mathematics</option>
                      <option value="Phy">Physics</option>
                    </select>
                  </div>
                )}

                {targetAudience === 'panel' && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        This notice will only be sent to panel members (excluding regular members and admins).
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      resetForm();
                    }}
                    className="flex-1 px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg text-light-700 dark:text-dark-200 hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                  >
                    Update Notice
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotices;
