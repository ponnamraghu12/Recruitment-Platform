 -- Migration: 004_create_resumes.sql
-- Description: Create resumes table to store generated resume information

CREATE TABLE IF NOT EXISTS resumes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    job_seeker_id INT NOT NULL,
    filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    template_type ENUM('modern', 'classic', 'minimal') DEFAULT 'modern',
    file_size INT DEFAULT 0,
    download_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSON DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_resumes_job_seeker 
        FOREIGN KEY (job_seeker_id) 
        REFERENCES jobseekers(id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Indexes for better performance
    INDEX idx_job_seeker_id (job_seeker_id),
    INDEX idx_created_at (created_at),
    INDEX idx_is_active (is_active),
    INDEX idx_template_type (template_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add some sample constraints and checks
ALTER TABLE resumes 
ADD CONSTRAINT chk_file_size 
CHECK (file_size >= 0 AND file_size <= 10485760); -- Max 10MB

ALTER TABLE resumes 
ADD CONSTRAINT chk_download_count 
CHECK (download_count >= 0);

-- Create view for resume statistics
CREATE VIEW resume_stats AS
SELECT 
    js.id as job_seeker_id,
    js.full_name,
    COUNT(r.id) as total_resumes,
    SUM(r.download_count) as total_downloads,
    MAX(r.created_at) as last_resume_generated,
    AVG(r.file_size) as avg_file_size
FROM jobseekers js
LEFT JOIN resumes r ON js.id = r.job_seeker_id AND r.is_active = TRUE
GROUP BY js.id, js.full_name;
