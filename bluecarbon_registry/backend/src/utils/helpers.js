const crypto = require('crypto');

// Generate unique project ID
const generateProjectId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString('hex');
  return `BC-${timestamp}-${random}`.toUpperCase();
};

// Generate unique credit ID
const generateCreditId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(6).toString('hex');
  return `CC-${timestamp}-${random}`.toUpperCase();
};

// Generate unique verification ID
const generateVerificationId = () => {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString('hex');
  return `VER-${timestamp}-${random}`.toUpperCase();
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

// Validate coordinates
const isValidCoordinates = (lat, lon) => {
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Generate random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Sanitize filename
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-z0-9.-]/gi, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
};

// Calculate carbon sequestration based on methodology
const calculateCarbonSequestration = (methodology, area, ecosystemType, data) => {
  // This is a simplified calculation - in reality, this would be much more complex
  // and would depend on the specific methodology and ecosystem type
  
  const carbonFactors = {
    mangroves: 0.5, // tCO2e per hectare per year
    seagrass: 0.3,
    wetlands: 0.4,
    salt_marshes: 0.35,
    kelp_forests: 0.25,
    coastal_wetlands: 0.4
  };

  const factor = carbonFactors[ecosystemType] || 0.3;
  return area * factor;
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate URL format
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// Deep clone object
const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

// Merge objects deeply
const deepMerge = (target, source) => {
  const result = { ...target };
  
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  
  return result;
};

// Pagination helper
const getPagination = (page, limit) => {
  const offset = (page - 1) * limit;
  return { offset, limit: parseInt(limit) };
};

// Sort helper
const getSort = (sortBy, sortOrder = 'asc') => {
  const order = sortOrder.toLowerCase() === 'desc' ? 'desc' : 'asc';
  return { sortBy, order };
};

// Filter helper for date ranges
const getDateRange = (startDate, endDate) => {
  const filters = {};
  
  if (startDate) {
    filters.start = new Date(startDate);
  }
  
  if (endDate) {
    filters.end = new Date(endDate);
  }
  
  return filters;
};

// Generate hash for data integrity
const generateHash = (data) => {
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
};

// Verify hash
const verifyHash = (data, hash) => {
  return generateHash(data) === hash;
};

// Format currency
const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
};

// Format number with commas
const formatNumber = (number) => {
  return new Intl.NumberFormat('en-US').format(number);
};

// Truncate text
const truncateText = (text, maxLength = 100) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Generate slug from text
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');
};

module.exports = {
  generateProjectId,
  generateCreditId,
  generateVerificationId,
  calculateDistance,
  isValidCoordinates,
  formatFileSize,
  generateRandomString,
  sanitizeFilename,
  calculateCarbonSequestration,
  isValidEmail,
  isValidUrl,
  deepClone,
  deepMerge,
  getPagination,
  getSort,
  getDateRange,
  generateHash,
  verifyHash,
  formatCurrency,
  formatNumber,
  truncateText,
  generateSlug
};
