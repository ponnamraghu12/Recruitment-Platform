// // Backend - src/utils/helpers.js
// const crypto = require('crypto');
// const jwt = require('jsonwebtoken');

// const helpers = {
//   // Generate random string
//   generateRandomString: (length = 32) => {
//     return crypto.randomBytes(length).toString('hex');
//   },

//   // Generate JWT token
//   generateToken: (payload, expiresIn = '7d') => {
//     return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
//   },

//   // Verify JWT token
//   verifyToken: (token) => {
//     try {
//       return jwt.verify(token, process.env.JWT_SECRET);
//     } catch (error) {
//       return null;
//     }
//   },

//   // Format date
//   formatDate: (date) => {
//     return new Date(date).toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'long',
//       day: 'numeric'
//     });
//   },

//   // Validate email format
//   isValidEmail: (email) => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     return emailRegex.test(email);
//   },

//   // Validate password strength
//   isStrongPassword: (password) => {
//     // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
//     const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
//     return passwordRegex.test(password);
//   },

//   // Sanitize input
//   sanitizeInput: (input) => {
//     if (typeof input !== 'string') return input;
//     return input.trim().replace(/[<>]/g, '');
//   },

//   // Calculate profile completeness
//   calculateProfileCompleteness: (profile) => {
//     const requiredFields = [
//       'full_name',
//       'phone', 
//       'location',
//       'skills',
//       'experience_years',
//       'education',
//       'summary'
//     ];

//     const completedFields = requiredFields.filter(field => {
//       const value = profile[field];
//       if (Array.isArray(value)) return value.length > 0;
//       return value && value.toString().trim().length > 0;
//     });

//     return Math.round((completedFields.length / requiredFields.length) * 100);
//   },

//   // Generate file name
//   generateFileName: (originalName, prefix = '', suffix = '') => {
//     const timestamp = Date.now();
//     const random = Math.random().toString(36).substring(2, 15);
//     const extension = originalName.split('.').pop();
//     return `${prefix}${timestamp}_${random}${suffix}.${extension}`;
//   },

//   // Format file size
//   formatFileSize: (bytes) => {
//     if (bytes === 0) return '0 Bytes';
//     const k = 1024;
//     const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
//   },

//   // Paginate results
//   paginate: (totalItems, currentPage, itemsPerPage) => {
//     const totalPages = Math.ceil(totalItems / itemsPerPage);
//     const offset = (currentPage - 1) * itemsPerPage;
    
//     return {
//       totalItems,
//       currentPage,
//       totalPages,
//       itemsPerPage,
//       offset,
//       hasNext: currentPage < totalPages,
//       hasPrev: currentPage > 1
//     };
//   },

//   // Extract skills from text
//   extractSkills: (text, skillsDatabase = []) => {
//     if (!text || !skillsDatabase.length) return [];
    
//     const textLower = text.toLowerCase();
//     const foundSkills = skillsDatabase.filter(skill => 
//       textLower.includes(skill.toLowerCase())
//     );
    
//     return [...new Set(foundSkills)]; // Remove duplicates
//   },

//   // Generate slug from text
//   generateSlug: (text) => {
//     return text
//       .toLowerCase()
//       .replace(/[^\w ]+/g, '')
//       .replace(/ +/g, '-');
//   },

//   // Deep clone object
//   deepClone: (obj) => {
//     return JSON.parse(JSON.stringify(obj));
//   },

//   // Merge objects
//   mergeObjects: (...objects) => {
//     return Object.assign({}, ...objects);
//   },

//   // Convert to camelCase
//   toCamelCase: (str) => {
//     return str.replace(/([-_][a-z])/g, (group) =>
//       group.toUpperCase().replace('-', '').replace('_', '')
//     );
//   },

//   // Convert object keys to camelCase
//   keysToCamelCase: (obj) => {
//     if (Array.isArray(obj)) {
//       return obj.map(item => helpers.keysToCamelCase(item));
//     } else if (obj !== null && obj.constructor === Object) {
//       return Object.keys(obj).reduce((result, key) => {
//         result[helpers.toCamelCase(key)] = helpers.keysToCamelCase(obj[key]);
//         return result;
//       }, {});
//     }
//     return obj;
//   },

//   // Generate search query
//   generateSearchQuery: (searchTerm, fields) => {
//     if (!searchTerm || !fields.length) return { query: '', params: [] };
    
//     const conditions = fields.map(field => `${field} LIKE ?`).join(' OR ');
//     const params = fields.map(() => `%${searchTerm}%`);
    
//     return {
//       query: `(${conditions})`,
//       params
//     };
//   },

//   // Rate limit helper
//   createRateLimiter: (windowMs, maxRequests) => {
//     const requests = new Map();
    
//     return (identifier) => {
//       const now = Date.now();
//       const windowStart = now - windowMs;
      
//       // Clean old requests
//       for (const [key, value] of requests.entries()) {
//         if (value.timestamp < windowStart) {
//           requests.delete(key);
//         }
//       }
      
//       const userRequests = requests.get(identifier) || { count: 0, timestamp: now };
      
//       if (userRequests.count >= maxRequests && userRequests.timestamp > windowStart) {
//         return false; // Rate limit exceeded
//       }
      
//       if (userRequests.timestamp < windowStart) {
//         userRequests.count = 1;
//         userRequests.timestamp = now;
//       } else {
//         userRequests.count++;
//       }
      
//       requests.set(identifier, userRequests);
//       return true; // Request allowed
//     };
//   }
// };

// module.exports = helpers;

// Backend - src/utils/helpers.js

const crypto = require('crypto');
const path = require('path');
const fs = require('fs').promises;
const { REGEX_PATTERNS, HTTP_STATUS, MESSAGES } = require('./constants');

/**
 * API Response helper functions
 */
const sendResponse = (res, statusCode, success, message, data = null, meta = null) => {
  const response = {
    success,
    message,
    timestamp: new Date().toISOString()
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta !== null) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

const sendSuccess = (res, message = MESSAGES.SUCCESS.DATA_RETRIEVED, data = null, meta = null) => {
  return sendResponse(res, HTTP_STATUS.OK, true, message, data, meta);
};

const sendCreated = (res, message = MESSAGES.SUCCESS.USER_CREATED, data = null) => {
  return sendResponse(res, HTTP_STATUS.CREATED, true, message, data);
};

const sendError = (res, statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR, message = MESSAGES.ERROR.SERVER_ERROR, error = null) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString()
  };

  // Include error details only in development
  if (process.env.NODE_ENV === 'development' && error) {
    response.error = error.message || error;
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
};

const sendValidationError = (res, errors) => {
  return sendResponse(res, HTTP_STATUS.BAD_REQUEST, false, MESSAGES.ERROR.VALIDATION_ERROR, null, { errors });
};

/**
 * Validation helper functions
 */
const validateEmail = (email) => {
  return REGEX_PATTERNS.EMAIL.test(email);
};

const validatePhone = (phone) => {
  return REGEX_PATTERNS.PHONE.test(phone);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validateName = (name) => {
  return name && name.trim().length >= 2 && name.trim().length <= 50;
};

const validateUrl = (url) => {
  return REGEX_PATTERNS.URL.test(url);
};

const validateRequired = (fields, data) => {
  const errors = [];
  
  fields.forEach(field => {
    if (!data[field] || (typeof data[field] === 'string' && !data[field].trim())) {
      errors.push(`${field} is required`);
    }
  });
  
  return errors;
};

/**
 * Data sanitization functions
 */
const sanitizeString = (str) => {
  if (!str || typeof str !== 'string') return str;
  return str.trim().replace(/[<>]/g, '');
};

const sanitizeObject = (obj, allowedFields = []) => {
  const sanitized = {};
  
  allowedFields.forEach(field => {
    if (obj.hasOwnProperty(field)) {
      if (typeof obj[field] === 'string') {
        sanitized[field] = sanitizeString(obj[field]);
      } else {
        sanitized[field] = obj[field];
      }
    }
  });
  
  return sanitized;
};

const removeEmptyFields = (obj) => {
  const cleaned = {};
  
  Object.keys(obj).forEach(key => {
    if (obj[key] !== null && obj[key] !== undefined && obj[key] !== '') {
      if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
        const nested = removeEmptyFields(obj[key]);
        if (Object.keys(nested).length > 0) {
          cleaned[key] = nested;
        }
      } else {
        cleaned[key] = obj[key];
      }
    }
  });
  
  return cleaned;
};

/**
 * String manipulation functions
 */
const capitalize = (str) => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const capitalizeWords = (str) => {
  if (!str) return str;
  return str.split(' ').map(word => capitalize(word)).join(' ');
};

const slugify = (str) => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const generateRandomString = (length = 10) => {
  return crypto.randomBytes(length).toString('hex').slice(0, length);
};

const generateUniqueFileName = (originalName) => {
  const ext = path.extname(originalName);
  const name = path.basename(originalName, ext);
  const timestamp = Date.now();
  const random = generateRandomString(6);
  return `${slugify(name)}-${timestamp}-${random}${ext}`;
};

/**
 * Array manipulation functions
 */
const removeDuplicates = (arr, key = null) => {
  if (!Array.isArray(arr)) return arr;
  
  if (key) {
    const seen = new Set();
    return arr.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }
  
  return [...new Set(arr)];
};

const chunkArray = (array, size) => {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};

const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Date and time functions
 */
const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (!date) return null;
  
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  
  switch (format) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    default:
      return d.toISOString().split('T')[0];
  }
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const isDateInRange = (date, startDate, endDate) => {
  const d = new Date(date);
  const start = new Date(startDate);
  const end = new Date(endDate);
  return d >= start && d <= end;
};

const getTimeDifference = (date1, date2, unit = 'days') => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  
  switch (unit) {
    case 'seconds':
      return Math.floor(diffTime / 1000);
    case 'minutes':
      return Math.floor(diffTime / (1000 * 60));
    case 'hours':
      return Math.floor(diffTime / (1000 * 60 * 60));
    case 'days':
      return Math.floor(diffTime / (1000 * 60 * 60 * 24));
    case 'months':
      return Math.floor(diffTime / (1000 * 60 * 60 * 24 * 30));
    case 'years':
      return Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365));
    default:
      return diffTime;
  }
};

/**
 * Pagination helper functions
 */
const getPaginationParams = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const offset = (page - 1) * limit;
  
  return { page, limit, offset };
};

const getPaginationMeta = (totalItems, page, limit) => {
  const totalPages = Math.ceil(totalItems / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;
  
  return {
    currentPage: page,
    totalPages,
    totalItems,
    itemsPerPage: limit,
    hasNextPage,
    hasPrevPage,
    nextPage: hasNextPage ? page + 1 : null,
    prevPage: hasPrevPage ? page - 1 : null
  };
};

/**
 * Search and filter helper functions
 */
const buildSearchQuery = (searchTerm, searchFields) => {
  if (!searchTerm || !searchFields || !Array.isArray(searchFields)) {
    return {};
  }
  
  const searchConditions = searchFields.map(field => ({
    [field]: {
      $iLike: `%${searchTerm}%`
    }
  }));
  
  return {
    $or: searchConditions
  };
};

const buildFilterQuery = (filters) => {
  const query = {};
  
  Object.keys(filters).forEach(key => {
    const value = filters[key];
    
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value) && value.length > 0) {
        query[key] = { $in: value };
      } else if (typeof value === 'object' && value.min !== undefined && value.max !== undefined) {
        query[key] = { $between: [value.min, value.max] };
      } else {
        query[key] = value;
      }
    }
  });
  
  return query;
};

/**
 * File handling functions
 */
const ensureDirectoryExists = async (dirPath) => {
  try {
    await fs.access(dirPath);
  } catch {
    await fs.mkdir(dirPath, { recursive: true });
  }
};

const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase();
};

const isValidFileType = (filename, allowedTypes) => {
  const ext = getFileExtension(filename);
  return allowedTypes.includes(ext);
};

const getFileSizeInMB = (sizeInBytes) => {
  return (sizeInBytes / (1024 * 1024)).toFixed(2);
};

const deleteFileIfExists = async (filePath) => {
  try {
    await fs.access(filePath);
    await fs.unlink(filePath);
    return true;
  } catch {
    return false;
  }
};

/**
 * Password and security functions
 */
const generateSecureToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

const hashData = (data, algorithm = 'sha256') => {
  return crypto.createHash(algorithm).update(data).digest('hex');
};

const compareHash = (data, hash, algorithm = 'sha256') => {
  const dataHash = hashData(data, algorithm);
  return dataHash === hash;
};

/**
 * Object transformation functions
 */
const transformKeys = (obj, transformer) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  const transformed = {};
  
  Object.keys(obj).forEach(key => {
    const newKey = transformer(key);
    const value = obj[key];
    
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      transformed[newKey] = transformKeys(value, transformer);
    } else if (Array.isArray(value)) {
      transformed[newKey] = value.map(item => 
        (item && typeof item === 'object') ? transformKeys(item, transformer) : item
      );
    } else {
      transformed[newKey] = value;
    }
  });
  
  return transformed;
};

const camelToSnake = (str) => {
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
};

const snakeToCamel = (str) => {
  return str.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase());
};

/**
 * Data processing functions
 */
const calculatePercentage = (value, total) => {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
};

const calculateAverage = (numbers) => {
  if (!Array.isArray(numbers) || numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  return sum / numbers.length;
};

const roundToDecimal = (number, decimals = 2) => {
  return Math.round(number * Math.pow(10, decimals)) / Math.pow(10, decimals);
};

/**
 * Skills and experience processing
 */
const extractSkills = (text) => {
  if (!text) return [];
  
  // Common technical skills patterns
  const skillPatterns = [
    /\b(?:JavaScript|TypeScript|Python|Java|C\+\+|C#|PHP|Ruby|Go|Rust|Swift|Kotlin)\b/gi,
    /\b(?:React|Angular|Vue|Node\.js|Express|Django|Flask|Spring|Laravel)\b/gi,
    /\b(?:HTML|CSS|SCSS|SASS|Bootstrap|Tailwind)\b/gi,
    /\b(?:SQL|MySQL|PostgreSQL|MongoDB|Redis|Elasticsearch)\b/gi,
    /\b(?:AWS|Azure|GCP|Docker|Kubernetes|Jenkins)\b/gi,
    /\b(?:Git|GitHub|GitLab|Bitbucket)\b/gi
  ];
  
  const skills = new Set();
  
  skillPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => skills.add(match));
    }
  });
  
  return Array.from(skills);
};

const calculateExperienceYears = (experiences) => {
  if (!Array.isArray(experiences)) return 0;
  
  let totalMonths = 0;
  
  experiences.forEach(exp => {
    if (exp.startDate) {
      const startDate = new Date(exp.startDate);
      const endDate = exp.endDate ? new Date(exp.endDate) : new Date();
      
      const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 
        + (endDate.getMonth() - startDate.getMonth());
      
      if (months > 0) {
        totalMonths += months;
      }
    }
  });
  
  return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal place
};

/**
 * Resume scoring functions
 */
const calculateATSScore = (resumeData) => {
  let score = 0;
  const factors = [];
  
  // Contact information (20 points)
  if (resumeData.email && validateEmail(resumeData.email)) {
    score += 10;
    factors.push('Valid email address');
  }
  if (resumeData.phone && validatePhone(resumeData.phone)) {
    score += 10;
    factors.push('Valid phone number');
  }
  
  // Skills section (25 points)
  if (resumeData.skills && resumeData.skills.length > 0) {
    score += Math.min(25, resumeData.skills.length * 2);
    factors.push(`${resumeData.skills.length} skills listed`);
  }
  
  // Experience section (30 points)
  if (resumeData.experience && resumeData.experience.length > 0) {
    score += Math.min(30, resumeData.experience.length * 10);
    factors.push(`${resumeData.experience.length} work experiences`);
  }
  
  // Education section (15 points)
  if (resumeData.education && resumeData.education.length > 0) {
    score += Math.min(15, resumeData.education.length * 7);
    factors.push(`${resumeData.education.length} education entries`);
  }
  
  // Keywords and action verbs (10 points)
  const text = JSON.stringify(resumeData).toLowerCase();
  const actionWords = ['developed', 'implemented', 'managed', 'created', 'improved', 'achieved'];
  const foundActionWords = actionWords.filter(word => text.includes(word));
  score += Math.min(10, foundActionWords.length * 2);
  
  if (foundActionWords.length > 0) {
    factors.push(`${foundActionWords.length} action words found`);
  }
  
  return {
    score: Math.min(100, score),
    factors,
    recommendations: generateATSRecommendations(resumeData, score)
  };
};

const generateATSRecommendations = (resumeData, currentScore) => {
  const recommendations = [];
  
  if (currentScore < 70) {
    if (!resumeData.skills || resumeData.skills.length < 5) {
      recommendations.push('Add more relevant technical skills to improve keyword matching');
    }
    
    if (!resumeData.experience || resumeData.experience.length < 2) {
      recommendations.push('Include more work experience details with specific achievements');
    }
    
    if (!resumeData.certifications || resumeData.certifications.length === 0) {
      recommendations.push('Add relevant certifications to stand out');
    }
  }
  
  return recommendations;
};

/**
 * Error handling functions
 */
const handleAsyncError = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

const createAppError = (message, statusCode = 500, isOperational = true) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = isOperational;
  return error;
};

/**
 * Logging helper functions
 */
const logWithTimestamp = (level, message, data = null) => {
  const timestamp = new Date().toISOString();
  const logData = { timestamp, level, message };
  
  if (data) {
    logData.data = data;
  }
  
  console.log(JSON.stringify(logData));
};

const logInfo = (message, data = null) => logWithTimestamp('info', message, data);
const logError = (message, data = null) => logWithTimestamp('error', message, data);
const logWarning = (message, data = null) => logWithTimestamp('warning', message, data);

module.exports = {
  // Response helpers
  sendResponse,
  sendSuccess,
  sendCreated,
  sendError,
  sendValidationError,
  
  // Validation helpers
  validateEmail,
  validatePhone,
  validatePassword,
  validateName,
  validateUrl,
  validateRequired,
  
  // Data sanitization
  sanitizeString,
  sanitizeObject,
  removeEmptyFields,
  
  // String manipulation
  capitalize,
  capitalizeWords,
  slugify,
  generateRandomString,
  generateUniqueFileName,
  
  // Array manipulation
  removeDuplicates,
  chunkArray,
  shuffleArray,
  
  // Date and time
  formatDate,
  addDays,
  isDateInRange,
  getTimeDifference,
  
  // Pagination
  getPaginationParams,
  getPaginationMeta,
  
  // Search and filter
  buildSearchQuery,
  buildFilterQuery,
  
  // File handling
  ensureDirectoryExists,
  getFileExtension,
  isValidFileType,
  getFileSizeInMB,
  deleteFileIfExists,
  
  // Security
  generateSecureToken,
  hashData,
  compareHash,
  
  // Object transformation
  transformKeys,
  camelToSnake,
  snakeToCamel,
  
  // Data processing
  calculatePercentage,
  calculateAverage,
  roundToDecimal,
  
  // Skills and experience
  extractSkills,
  calculateExperienceYears,
  
  // Resume scoring
  calculateATSScore,
  generateATSRecommendations,
  
  // Error handling
  handleAsyncError,
  createAppError,
  
  // Logging
  logInfo,
  logError,
  logWarning,
  logWithTimestamp
};