import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Bell, BellOff, Trash2, CheckCircle, X, Megaphone } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AllNotifications = () => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showNoticeModal, setShowNoticeModal] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 100 }
      });
      if (response.data.success) {
        setNotifications(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.patch(
        `${API_URL}/notifications/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.patch(
        `${API_URL}/notifications/mark-all-read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (id) => {
    if (!confirm('Are you sure you want to delete this notification?')) return;
    
    try {
      await axios.delete(`${API_URL}/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    // Mark as read
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }

    // If it's a notice notification, fetch and show the notice
    if (notification.type === 'notice' && notification.relatedEntity?.entityId) {
      try {
        const response = await axios.get(
          `${API_URL}/notices/${notification.relatedEntity.entityId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (response.data.success) {
          setSelectedNotice(response.data.data);
          setShowNoticeModal(true);
          // Lock body scroll and save current scroll position
          document.body.style.overflow = 'hidden';
          document.body.style.position = 'fixed';
          document.body.style.width = '100%';
          document.body.style.top = `-${window.scrollY}px`;
        }
      } catch (error) {
        console.error('Error fetching notice:', error);
        alert('Notice not found or has been deleted');
      }
    }
  };

  const closeNoticeModal = () => {
    setShowNoticeModal(false);
    setSelectedNotice(null);
    // Restore body scroll and position
    const scrollY = document.body.style.top;
    document.body.style.overflow = '';
    document.body.style.position = '';
    document.body.style.width = '';
    document.body.style.top = '';
    window.scrollTo(0, parseInt(scrollY || '0') * -1);
  };

  // Cleanup effect to ensure scroll is restored if component unmounts
  useEffect(() => {
    return () => {
      if (showNoticeModal) {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        document.body.style.top = '';
      }
    };
  }, [showNoticeModal]);

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.isRead;
    if (filter === 'read') return notif.isRead;
    return true;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Bell className="h-8 w-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-light-900 dark:text-dark-50">
                All Notifications
              </h1>
            </div>
            {notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Mark All as Read</span>
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex space-x-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-light-100 dark:bg-dark-700 text-light-700 dark:text-dark-200 hover:bg-light-200 dark:hover:bg-dark-600'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'unread'
                  ? 'bg-primary-600 text-white'
                  : 'bg-light-100 dark:bg-dark-700 text-light-700 dark:text-dark-200 hover:bg-light-200 dark:hover:bg-dark-600'
              }`}
            >
              Unread ({notifications.filter(n => !n.isRead).length})
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'read'
                  ? 'bg-primary-600 text-white'
                  : 'bg-light-100 dark:bg-dark-700 text-light-700 dark:text-dark-200 hover:bg-light-200 dark:hover:bg-dark-600'
              }`}
            >
              Read ({notifications.filter(n => n.isRead).length})
            </button>
          </div>
        </div>

        {/* Empty State */}
        {filteredNotifications.length === 0 && (
          <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-lg p-12 text-center">
            <BellOff className="h-16 w-16 text-light-400 dark:text-dark-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-light-900 dark:text-dark-50 mb-2">
              No Notifications
            </h2>
            <p className="text-light-600 dark:text-dark-300">
              {filter === 'all' 
                ? "You don't have any notifications yet."
                : filter === 'unread'
                ? "You don't have any unread notifications."
                : "You don't have any read notifications."}
            </p>
          </div>
        )}

        {/* Notifications List */}
        {filteredNotifications.length > 0 && (
          <div className="space-y-3">
            {filteredNotifications.map((notification) => (
              <div
                key={notification._id}
                className={`bg-white dark:bg-dark-800 rounded-xl shadow-md p-5 transition-all hover:shadow-lg cursor-pointer ${
                  !notification.isRead ? 'border-l-4 border-primary-600' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div 
                    className="flex-1"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-lg font-semibold text-light-900 dark:text-dark-50">
                        {notification.title}
                      </h3>
                      {!notification.isRead && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-light-700 dark:text-dark-200 mb-2">
                      {notification.message}
                    </p>
                    <p className="text-sm text-light-500 dark:text-dark-400">
                      {formatDate(notification.createdAt)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4">
                    {!notification.isRead && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification._id);
                        }}
                        className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        title="Mark as read"
                      >
                        <CheckCircle className="h-5 w-5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification._id);
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notice Modal - Portal Style */}
      {showNoticeModal && selectedNotice && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{ 
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            margin: 0,
            padding: '1rem'
          }}
        >
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={closeNoticeModal}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          ></div>
          
          {/* Modal Content Container */}
          <div 
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-dark-800 rounded-2xl shadow-2xl animate-scale-in"
            style={{ zIndex: 1 }}
          >
            <div className="sticky top-0 right-0 flex justify-end p-4 bg-white dark:bg-dark-800 z-10">
              <button
                onClick={closeNoticeModal}
                className="text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="px-6 pb-6 -mt-12 pt-12">
              <div className="flex items-center space-x-3 mb-4">
                <Megaphone className={`h-6 w-6 ${
                  selectedNotice.priority === 'urgent' ? 'text-red-600 animate-pulse' : 
                  selectedNotice.priority === 'high' ? 'text-orange-600' : 
                  selectedNotice.priority === 'medium' ? 'text-yellow-600' : 
                  'text-blue-600'
                }`} />
                <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50">
                  {selectedNotice.title}
                </h2>
                <span className={`text-xs px-3 py-1 rounded-full ${
                  selectedNotice.priority === 'urgent' 
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' 
                    : selectedNotice.priority === 'high' 
                    ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' 
                    : selectedNotice.priority === 'medium' 
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' 
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                }`}>
                  {selectedNotice.priority}
                </span>
              </div>

              <div className="prose dark:prose-invert max-w-none mb-6">
                <p className="text-light-700 dark:text-dark-300 whitespace-pre-wrap">
                  {selectedNotice.content}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-light-300 dark:border-dark-700">
                <div className="text-sm text-light-600 dark:text-dark-400">
                  <p>Posted by: <span className="font-medium">{selectedNotice.postedBy?.name || 'Admin'}</span></p>
                  <p>Date: {new Date(selectedNotice.createdAt).toLocaleDateString()}</p>
                </div>
                {selectedNotice.expiresAt && (
                  <div className="text-sm text-orange-600 dark:text-orange-400">
                    Expires: {new Date(selectedNotice.expiresAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllNotifications;
