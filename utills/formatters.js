/**
 * Format file size from bytes to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  if (!bytes) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Format date string to localized string
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date (e.g., "January 15, 2024 at 10:30 AM")
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';
  
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

/**
 * Format duration in seconds to mm:ss format
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted duration (e.g., "1:30" for 90 seconds)
 */
export const formatDuration = (seconds) => {
  if (!seconds && seconds !== 0) return '0:00';
  if (seconds < 0) return '0:00';
  
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Format duration for display with labels
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted duration with labels (e.g., "1 minute 30 seconds")
 */
export const formatDurationLong = (seconds) => {
  if (!seconds && seconds !== 0) return '0 seconds';
  if (seconds < 0) return '0 seconds';
  
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  
  if (mins === 0) {
    return `${secs} second${secs !== 1 ? 's' : ''}`;
  }
  if (secs === 0) {
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  }
  return `${mins} minute${mins !== 1 ? 's' : ''} ${secs} second${secs !== 1 ? 's' : ''}`;
};

/**
 * Get confidence level color classes
 * @param {string} confidence - Confidence level ('high', 'medium', 'low')
 * @returns {string} CSS classes for confidence display
 */
export const getConfidenceColor = (confidence) => {
  switch (confidence?.toLowerCase()) {
    case 'high':
      return 'text-green-700 bg-green-100 border-green-200';
    case 'medium':
      return 'text-yellow-700 bg-yellow-100 border-yellow-200';
    case 'low':
      return 'text-red-700 bg-red-100 border-red-200';
    default:
      return 'text-gray-700 bg-gray-100 border-gray-200';
  }
};

/**
 * Get confidence level icon
 * @param {string} confidence - Confidence level ('high', 'medium', 'low')
 * @returns {string} Emoji icon for confidence level
 */
export const getConfidenceIcon = (confidence) => {
  switch (confidence?.toLowerCase()) {
    case 'high':
      return '✅';
    case 'medium':
      return '⚠️';
    case 'low':
      return '❌';
    default:
      return '📊';
  }
};

/**
 * Get confidence level text description
 * @param {string} confidence - Confidence level
 * @returns {string} Human readable confidence description
 */
export const getConfidenceText = (confidence) => {
  switch (confidence?.toLowerCase()) {
    case 'high':
      return 'High confidence - Transcription is accurate';
    case 'medium':
      return 'Medium confidence - Review recommended';
    case 'low':
      return 'Low confidence - Please verify transcription';
    default:
      return 'Confidence level unknown';
  }
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length before truncation
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * Capitalize first letter of each word
 * @param {string} text - Text to capitalize
 * @returns {string} Capitalized text
 */
export const capitalizeWords = (text) => {
  if (!text) return '';
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Extract word count from text
 * @param {string} text - Text to count words from
 * @returns {number} Number of words
 */
export const getWordCount = (text) => {
  if (!text) return 0;
  return text.trim().split(/\s+/).length;
};

/**
 * Format timestamp for display
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Formatted timestamp
 */
export const formatTimestamp = (timestamp) => {
  if (!timestamp) return 'Just now';
  
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return formatDate(timestamp);
};

/**
 * Get file extension from filename
 * @param {string} filename - Name of the file
 * @returns {string} File extension in uppercase
 */
export const getFileExtension = (filename) => {
  if (!filename) return '';
  const ext = filename.split('.').pop();
  return ext ? ext.toUpperCase() : '';
};

/**
 * Check if file is audio type
 * @param {string} filename - Name of the file
 * @returns {boolean} True if audio file
 */
export const isAudioFile = (filename) => {
  if (!filename) return false;
  const audioExtensions = ['mp3', 'wav', 'm4a', 'mp4', 'webm', 'ogg'];
  const ext = filename.split('.').pop()?.toLowerCase();
  return audioExtensions.includes(ext);
};