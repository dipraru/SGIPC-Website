/**
 * Convert a date to relative time format (e.g., "2 hours ago", "just now")
 * @param {Date|string} date - The date to convert
 * @returns {string} - Relative time string
 */
export const getRelativeTime = (date) => {
  const now = new Date();
  // Ensure the date is properly parsed as UTC
  const past = new Date(date);
  
  // Calculate difference in milliseconds, then convert to seconds
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 10) {
    return 'just now';
  }

  if (diffInSeconds < 60) {
    return `${diffInSeconds} seconds ago`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return diffInMinutes === 1 ? '1 minute ago' : `${diffInMinutes} minutes ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return diffInHours === 1 ? '1 hour ago' : `${diffInHours} hours ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return diffInDays === 1 ? '1 day ago' : `${diffInDays} days ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return diffInMonths === 1 ? '1 month ago' : `${diffInMonths} months ago`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return diffInYears === 1 ? '1 year ago' : `${diffInYears} years ago`;
};

/**
 * Format a date to a readable string with date and time
 * @param {Date|string} date - The date to format
 * @returns {string} - Formatted date string
 */
export const getFormattedDateTime = (date) => {
  const d = new Date(date);
  
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  
  return d.toLocaleString('en-US', options);
};

/**
 * Component wrapper for displaying relative time with tooltip
 * @param {Date|string} date - The date to display
 * @returns {object} - Object with relativeTime and fullDateTime
 */
export const getTimeDisplay = (date) => {
  return {
    relativeTime: getRelativeTime(date),
    fullDateTime: getFormattedDateTime(date)
  };
};
