import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Megaphone, X, AlertTriangle } from 'lucide-react';
import { getRelativeTime, getFormattedDateTime } from '../utils/timeUtils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Notices = () => {
  const { token } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showModal, setShowModal] = useState(false);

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

  const openNoticeModal = (notice) => {
    setSelectedNotice(notice);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedNotice(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'border-red-500 bg-red-50 dark:bg-red-900/20';
      case 'high': return 'border-orange-500 bg-orange-50 dark:bg-orange-900/20';
      case 'medium': return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20';
      default: return 'border-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Official Notices</h1>
          <p className="text-light-600 dark:text-dark-300">
            Important announcements from SGIPC Programming Club
          </p>
        </div>

        {/* Notices List */}
        {loading ? (
          <div className="card p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            <p className="mt-2 text-light-600 dark:text-dark-400">Loading notices...</p>
          </div>
        ) : notices.length === 0 ? (
          <div className="card p-12 text-center">
            <Megaphone className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
            <p className="text-light-600 dark:text-dark-400">No notices available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((notice) => (
              <div
                key={notice._id}
                onClick={() => openNoticeModal(notice)}
                className={`card border-l-4 ${getPriorityColor(notice.priority)} cursor-pointer hover:shadow-lg transition-shadow`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {notice.priority === 'urgent' && (
                          <AlertTriangle className="h-5 w-5 text-red-500 animate-pulse" />
                        )}
                        <h3 className="text-xl font-semibold text-light-900 dark:text-dark-50">
                          {notice.title}
                        </h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getPriorityBadge(notice.priority)}`}>
                          {notice.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-light-700 dark:text-dark-300 line-clamp-2">
                        {notice.content}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-light-600 dark:text-dark-400">
                    <div className="flex items-center space-x-4">
                      <span 
                        className="cursor-help"
                        title={getFormattedDateTime(notice.createdAt)}
                      >
                        {getRelativeTime(notice.createdAt)}
                      </span>
                      {notice.expiresAt && (
                        <>
                          <span>•</span>
                          <span 
                            className="text-red-500 cursor-help"
                            title={`Expires: ${getFormattedDateTime(notice.expiresAt)}`}
                          >
                            Expires {getRelativeTime(notice.expiresAt)}
                          </span>
                        </>
                      )}
                    </div>
                    <button className="text-primary-600 hover:text-primary-700 font-medium">
                      Read More →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notice Detail Modal */}
      {showModal && selectedNotice && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm" 
            onClick={closeModal}
          ></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-3xl w-full p-6 max-h-[80vh] overflow-y-auto">
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>

              <div className="mb-6">
                <div className="flex items-center space-x-3 mb-3">
                  {selectedNotice.priority === 'urgent' && (
                    <AlertTriangle className="h-6 w-6 text-red-500 animate-pulse" />
                  )}
                  <Megaphone className="h-6 w-6 text-primary-500" />
                  <span className={`px-3 py-1 rounded text-sm font-medium text-white ${getPriorityBadge(selectedNotice.priority)}`}>
                    {selectedNotice.priority.toUpperCase()}
                  </span>
                </div>
                <h2 className="text-3xl font-bold text-light-900 dark:text-dark-50 mb-4">
                  {selectedNotice.title}
                </h2>
                <div className="flex items-center space-x-4 text-sm text-light-600 dark:text-dark-400">
                  <span>Posted by {selectedNotice.author?.name || 'Admin'}</span>
                  <span>•</span>
                  <span 
                    className="cursor-help"
                    title={getFormattedDateTime(selectedNotice.createdAt)}
                  >
                    {getRelativeTime(selectedNotice.createdAt)}
                  </span>
                  {selectedNotice.expiresAt && (
                    <>
                      <span>•</span>
                      <span 
                        className="text-red-500 cursor-help"
                        title={`Expires: ${getFormattedDateTime(selectedNotice.expiresAt)}`}
                      >
                        Expires {getRelativeTime(selectedNotice.expiresAt)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="prose prose-lg dark:prose-invert max-w-none">
                <p className="text-light-800 dark:text-dark-200 whitespace-pre-wrap leading-relaxed">
                  {selectedNotice.content}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-light-200 dark:border-dark-700">
                <button
                  onClick={closeModal}
                  className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notices;
