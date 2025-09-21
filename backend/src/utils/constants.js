 // Backend - src/utils/constants.js

// User roles
const USER_ROLES = {
    JOBSEEKER: 'jobseeker',
    RECRUITER: 'recruiter',
    ADMIN: 'admin'
  };
  
  // User status
  const USER_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING: 'pending',
    SUSPENDED: 'suspended'
  };
  
  // Job seeker experience levels
  const EXPERIENCE_LEVELS = {
    FRESHER: 'fresher',
    ENTRY: 'entry',
    MID: 'mid',
    SENIOR: 'senior',
    LEAD: 'lead',
    MANAGER: 'manager'
  };
  
  // Resume status
  const RESUME_STATUS = {
    DRAFT: 'draft',
    COMPLETED: 'completed',
    PUBLISHED: 'published',
    ARCHIVED: 'archived'
  };
  
  // File upload constraints
  const FILE_CONSTRAINTS = {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    MAX_RESUME_FILES: 5
  };
  
  // API response messages
  const MESSAGES = {
    SUCCESS: {
      USER_CREATED: 'User created successfully',
      USER_UPDATED: 'User updated successfully',
      LOGIN_SUCCESS: 'Login successful',
      LOGOUT_SUCCESS: 'Logout successful',
      PROFILE_UPDATED: 'Profile updated successfully',
      RESUME_GENERATED: 'Resume generated successfully',
      RESUME_UPDATED: 'Resume updated successfully',
      DATA_RETRIEVED: 'Data retrieved successfully',
      FILE_UPLOADED: 'File uploaded successfully',
      PASSWORD_UPDATED: 'Password updated successfully'
    },
    ERROR: {
      USER_EXISTS: 'User already exists with this email',
      USER_NOT_FOUND: 'User not found',
      INVALID_CREDENTIALS: 'Invalid email or password',
      UNAUTHORIZED: 'Unauthorized access',
      FORBIDDEN: 'Access forbidden',
      VALIDATION_ERROR: 'Validation error',
      SERVER_ERROR: 'Internal server error',
      FILE_TOO_LARGE: 'File size exceeds maximum limit',
      INVALID_FILE_TYPE: 'Invalid file type',
      MISSING_REQUIRED_FIELDS: 'Missing required fields',
      INVALID_TOKEN: 'Invalid or expired token',
      RESUME_NOT_FOUND: 'Resume not found',
      PROFILE_NOT_FOUND: 'Profile not found',
      DUPLICATE_ENTRY: 'Duplicate entry found',
      OPERATION_FAILED: 'Operation failed',
      PASSWORD_MISMATCH: 'Current password is incorrect',
      WEAK_PASSWORD: 'Password must be at least 6 characters long'
    }
  };
  
  // HTTP status codes
  const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  };
  
  // Pagination defaults
  const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
  };
  
  // JWT token expiration times
  const TOKEN_EXPIRY = {
    ACCESS_TOKEN: '24h',
    REFRESH_TOKEN: '7d',
    RESET_TOKEN: '1h'
  };
  
  // Database constraints
  const DB_CONSTRAINTS = {
    MIN_PASSWORD_LENGTH: 6,
    MAX_NAME_LENGTH: 100,
    MAX_EMAIL_LENGTH: 255,
    MAX_PHONE_LENGTH: 20,
    MAX_DESCRIPTION_LENGTH: 1000,
    MAX_SKILLS_COUNT: 50,
    MAX_EXPERIENCE_YEARS: 50
  };
  
  // Chatbot conversation states
  const CHATBOT_STATES = {
    INITIAL: 'initial',
    COLLECTING_BASIC_INFO: 'collecting_basic_info',
    COLLECTING_SKILLS: 'collecting_skills',
    COLLECTING_EXPERIENCE: 'collecting_experience',
    COLLECTING_EDUCATION: 'collecting_education',
    COLLECTING_CERTIFICATIONS: 'collecting_certifications',
    COLLECTING_PROJECTS: 'collecting_projects',
    REVIEW: 'review',
    COMPLETED: 'completed'
  };
  
  // Resume template types
  const RESUME_TEMPLATES = {
    MODERN: 'modern',
    CLASSIC: 'classic',
    CREATIVE: 'creative',
    MINIMAL: 'minimal',
    PROFESSIONAL: 'professional'
  };
  
  // Search filters for recruiters
  const SEARCH_FILTERS = {
    EXPERIENCE_RANGE: {
      MIN: 0,
      MAX: 30
    },
    LOCATION_RADIUS: {
      MIN: 5,
      MAX: 100
    },
    SALARY_RANGE: {
      MIN: 0,
      MAX: 1000000
    }
  };
  
  // Email templates
  const EMAIL_TEMPLATES = {
    WELCOME: 'welcome',
    RESET_PASSWORD: 'reset_password',
    PROFILE_UPDATE: 'profile_update',
    RESUME_GENERATED: 'resume_generated'
  };
  
  // Skills categories
  const SKILL_CATEGORIES = {
    TECHNICAL: 'technical',
    SOFT: 'soft',
    LANGUAGE: 'language',
    CERTIFICATION: 'certification',
    TOOL: 'tool'
  };
  
  // Education levels
  const EDUCATION_LEVELS = {
    HIGH_SCHOOL: 'high_school',
    DIPLOMA: 'diploma',
    BACHELOR: 'bachelor',
    MASTER: 'master',
    PHD: 'phd',
    CERTIFICATE: 'certificate'
  };
  
  // Industry types
  const INDUSTRIES = {
    IT: 'information_technology',
    HEALTHCARE: 'healthcare',
    FINANCE: 'finance',
    EDUCATION: 'education',
    MANUFACTURING: 'manufacturing',
    RETAIL: 'retail',
    CONSULTING: 'consulting',
    MEDIA: 'media',
    GOVERNMENT: 'government',
    NONPROFIT: 'nonprofit',
    OTHER: 'other'
  };
  
  // Company sizes
  const COMPANY_SIZES = {
    STARTUP: '1-10',
    SMALL: '11-50',
    MEDIUM: '51-200',
    LARGE: '201-1000',
    ENTERPRISE: '1000+'
  };
  
  // Employment types
  const EMPLOYMENT_TYPES = {
    FULL_TIME: 'full_time',
    PART_TIME: 'part_time',
    CONTRACT: 'contract',
    FREELANCE: 'freelance',
    INTERNSHIP: 'internship',
    TEMPORARY: 'temporary'
  };
  
  // ATS optimization keywords
  const ATS_KEYWORDS = {
    TECHNICAL_SKILLS: [
      'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'MongoDB',
      'AWS', 'Docker', 'Kubernetes', 'Git', 'HTML', 'CSS', 'TypeScript',
      'Angular', 'Vue.js', 'PHP', 'Ruby', 'C++', 'C#', '.NET', 'Spring',
      'Django', 'Flask', 'Express.js', 'Bootstrap', 'Tailwind CSS'
    ],
    SOFT_SKILLS: [
      'Leadership', 'Communication', 'Problem Solving', 'Team Collaboration',
      'Project Management', 'Time Management', 'Critical Thinking',
      'Adaptability', 'Creativity', 'Analytical Skills'
    ],
    ACTION_WORDS: [
      'Developed', 'Implemented', 'Designed', 'Created', 'Built', 'Managed',
      'Led', 'Optimized', 'Improved', 'Increased', 'Reduced', 'Delivered',
      'Achieved', 'Coordinated', 'Collaborated', 'Analyzed', 'Resolved'
    ]
  };
  
  // Regular expressions for validation
  const REGEX_PATTERNS = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^[\+]?[1-9][\d]{0,15}$/,
    PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{6,}$/,
    NAME: /^[a-zA-Z\s]{2,50}$/,
    ALPHANUMERIC: /^[a-zA-Z0-9\s]+$/,
    URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
  };
  
  // Date formats
  const DATE_FORMATS = {
    ISO: 'YYYY-MM-DD',
    DISPLAY: 'DD/MM/YYYY',
    TIMESTAMP: 'YYYY-MM-DD HH:mm:ss',
    MONTH_YEAR: 'MMMM YYYY'
  };
  
  // Cache expiration times (in seconds)
  const CACHE_EXPIRY = {
    USER_SESSION: 3600, // 1 hour
    SEARCH_RESULTS: 1800, // 30 minutes
    PROFILE_DATA: 7200, // 2 hours
    STATIC_DATA: 86400 // 24 hours
  };
  
  // API rate limiting
  const RATE_LIMITS = {
    DEFAULT: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_REQUESTS: 100
    },
    AUTH: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_REQUESTS: 10
    },
    UPLOAD: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_REQUESTS: 20
    }
  };
  
  module.exports = {
    USER_ROLES,
    USER_STATUS,
    EXPERIENCE_LEVELS,
    RESUME_STATUS,
    FILE_CONSTRAINTS,
    MESSAGES,
    HTTP_STATUS,
    PAGINATION,
    TOKEN_EXPIRY,
    DB_CONSTRAINTS,
    CHATBOT_STATES,
    RESUME_TEMPLATES,
    SEARCH_FILTERS,
    EMAIL_TEMPLATES,
    SKILL_CATEGORIES,
    EDUCATION_LEVELS,
    INDUSTRIES,
    COMPANY_SIZES,
    EMPLOYMENT_TYPES,
    ATS_KEYWORDS,
    REGEX_PATTERNS,
    DATE_FORMATS,
    CACHE_EXPIRY,
    RATE_LIMITS
  };
