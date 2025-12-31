import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthModal = ({ isOpen, onClose, redirectTo = '/', adminOnly = false }) => {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { login, register } = useAuth();

  // Prevent background scroll when the modal is open
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    const originalOverflow = document.body.style.overflow;
    const originalPosition = document.body.style.position;
    const originalWidth = document.body.style.width;
    const originalTop = document.body.style.top;

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.top = `-${scrollY}px`;

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.position = originalPosition;
      document.body.style.width = originalWidth;
      document.body.style.top = originalTop;
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  // Login form state
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  // Register form state
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    batch: '',
    department: '',
    phone: ''
  });

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!loginData.email || !loginData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    const result = await login(loginData.email, loginData.password, adminOnly);

    if (result.success) {
      onClose();
      navigate(redirectTo);
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validation
    if (!registerData.name || !registerData.email || !registerData.password || 
        !registerData.studentId || !registerData.batch || !registerData.department) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (registerData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    const result = await register({
      name: registerData.name,
      email: registerData.email,
      password: registerData.password,
      studentId: registerData.studentId,
      batch: registerData.batch,
      department: registerData.department,
      phone: registerData.phone
    });

    if (result.success) {
      setSuccess(result.message);
      // Clear form
      setRegisterData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        studentId: '',
        batch: '',
        department: '',
        phone: ''
      });
      // Switch to login tab after 3 seconds
      setTimeout(() => {
        setActiveTab('login');
        setSuccess('');
      }, 3000);
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop with blur */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-md w-full p-8 animate-scale-in">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Logo/Title */}
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold gradient-text mb-2">
              {adminOnly ? 'Admin Login' : 'Welcome to SGIPC'}
            </h2>
            <p className="text-light-600 dark:text-dark-300">
              {adminOnly 
                ? 'Sign in with your admin credentials'
                : activeTab === 'login' 
                  ? 'Sign in to your account' 
                  : 'Create a new account'
              }
            </p>
          </div>

          {/* Tabs - Hide register tab for admin-only pages */}
          {!adminOnly && (
            <div className="flex mb-6 bg-light-100 dark:bg-dark-700 rounded-lg p-1">
              <button
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                  setSuccess('');
                }}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                  activeTab === 'login'
                    ? 'bg-white dark:bg-dark-800 text-primary-600 shadow-sm'
                    : 'text-light-600 dark:text-dark-300 hover:text-primary-500'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => {
                  setActiveTab('register');
                  setError('');
                  setSuccess('');
                }}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-all ${
                  activeTab === 'register'
                    ? 'bg-white dark:bg-dark-800 text-primary-600 shadow-sm'
                    : 'text-light-600 dark:text-dark-300 hover:text-primary-500'
                }`}
              >
                Register
              </button>
            </div>
          )}

          {/* Error/Success Messages */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400">{success}</p>
            </div>
          )}

          {/* Login Form */}
          {(activeTab === 'login' || adminOnly) && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="your.email@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Register Form - Only show if not admin-only */}
          {activeTab === 'register' && !adminOnly && (
            <form onSubmit={handleRegister} className="space-y-4 max-h-96 overflow-y-auto pr-2">
              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={registerData.name}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="your.email@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Student ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="studentId"
                  value={registerData.studentId}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="e.g., CSE202401"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Batch <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="batch"
                    value={registerData.batch}
                    onChange={handleRegisterChange}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={registerData.phone}
                    onChange={handleRegisterChange}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="01700000000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Department <span className="text-red-500">*</span>
                </label>
                <select
                  name="department"
                  value={registerData.department}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Computer Science & Engineering">Computer Science & Engineering</option>
                  <option value="Electrical & Electronic Engineering">Electrical & Electronic Engineering</option>
                  <option value="Electronics & Telecommunication Engineering">Electronics & Telecommunication Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Civil Engineering">Civil Engineering</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Urban & Regional Planning">Urban & Regional Planning</option>
                  <option value="Building Engineering & Construction Management">Building Engineering & Construction Management</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Humanities">Humanities</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange}
                  className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

              <p className="text-xs text-light-500 dark:text-dark-400 text-center">
                Your account will be pending approval by an admin
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
