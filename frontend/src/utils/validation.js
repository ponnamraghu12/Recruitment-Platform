// Frontend - src/utils/validation.js

/**
 * Validation utility functions for form inputs
 */

/**
 * Check if value is required
 * @param {any} value - Value to check
 * @returns {boolean} Is value present
 */
export const isRequired = (value) => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  };
  
  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} Is valid email
   */
  export const isValidEmail = (email) => {
    if (!email) return false;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };
  
  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @returns {Object} Validation result with isValid and message
   */
  export const validatePassword = (password) => {
    if (!password) {
      return { isValid: false, message: 'Password is required' };
    }
    
    if (password.length < 6) {
      return { isValid: false, message: 'Password must be at least 6 characters long' };
    }
    
    if (password.length > 128) {
      return { isValid: false, message: 'Password must be less than 128 characters' };
    }
    
    // Check for at least one number
    if (!/\d/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' };
    }
    
    // Check for at least one letter
    if (!/[a-zA-Z]/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one letter' };
    }
    
    return { isValid: true, message: 'Password is valid' };
  };
  
  /**
   * Validate phone number
   * @param {string} phone - Phone number to validate
   * @returns {boolean} Is valid phone number
   */
  export const isValidPhone = (phone) => {
    if (!phone) return false;
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  };
  
  /**
   * Validate name (first name, last name)
   * @param {string} name - Name to validate
   * @returns {Object} Validation result
   */
  export const validateName = (name) => {
    if (!name || !name.trim()) {
      return { isValid: false, message: 'Name is required' };
    }
    
    if (name.trim().length < 2) {
      return { isValid: false, message: 'Name must be at least 2 characters long' };
    }
    
    if (name.trim().length > 50) {
      return { isValid: false, message: 'Name must be less than 50 characters' };
    }
    
    // Check for valid characters (letters, spaces, hyphens, apostrophes)
    if (!/^[a-zA-Z\s\-']+$/.test(name)) {
      return { isValid: false, message: 'Name can only contain letters, spaces, hyphens, and apostrophes' };
    }
    
    return { isValid: true, message: 'Name is valid' };
  };
  
  /**
   * Validate URL
   * @param {string} url - URL to validate
   * @returns {boolean} Is valid URL
   */
  export const isValidUrl = (url) => {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };
  
  /**
   * Validate LinkedIn URL
   * @param {string} url - LinkedIn URL to validate
   * @returns {boolean} Is valid LinkedIn URL
   */
  export const isValidLinkedInUrl = (url) => {
    if (!url) return false;
    const linkedinRegex = /^https:\/\/(www\.)?linkedin\.com\/in\/[a-zA-Z0-9\-]+\/?$/;
    return linkedinRegex.test(url);
  };
  
  /**
   * Validate GitHub URL
   * @param {string} url - GitHub URL to validate
   * @returns {boolean} Is valid GitHub URL
   */
  export const isValidGitHubUrl = (url) => {
    if (!url) return false;
    const githubRegex = /^https:\/\/(www\.)?github\.com\/[a-zA-Z0-9\-]+\/?$/;
    return githubRegex.test(url);
  };
  
  /**
   * Validate date
   * @param {string} date - Date string to validate
   * @returns {Object} Validation result
   */
  export const validateDate = (date) => {
    if (!date) {
      return { isValid: false, message: 'Date is required' };
    }
    
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      return { isValid: false, message: 'Invalid date format' };
    }
    
    return { isValid: true, message: 'Date is valid' };
  };
  
  /**
   * Validate date range (start date should be before end date)
   * @param {string} startDate - Start date
   * @param {string} endDate - End date
   * @returns {Object} Validation result
   */
  export const validateDateRange = (startDate, endDate) => {
    if (!startDate) {
      return { isValid: false, message: 'Start date is required' };
    }
    
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    
    if (isNaN(start.getTime())) {
      return { isValid: false, message: 'Invalid start date format' };
    }
    
    if (endDate && isNaN(end.getTime())) {
      return { isValid: false, message: 'Invalid end date format' };
    }
    
    if (start > end) {
      return { isValid: false, message: 'Start date must be before end date' };
    }
    
    return { isValid: true, message: 'Date range is valid' };
  };
  
  /**
   * Validate file type
   * @param {File} file - File to validate
   * @param {Array} allowedTypes - Array of allowed MIME types
   * @returns {Object} Validation result
   */
  export const validateFileType = (file, allowedTypes = []) => {
    if (!file) {
      return { isValid: false, message: 'File is required' };
    }
    
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
      return { 
        isValid: false, 
        message: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}` 
      };
    }
    
    return { isValid: true, message: 'File type is valid' };
  };
  
  /**
   * Validate file size
   * @param {File} file - File to validate
   * @param {number} maxSizeInMB - Maximum file size in MB
   * @returns {Object} Validation result
   */
  export const validateFileSize = (file, maxSizeInMB = 5) => {
    if (!file) {
      return { isValid: false, message: 'File is required' };
    }
    
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    
    if (file.size > maxSizeInBytes) {
      return { 
        isValid: false, 
        message: `File size must be less than ${maxSizeInMB}MB` 
      };
    }
    
    return { isValid: true, message: 'File size is valid' };
  };
  
  /**
   * Validate skill input
   * @param {string} skill - Skill to validate
   * @returns {Object} Validation result
   */
  export const validateSkill = (skill) => {
    if (!skill || !skill.trim()) {
      return { isValid: false, message: 'Skill is required' };
    }
    
    if (skill.trim().length < 2) {
      return { isValid: false, message: 'Skill must be at least 2 characters long' };
    }
    
    if (skill.trim().length > 30) {
      return { isValid: false, message: 'Skill must be less than 30 characters' };
    }
    
    return { isValid: true, message: 'Skill is valid' };
  };
  
  /**
   * Validate experience years
   * @param {number} years - Years of experience
   * @returns {Object} Validation result
   */
  export const validateExperienceYears = (years) => {
    if (years === null || years === undefined || years === '') {
      return { isValid: false, message: 'Experience years is required' };
    }
    
    const numYears = Number(years);
    
    if (isNaN(numYears)) {
      return { isValid: false, message: 'Experience years must be a number' };
    }
    
    if (numYears < 0) {
      return { isValid: false, message: 'Experience years cannot be negative' };
    }
    
    if (numYears > 50) {
      return { isValid: false, message: 'Experience years cannot exceed 50' };
    }
    
    return { isValid: true, message: 'Experience years is valid' };
  };
  
  /**
   * Validate salary
   * @param {number} salary - Salary amount
   * @returns {Object} Validation result
   */
  export const validateSalary = (salary) => {
    if (salary === null || salary === undefined || salary === '') {
      return { isValid: true, message: 'Salary is optional' };
    }
    
    const numSalary = Number(salary);
    
    if (isNaN(numSalary)) {
      return { isValid: false, message: 'Salary must be a number' };
    }
    
    if (numSalary < 0) {
      return { isValid: false, message: 'Salary cannot be negative' };
    }
    
    if (numSalary > 10000000) {
      return { isValid: false, message: 'Salary seems unrealistic' };
    }
    
    return { isValid: true, message: 'Salary is valid' };
  };
  
  /**
   * Validate job seeker profile
   * @param {Object} profile - Profile data to validate
   * @returns {Object} Validation result with errors object
   */
  export const validateJobSeekerProfile = (profile) => {
    const errors = {};
    
    // Validate first name
    const firstNameValidation = validateName(profile.firstName);
    if (!firstNameValidation.isValid) {
      errors.firstName = firstNameValidation.message;
    }
    
    // Validate last name
    const lastNameValidation = validateName(profile.lastName);
    if (!lastNameValidation.isValid) {
      errors.lastName = lastNameValidation.message;
    }
    
    // Validate email
    if (!isValidEmail(profile.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Validate phone (optional but if provided, must be valid)
    if (profile.phone && !isValidPhone(profile.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }
    
    // Validate LinkedIn URL (optional but if provided, must be valid)
    if (profile.linkedinUrl && !isValidLinkedInUrl(profile.linkedinUrl)) {
      errors.linkedinUrl = 'Please enter a valid LinkedIn URL';
    }
    
    // Validate GitHub URL (optional but if provided, must be valid)
    if (profile.githubUrl && !isValidGitHubUrl(profile.githubUrl)) {
      errors.githubUrl = 'Please enter a valid GitHub URL';
    }
    
    // Validate experience years
    const experienceValidation = validateExperienceYears(profile.experienceYears);
    if (!experienceValidation.isValid) {
      errors.experienceYears = experienceValidation.message;
    }
    
    // Validate current salary (optional)
    if (profile.currentSalary) {
      const salaryValidation = validateSalary(profile.currentSalary);
      if (!salaryValidation.isValid) {
        errors.currentSalary = salaryValidation.message;
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
  
  /**
   * Validate work experience entry
   * @param {Object} experience - Experience data to validate
   * @returns {Object} Validation result with errors object
   */
  export const validateWorkExperience = (experience) => {
    const errors = {};
    
    // Validate job title
    if (!isRequired(experience.jobTitle)) {
      errors.jobTitle = 'Job title is required';
    } else if (experience.jobTitle.trim().length > 100) {
      errors.jobTitle = 'Job title must be less than 100 characters';
    }
    
    // Validate company
    if (!isRequired(experience.company)) {
      errors.company = 'Company name is required';
    } else if (experience.company.trim().length > 100) {
      errors.company = 'Company name must be less than 100 characters';
    }
    
    // Validate date range
    const dateRangeValidation = validateDateRange(experience.startDate, experience.endDate);
    if (!dateRangeValidation.isValid) {
      errors.dateRange = dateRangeValidation.message;
    }
    
    // Validate description (optional but if provided, must not be too long)
    if (experience.description && experience.description.trim().length > 1000) {
      errors.description = 'Description must be less than 1000 characters';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
  
  /**
   * Validate education entry
   * @param {Object} education - Education data to validate
   * @returns {Object} Validation result with errors object
   */
  export const validateEducation = (education) => {
    const errors = {};
    
    // Validate degree
    if (!isRequired(education.degree)) {
      errors.degree = 'Degree is required';
    } else if (education.degree.trim().length > 100) {
      errors.degree = 'Degree must be less than 100 characters';
    }
    
    // Validate institution
    if (!isRequired(education.institution)) {
      errors.institution = 'Institution name is required';
    } else if (education.institution.trim().length > 100) {
      errors.institution = 'Institution name must be less than 100 characters';
    }
    
    // Validate graduation year
    if (education.graduationYear) {
      const currentYear = new Date().getFullYear();
      const year = Number(education.graduationYear);
      
      if (isNaN(year)) {
        errors.graduationYear = 'Graduation year must be a number';
      } else if (year < 1950 || year > currentYear + 10) {
        errors.graduationYear = 'Please enter a valid graduation year';
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
  
  /**
   * Validate certification entry
   * @param {Object} certification - Certification data to validate
   * @returns {Object} Validation result with errors object
   */
  export const validateCertification = (certification) => {
    const errors = {};
    
    // Validate name
    if (!isRequired(certification.name)) {
      errors.name = 'Certification name is required';
    } else if (certification.name.trim().length > 100) {
      errors.name = 'Certification name must be less than 100 characters';
    }
    
    // Validate issuer
    if (!isRequired(certification.issuer)) {
      errors.issuer = 'Issuer name is required';
    } else if (certification.issuer.trim().length > 100) {
      errors.issuer = 'Issuer name must be less than 100 characters';
    }
    
    // Validate issue date
    if (certification.issueDate) {
      const dateValidation = validateDate(certification.issueDate);
      if (!dateValidation.isValid) {
        errors.issueDate = dateValidation.message;
      }
    }
    
    // Validate expiry date (if provided, must be after issue date)
    if (certification.expiryDate) {
      const dateValidation = validateDate(certification.expiryDate);
      if (!dateValidation.isValid) {
        errors.expiryDate = dateValidation.message;
      } else if (certification.issueDate && new Date(certification.expiryDate) <= new Date(certification.issueDate)) {
        errors.expiryDate = 'Expiry date must be after issue date';
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  };
