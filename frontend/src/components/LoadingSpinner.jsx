import React from 'react';

const LoadingSpinner = ({ fullScreen = false, size = 'default', message = '' }) => {
  const sizeClasses = {
    small: 'h-6 w-6',
    default: 'h-12 w-12',
    large: 'h-16 w-16'
  };

  const containerClasses = fullScreen
    ? 'fixed inset-0 bg-gradient-to-br from-light-50 via-light-100 to-light-200 dark:from-dark-950 dark:via-dark-900 dark:to-dark-950 flex items-center justify-center z-50'
    : 'flex items-center justify-center py-12';

  return (
    <div className={containerClasses}>
      <div className="flex flex-col items-center gap-6">
        {/* Animated Logo Loader */}
        <div className="relative">
          {/* Outer spinning ring */}
          <div className={`${sizeClasses[size]} rounded-full border-4 border-primary-200 dark:border-primary-900/30 animate-spin-slow`}>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-600 dark:border-t-primary-400 animate-spin"></div>
          </div>
          
          {/* Inner pulsing circle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-primary-600 via-primary-500 to-primary-400 dark:from-primary-500 dark:via-primary-400 dark:to-primary-300 animate-pulse-soft shadow-lg shadow-primary-500/50"></div>
          </div>
          
          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin-reverse">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-primary-600 dark:bg-primary-400"></div>
          </div>
          <div className="absolute inset-0 animate-spin-reverse" style={{ animationDelay: '0.3s' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-primary-500 dark:bg-primary-300"></div>
          </div>
        </div>

        {/* Loading text */}
        {message && (
          <div className="text-center">
            <p className="text-lg font-semibold bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-400 dark:to-primary-300 bg-clip-text text-transparent animate-pulse-soft">
              {message}
            </p>
          </div>
        )}

        {/* Animated dots */}
        {!message && (
          <div className="flex gap-2">
            <div className="h-2 w-2 rounded-full bg-primary-600 dark:bg-primary-400 animate-bounce" style={{ animationDelay: '0s' }}></div>
            <div className="h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-300 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="h-2 w-2 rounded-full bg-primary-400 dark:bg-primary-200 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;
