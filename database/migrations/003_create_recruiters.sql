-- Migration: 003_create_recruiters.sql
-- Description: Create recruiters table for recruiter profiles

CREATE TABLE IF NOT EXISTS recruiters (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    company_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) DEFAULT NULL,
    company_size ENUM('1-10', '11-50', '51-100', '101-500', '501-1000', '1000+') DEFAULT NULL,
    industry VARCHAR(255) DEFAULT NULL,
    company_description TEXT DEFAULT NULL,
    company_website VARCHAR(500) DEFAULT NULL,
    company_address TEXT DEFAULT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    subscription_plan ENUM('free', 'basic', 'premium') DEFAULT 'free',
    search_credits INT DEFAULT 50,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_recruiters_user 
        FOREIGN KEY (user_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Indexes for better performance
    INDEX idx_user_id (user_id),
    INDEX idx_company_name (company_name),
    INDEX idx_industry (industry),
    INDEX idx_is_verified (is_verified),
    INDEX idx_subscription_plan (subscription_plan),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add constraint for search credits
ALTER TABLE recruiters 
ADD CONSTRAINT chk_search_credits 
CHECK (search_credits >= 0);