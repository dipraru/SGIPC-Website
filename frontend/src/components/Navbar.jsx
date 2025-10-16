import React, { useState, useEffect } from 'react';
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
  Crown
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const location = useLocation();

  // Mock notifications (will be replaced with real data)
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'notice', title: 'New Contest Announcement', message: 'SGIPC Weekly Contest #45 starts tomorrow', time: '2 hours ago', read: false },
    { id: 2, type: 'team_request', title: 'Team Request', message: 'John Doe wants to join your team', time: '5 hours ago', read: false },
    { id: 3, type: 'blog_like', title: 'New Like', message: 'Someone liked your blog post', time: '1 day ago', read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Blogs', path: '/blogs', icon: BookOpen },
    { name: 'Resources', path: '/resources', icon: FileText },
    { name: 'Contests', path: '/contests', icon: Trophy },
    { name: 'Problems', path: '/problems', icon: Code2 },
    { name: 'Teams', path: '/teams', icon: Users },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
  };

  const markNotificationAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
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
            {navLinks.map((link) => {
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
            <div className="relative">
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
                <div className="absolute right-0 mt-2 w-80 glass-effect rounded-xl shadow-2xl border border-dark-700 animate-slide-down">
                  <div className="p-4 border-b border-dark-800">
                    <h3 className="text-lg font-bold text-white">Notifications</h3>
                    <p className="text-sm text-dark-400">{unreadCount} unread</p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-dark-400">
                        <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No notifications</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          onClick={() => markNotificationAsRead(notification.id)}
                          className={`p-4 border-b border-dark-800 hover:bg-dark-800 cursor-pointer transition-colors ${
                            !notification.read ? 'bg-primary-900/10' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="text-sm font-semibold text-white">{notification.title}</h4>
                              <p className="text-sm text-dark-400 mt-1">{notification.message}</p>
                              <p className="text-xs text-dark-500 mt-1">{notification.time}</p>
                            </div>
                            {!notification.read && (
                              <div className="h-2 w-2 bg-primary-500 rounded-full mt-1"></div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-dark-800 text-center">
                    <button className="text-sm text-primary-500 hover:text-primary-400 font-medium">
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            {isAuthenticated && user ? (
              <div className="relative">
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
                  <div className="absolute right-0 mt-2 w-64 glass-effect rounded-xl shadow-2xl border border-dark-700 animate-slide-down">
                    <div className="p-4 border-b border-dark-800">
                      <div className="flex items-center space-x-3">
                        <div className="h-12 w-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{user.name}</p>
                          <p className="text-sm text-dark-400">{user.studentId}</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-2">
                      <Link
                        to="/profile"
                        className="flex items-center space-x-3 px-4 py-2 text-dark-300 hover:bg-dark-800 hover:text-white rounded-lg transition-all"
                      >
                        <User className="h-4 w-4" />
                        <span>My Profile</span>
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center space-x-3 px-4 py-2 text-dark-300 hover:bg-dark-800 hover:text-white rounded-lg transition-all"
                      >
                        <Settings className="h-4 w-4" />
                        <span>Settings</span>
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          className="flex items-center space-x-3 px-4 py-2 text-primary-400 hover:bg-dark-800 hover:text-primary-300 rounded-lg transition-all"
                        >
                          <Crown className="h-4 w-4" />
                          <span>Admin Panel</span>
                        </Link>
                      )}
                    </div>
                    <div className="p-2 border-t border-dark-800">
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-2 text-red-400 hover:bg-red-900/20 hover:text-red-300 rounded-lg transition-all w-full"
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
          <div className="px-4 py-4 space-y-2">
            {navLinks.map((link) => {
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
    </nav>
  );
};

export default Navbar;
