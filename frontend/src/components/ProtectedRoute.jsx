import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setShowAuthModal(true);
    }
  }, [loading, isAuthenticated]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          <p className="mt-4 text-light-600 dark:text-dark-300">Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth modal if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        <AuthModal 
          isOpen={showAuthModal} 
          onClose={() => setShowAuthModal(false)}
          redirectTo={location.pathname}
          adminOnly={requireAdmin}
        />
        <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-4">
              {requireAdmin ? 'Admin Authentication Required' : 'Authentication Required'}
            </h2>
            <p className="text-light-600 dark:text-dark-300 mb-6">
              {requireAdmin 
                ? 'You need to be logged in as an admin to access this page.'
                : 'You need to be logged in to access this page.'
              }
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-primary"
            >
              {requireAdmin ? 'Admin Login' : 'Login or Register'}
            </button>
          </div>
        </div>
      </>
    );
  }

  // Check admin requirement
  if (requireAdmin && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-light-600 dark:text-dark-300 mb-6">
            You don't have permission to access this page.
          </p>
          <Navigate to="/" replace />
        </div>
      </div>
    );
  }

  // If admin is trying to access non-admin routes, redirect to admin version
  if (isAdmin && !requireAdmin && !location.pathname.startsWith('/admin')) {
    const adminPath = `/admin${location.pathname}`;
    return <Navigate to={adminPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
