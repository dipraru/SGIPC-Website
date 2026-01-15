import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Code2, 
  Home, 
  BookOpen, 
  Trophy, 
  Users, 
  FileText, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X,
  ChevronDown,
  Settings,
  Crown,
  Megaphone
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  
  // Refs for click outside detection
  const profileDropdownRef = useRef(null);
  const notificationDropdownRef = useRef(null);

  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch notifications if user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  // Handle click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (notificationDropdownRef.current && !notificationDropdownRef.current.contains(event.target)) {
        setNotificationDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 10 }
      });
      if (response.data.success) {
        setNotifications(response.data.data);
        setUnreadCount(response.data.unreadCount);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/notifications/mark-all-read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    // Close dropdown
    setNotificationDropdownOpen(false);

    // Mark as read
    if (!notification.isRead) {
      await markNotificationAsRead(notification._id);
    }

    // If it's a notice notification, fetch and show the notice
    if (notification.type === 'notice' && notification.relatedEntity?.entityId) {
      try {
        const token = localStorage.getItem('token');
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

  const navLinks = isAdmin 
    ? [
        { name: 'Home', path: '/admin/home-content', icon: Home },
        { name: 'Blogs', path: '/admin/blogs', icon: BookOpen },
        { name: 'Resources', path: '/admin/resources', icon: FileText },
        { name: 'Contests', path: '/admin/contests', icon: Trophy },
        { name: 'Problems', path: '/admin/problems', icon: Code2 },
        { name: 'Notices', path: '/admin/notices', icon: Megaphone },
      ]
    : [
        { name: 'Home', path: '/', icon: Home },
        { name: 'Blogs', path: '/blogs', icon: BookOpen },
        { name: 'Resources', path: '/resources', icon: FileText },
        { name: 'Contests', path: '/contests', icon: Trophy },
        { name: 'Problems', path: '/problems', icon: Code2 },
        { name: 'Teams', path: '/teams', icon: Users },
      ];

  const hiddenNavItems = new Set(['Teams', 'Problems']);
  const visibleNavLinks = navLinks.filter(link => !hiddenNavItems.has(link.name));

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 dark:bg-dark-900/95 backdrop-blur-lg border-b border-light-300 dark:border-dark-800 shadow-xl' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary-600 blur-lg opacity-50 group-hover:opacity-75 transition-opacity rounded-lg"></div>
              <Code2 className="h-8 w-8 text-primary-500 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold gradient-text">SGIPC</span>
              <span className="text-xs text-light-600 dark:text-dark-400 font-mono">Programming Club</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {visibleNavLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isActive(link.path)
                      ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30'
                      : 'text-light-700 dark:text-dark-300 hover:text-white hover:bg-light-200 dark:hover:bg-dark-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Section */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            {isAuthenticated && (
              <div className="relative" ref={notificationDropdownRef}>
                <button
                  onClick={() => {
                    setNotificationDropdownOpen(!notificationDropdownOpen);
                    setProfileDropdownOpen(false);
                  }}
                  className="relative p-2 text-light-700 dark:text-dark-300 hover:text-light-950 dark:hover:text-white hover:bg-light-200 dark:hover:bg-dark-800 rounded-lg transition-all duration-300"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 rounded-full text-xs flex items-center justify-center text-white font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Dropdown */}
                {notificationDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-dark-900 rounded-xl shadow-2xl border border-light-300 dark:border-dark-700 animate-slide-down z-50">
                    <div className="p-4 border-b border-light-300 dark:border-dark-800 flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-bold text-light-900 dark:text-white">Notifications</h3>
                        <p className="text-sm text-light-600 dark:text-dark-400">{unreadCount} unread</p>
                      </div>
                      {unreadCount > 0 && (
                        <button 
                          onClick={markAllAsRead}
                          className="text-xs text-primary-500 hover:text-primary-400 font-medium"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-light-600 dark:text-dark-400">
                          <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No notifications</p>
                        </div>
                      ) : (
                        notifications.map((notification) => {
                          const timeAgo = new Date(notification.createdAt).toLocaleString();
                          return (
                            <div
                              key={notification._id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`p-4 border-b border-light-200 dark:border-dark-800 hover:bg-light-100 dark:hover:bg-dark-800 cursor-pointer transition-colors ${
                                !notification.isRead ? 'bg-primary-50 dark:bg-primary-900/20' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="text-sm font-semibold text-light-900 dark:text-white">{notification.title}</h4>
                                  <p className="text-sm text-light-700 dark:text-dark-400 mt-1">{notification.message}</p>
                                  <p className="text-xs text-light-500 dark:text-dark-500 mt-1">{timeAgo}</p>
                                </div>
                                {!notification.isRead && (
                                  <div className="h-2 w-2 bg-primary-500 rounded-full mt-1"></div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                    <div className="p-3 border-t border-light-300 dark:border-dark-800 text-center bg-light-50 dark:bg-dark-800/50">
                      <Link 
                        to={isAdmin ? "/admin/notifications" : "/notifications"}
                        className="text-sm text-primary-600 dark:text-primary-500 hover:text-primary-700 dark:hover:text-primary-400 font-medium"
                        onClick={() => setNotificationDropdownOpen(false)}
                      >
                        View All Notifications
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile */}
            {isAuthenticated && user ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotificationDropdownOpen(false);
                  }}
                  className="flex items-center space-x-2 p-2 hover:bg-light-200 dark:hover:bg-dark-800 rounded-lg transition-all duration-300"
                >
                  <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden xl:block text-left">
                    <p className="text-sm font-medium text-light-950 dark:text-white">{user.name}</p>
                    <p className="text-xs text-light-600 dark:text-dark-400">{user.role}</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-dark-400" />
                </button>

                {/* Profile Dropdown */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-dark-900 rounded-xl shadow-2xl border border-light-300 dark:border-dark-700 animate-slide-down z-50">
                    <div className="p-4 border-b border-light-300 dark:border-dark-800">
                      <div className="flex items-center space-x-3">
                        <div className="h-12 w-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-light-900 dark:text-white">{user.name}</p>
                          <p className="text-sm text-light-600 dark:text-dark-400">{user.studentId}</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-2">
                      <Link
                        to={isAdmin ? "/admin/profile" : "/profile"}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-light-700 dark:text-dark-300 hover:bg-light-100 dark:hover:bg-dark-800 hover:text-light-900 dark:hover:text-white rounded-lg transition-all"
                      >
                        <User className="h-4 w-4" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center space-x-3 px-4 py-2 text-light-700 dark:text-dark-300 hover:bg-light-100 dark:hover:bg-dark-800 hover:text-light-900 dark:hover:text-white rounded-lg transition-all"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center space-x-3 px-4 py-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 rounded-lg transition-all"
                        >
                          <Crown className="h-4 w-4" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                    </div>
                    <div className="p-2 border-t border-light-300 dark:border-dark-800">
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-700 dark:hover:text-red-300 rounded-lg transition-all w-full"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="btn-secondary"
                >
                  Login / Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-light-700 dark:text-dark-300 hover:text-light-950 dark:hover:text-white hover:bg-light-200 dark:hover:bg-dark-800 rounded-lg transition-all"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden glass-effect border-t border-light-300 dark:border-dark-800 animate-slide-down">
          <div className="px-4 py-4 space-y-4">
            {/* Top bar: theme + notifications */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <span className="text-sm text-light-700 dark:text-dark-300">Theme</span>
              </div>

              {isAuthenticated && (
                <Link
                  to={isAdmin ? "/admin/notifications" : "/notifications"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-light-100 dark:bg-dark-800 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-light-900 dark:text-dark-50 transition-all"
                >
                  <Bell className="h-5 w-5" />
                  <span className="text-sm font-medium">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 h-5 min-w-[20px] px-1 flex items-center justify-center text-xs font-bold bg-red-500 text-white rounded-full">{unreadCount}</span>
                  )}
                </Link>
              )}
            </div>

            {/* User summary card for quick context (esp. admin) */}
            {isAuthenticated && user && (
              <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-light-100 dark:bg-dark-800 border border-light-300 dark:border-dark-700">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 text-white font-bold flex items-center justify-center">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <div className="leading-tight">
                    <div className="text-sm font-semibold text-light-900 dark:text-dark-50">{user.name}</div>
                    <div className="text-xs text-light-600 dark:text-dark-400">{user.role || (isAdmin ? 'Admin' : 'Member')}</div>
                  </div>
                </div>
                {isAdmin && (
                  <span className="px-2 py-1 text-[11px] font-semibold rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300 border border-primary-100 dark:border-primary-800">Admin</span>
                )}
              </div>
            )}

            {visibleNavLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                    isActive(link.path)
                      ? 'bg-primary-600 text-white'
                      : 'text-light-700 dark:text-dark-300 hover:bg-light-200 dark:hover:bg-dark-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{link.name}</span>
                </Link>
              );
            })}

            {/* Authenticated quick actions */}
            {isAuthenticated && (
              <div className="pt-4 border-t border-light-300 dark:border-dark-800 space-y-2">
                <div className="text-xs uppercase tracking-wide text-light-500 dark:text-dark-400 px-1">Account & Admin</div>

                <Link
                  to={isAdmin ? "/admin" : "/profile"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-light-200 dark:hover:bg-dark-800 text-light-800 dark:text-dark-100 transition-all"
                >
                  <Crown className="h-5 w-5" />
                  <span>{isAdmin ? 'Admin Dashboard' : 'My Profile'}</span>
                </Link>

                <Link
                  to={isAdmin ? "/admin/profile" : "/profile"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-light-200 dark:hover:bg-dark-800 text-light-800 dark:text-dark-100 transition-all"
                >
                  <User className="h-5 w-5" />
                  <span>My Profile</span>
                </Link>

                <Link
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-light-200 dark:hover:bg-dark-800 text-light-800 dark:text-dark-100 transition-all"
                >
                  <Settings className="h-5 w-5" />
                  <span>Settings</span>
                </Link>

                <button
                  onClick={async () => {
                    await logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
            
            {!isAuthenticated && (
              <div className="pt-4 border-t border-dark-800 space-y-2">
                <button 
                  onClick={() => {
                    setShowAuthModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="btn-primary w-full text-center block"
                >
                  Login / Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)}
      />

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
    </nav>
  );
};

export default Navbar;
