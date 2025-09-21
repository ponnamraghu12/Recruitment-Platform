// src/utils/constants.js
// API Base URL
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Authentication
export const AUTH_ROUTES = {
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH: '/auth/refresh',
  LOGOUT: '/auth/logout'
};

// User Roles
export const USER_ROLES = {
  JOBSEEKER: 'jobseeker',
  RECRUITER: 'recruiter'
};

// Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'authToken',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  THEME: 'theme'
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH_TOKEN: '/auth/refresh',
  
  // Job Seekers
  JOBSEEKER_PROFILE: '/jobseeker/profile',
  JOBSEEKER_UPDATE: '/jobseeker/profile',
  JOBSEEKER_CHAT: '/jobseeker/chat',
  
  // Recruiters
  RECRUITER_PROFILE: '/recruiter/profile',
  RECRUITER_SEARCH: '/recruiter/search',
  RECRUITER_CANDIDATES: '/recruiter/candidates',
  
  // Resume
  RESUME_GENERATE: '/resume/generate',
  RESUME_DOWNLOAD: '/resume/download',
  RESUME_LIST: '/resume/list'
};

// Application Routes
export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  CONTACT: '/contact',
  LOGIN: '/login',
  REGISTER: '/register',
  ROLE_SELECTION: '/select-role',
  
  // Job Seeker Routes
  JOBSEEKER_DASHBOARD: '/jobseeker/dashboard',
  JOBSEEKER_PROFILE: '/jobseeker/profile',
  JOBSEEKER_CHATBOT: '/jobseeker/chatbot',
  JOBSEEKER_RESUME_BUILDER: '/jobseeker/resume-builder',
  JOBSEEKER_RESUME_PREVIEW: '/jobseeker/resume-preview',
  
  // Recruiter Routes
  RECRUITER_DASHBOARD: '/recruiter/dashboard',
  RECRUITER_SEARCH: '/recruiter/search',
  RECRUITER_CANDIDATES: '/recruiter/candidates',
  RECRUITER_CANDIDATE_PROFILE: '/recruiter/candidate'
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Form Validation Rules
export const VALIDATION_RULES = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\+]?[1-9][\d]{0,15}$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
  SKILLS_MAX_COUNT: 20,
  EXPERIENCE_MAX_YEARS: 50
};

// UI Constants
export const UI_CONSTANTS = {
  DEBOUNCE_DELAY: 300,
  PAGINATION_LIMIT: 10,
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/jpg'],
  RESUME_MAX_PAGES: 3
};

// Skill Categories
export const SKILL_CATEGORIES = {
  PROGRAMMING: 'Programming Languages',
  FRAMEWORKS: 'Frameworks & Libraries',
  DATABASES: 'Databases',
  TOOLS: 'Development Tools',
  CLOUD: 'Cloud Platforms',
  SOFT_SKILLS: 'Soft Skills',
  LANGUAGES: 'Languages',
  CERTIFICATIONS: 'Certifications'
};

// Common Skills List
export const COMMON_SKILLS = [
  // Programming Languages
  'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Swift', 'Kotlin',
  'TypeScript', 'Scala', 'Rust', 'HTML', 'CSS',
  
  // Frameworks
  'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Spring Boot', 'Django',
  'Flask', 'Laravel', 'Ruby on Rails', 'Next.js', 'Nuxt.js',
  
  // Databases
  'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Cassandra', 'Oracle', 'SQL Server',
  'SQLite', 'DynamoDB', 'Firebase',
  
  // Tools & Technologies
  'Git', 'Docker', 'Kubernetes', 'Jenkins', 'AWS', 'Azure', 'Google Cloud',
  'Linux', 'REST APIs', 'GraphQL', 'Microservices', 'DevOps',
  
  // Soft Skills
  'Communication', 'Leadership', 'Problem Solving', 'Team Collaboration',
  'Project Management', 'Critical Thinking', 'Creativity', 'Adaptability'
];

// Experience Levels
export const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level (0-2 years)', years: '0-2' },
  { value: 'junior', label: 'Junior (2-4 years)', years: '2-4' },
  { value: 'mid', label: 'Mid Level (4-7 years)', years: '4-7' },
  { value: 'senior', label: 'Senior (7-10 years)', years: '7-10' },
  { value: 'lead', label: 'Lead (10+ years)', years: '10+' },
  { value: 'executive', label: 'Executive (15+ years)', years: '15+' }
];

// Industry Categories
export const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Retail',
  'Manufacturing', 'Construction', 'Transportation', 'Entertainment',
  'Non-Profit', 'Government', 'Consulting', 'Real Estate',
  'Energy', 'Telecommunications', 'Automotive', 'Agriculture',
  'Media', 'Sports', 'Travel & Tourism'
];

// Job Types
export const JOB_TYPES = [
  'Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship',
  'Temporary', 'Remote', 'Hybrid', 'On-site'
];

// Education Levels
export const EDUCATION_LEVELS = [
  'High School', 'Associate Degree', 'Bachelor\'s Degree',
  'Master\'s Degree', 'Doctoral Degree', 'Professional Degree',
  'Certification', 'Diploma', 'Other'
];

// Resume Templates
export const RESUME_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'Clean and modern design suitable for tech roles',
    preview: '/templates/modern-preview.jpg'
  },
  {
    id: 'classic',
    name: 'Classic Traditional',
    description: 'Traditional format preferred by conservative industries',
    preview: '/templates/classic-preview.jpg'
  },
  {
    id: 'creative',
    name: 'Creative Design',
    description: 'Stylish design for creative and design roles',
    preview: '/templates/creative-preview.jpg'
  },
  {
    id: 'minimal',
    name: 'Minimal Clean',
    description: 'Simple and clean design focusing on content',
    preview: '/templates/minimal-preview.jpg'
  }
];

// Chat Bot Messages
export const CHATBOT_MESSAGES = {
  WELCOME: 'Hello! I\'m here to help you create an amazing ATS-friendly resume. Let\'s start by collecting some basic information about you.',
  ASK_NAME: 'What\'s your full name?',
  ASK_EMAIL: 'What\'s your email address?',
  ASK_PHONE: 'What\'s your phone number?',
  ASK_LOCATION: 'Where are you located? (City, State/Country)',
  ASK_TITLE: 'What\'s your current job title or desired position?',
  ASK_SUMMARY: 'Tell me about yourself in 2-3 sentences. What makes you unique?',
  ASK_EXPERIENCE: 'Let\'s add your work experience. Tell me about your current or most recent job.',
  ASK_EDUCATION: 'What\'s your educational background?',
  ASK_SKILLS: 'What are your key skills? (You can list them separated by commas)',
  ASK_CERTIFICATIONS: 'Do you have any certifications or licenses?',
  GENERATING_RESUME: 'Great! I have all the information I need. Let me generate your ATS-friendly resume...',
  RESUME_READY: 'Your resume is ready! You can preview and download it now.',
  ERROR: 'I\'m sorry, I didn\'t understand that. Could you please try again?',
  VALIDATION_ERROR: 'Please provide valid information for this field.'
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Please log in to access this feature.',
  FORBIDDEN: 'You don\'t have permission to access this resource.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  FILE_TOO_LARGE: 'File size too large. Maximum size allowed is 5MB.',
  INVALID_FILE_TYPE: 'Invalid file type. Please upload a valid image file.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
  GENERIC_ERROR: 'Something went wrong. Please try again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in!',
  REGISTER_SUCCESS: 'Account created successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  RESUME_GENERATED: 'Resume generated successfully!',
  RESUME_DOWNLOADED: 'Resume downloaded successfully!',
  LOGOUT_SUCCESS: 'Successfully logged out!',
  DATA_SAVED: 'Data saved successfully!'
};

// Theme Colors
export const THEME_COLORS = {
  PRIMARY: '#3B82F6',
  SECONDARY: '#64748B',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#06B6D4',
  LIGHT: '#F8FAFC',
  DARK: '#1E293B'
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  PAGE_SIZES: [5, 10, 20, 50]
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM YYYY',
  API: 'YYYY-MM-DD',
  FULL: 'MMMM Do, YYYY',
  SHORT: 'MM/DD/YYYY'
};

// Local Storage Keys
export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: 'job_platform_auth_token',
  REFRESH_TOKEN: 'job_platform_refresh_token',
  USER_DATA: 'job_platform_user_data',
  THEME_PREFERENCE: 'job_platform_theme',
  RESUME_DRAFT: 'job_platform_resume_draft',
  CHAT_HISTORY: 'job_platform_chat_history'
};

export default {
  API_BASE_URL,
  AUTH_ROUTES,
  USER_ROLES,
  STORAGE_KEYS,
  API_ENDPOINTS,
  ROUTES,
  HTTP_STATUS,
  VALIDATION_RULES,
  UI_CONSTANTS,
  SKILL_CATEGORIES,
  COMMON_SKILLS,
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  JOB_TYPES,
  EDUCATION_LEVELS,
  RESUME_TEMPLATES,
  CHATBOT_MESSAGES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  THEME_COLORS,
  LOADING_STATES,
  PAGINATION,
  DATE_FORMATS,
  LOCAL_STORAGE_KEYS
};