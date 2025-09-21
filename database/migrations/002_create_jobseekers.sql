-- Migration: 002_create_jobseekers.sql
-- Description: Create jobseekers table for job seeker profiles

CREATE TABLE IF NOT EXISTS jobseekers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    full_name VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    location VARCHAR(255) DEFAULT NULL,
    skills JSON DEFAULT NULL,
    experience JSON DEFAULT NULL,
    education JSON DEFAULT NULL,
    certifications JSON DEFAULT NULL,
    profile_summary TEXT DEFAULT NULL,
    linkedin_url VARCHAR(500) DEFAULT NULL,
    github_url VARCHAR(500) DEFAULT NULL,
    portfolio_url VARCHAR(500) DEFAULT NULL,
    profile_completion_score INT DEFAULT 0,
    is_job_ready BOOLEAN DEFAULT FALSE,
    is_profile_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_jobseekers_user 
        FOREIGN KEY (user_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Indexes for better performance
    INDEX idx_user_id (user_id),
    INDEX idx_full_name (full_name),
    INDEX idx_location (location),
    INDEX idx_profile_completion (profile_completion_score),
    INDEX idx_is_job_ready (is_job_ready),
    INDEX idx_is_profile_public (is_profile_public),
    INDEX idx_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add constraints for profile completion score
ALTER TABLE jobseekers 
ADD CONSTRAINT chk_profile_completion 
CHECK (profile_completion_score >= 0 AND profile_completion_score <= 100);

-- Add phone format validation
ALTER TABLE jobseekers 
ADD CONSTRAINT chk_phone_format 
CHECK (phone IS NULL OR phone REGEXP '^[+]?[0-9\s\-\(\)]{10,20}$');