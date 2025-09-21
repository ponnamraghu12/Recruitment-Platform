 -- Sample data for testing the application

-- Insert sample users
INSERT INTO users (email, password, role) VALUES 
('john.doe@example.com', '$2b$10$rZHEqaXvkZp.zFx1qWqPuOXHEK8WS8PiYzFgXc5zP1r9oOeFz2.5m', 'jobseeker'),
('jane.smith@example.com', '$2b$10$rZHEqaXvkZp.zFx1qWqPuOXHEK8WS8PiYzFgXc5zP1r9oOeFz2.5m', 'jobseeker'),
('recruiter@techcorp.com', '$2b$10$rZHEqaXvkZp.zFx1qWqPuOXHEK8WS8PiYzFgXc5zP1r9oOeFz2.5m', 'recruiter'),
('hr@startupxyz.com', '$2b$10$rZHEqaXvkZp.zFx1qWqPuOXHEK8WS8PiYzFgXc5zP1r9oOeFz2.5m', 'recruiter');

-- Insert sample jobseekers
INSERT INTO jobseekers (user_id, first_name, last_name, phone, location, linkedin_url, github_url, summary, skills, experience, education, certifications, profile_completion) VALUES 
(1, 'John', 'Doe', '+1234567890', 'San Francisco, CA', 'https://linkedin.com/in/johndoe', 'https://github.com/johndoe', 
 'Experienced full-stack developer with 5+ years in web development', 
 '["JavaScript", "React", "Node.js", "Python", "AWS", "MongoDB", "PostgreSQL"]',
 '[{"title": "Senior Software Engineer", "company": "Tech Solutions Inc.", "duration": "2021-2024", "description": "Led development of microservices architecture, improved system performance by 40%"}, {"title": "Software Developer", "company": "StartupABC", "duration": "2019-2021", "description": "Developed full-stack web applications using React and Node.js"}]',
 '[{"degree": "Bachelor of Science in Computer Science", "institution": "University of California, Berkeley", "year": "2019"}]',
 '[{"name": "AWS Certified Developer", "issuer": "Amazon Web Services", "year": "2022"}, {"name": "MongoDB Certified Developer", "issuer": "MongoDB Inc.", "year": "2023"}]',
 95),
 
(2, 'Jane', 'Smith', '+1987654321', 'New York, NY', 'https://linkedin.com/in/janesmith', 'https://github.com/janesmith',
 'Data scientist specializing in machine learning and analytics',
 '["Python", "Machine Learning", "TensorFlow", "Pandas", "SQL", "R", "Tableau"]',
 '[{"title": "Data Scientist", "company": "Analytics Corp", "duration": "2022-2024", "description": "Built ML models for customer segmentation and predictive analytics"}, {"title": "Junior Data Analyst", "company": "Data Insights LLC", "duration": "2020-2022", "description": "Analyzed large datasets and created business intelligence dashboards"}]',
 '[{"degree": "Master of Science in Data Science", "institution": "Stanford University", "year": "2020"}, {"degree": "Bachelor of Science in Mathematics", "institution": "MIT", "year": "2018"}]',
 '[{"name": "TensorFlow Developer Certificate", "issuer": "Google", "year": "2023"}, {"name": "Tableau Desktop Specialist", "issuer": "Tableau", "year": "2022"}]',
 90);

-- Insert sample recruiters
INSERT INTO recruiters (user_id, company_name, company_website, contact_person, phone, location, industry, company_size, description, is_verified) VALUES 
(3, 'TechCorp Solutions', 'https://techcorp.com', 'Alice Johnson', '+1555123456', 'San Francisco, CA', 'Technology', '201-500', 
 'Leading technology company specializing in enterprise software solutions', true),
 
(4, 'StartupXYZ', 'https://startupxyz.com', 'Bob Wilson', '+1555987654', 'Austin, TX', 'Software', '11-50',
 'Innovative startup focused on AI-powered business solutions', true);

-- Insert sample resume data
INSERT INTO resumes (jobseeker_id, template_name, content, file_path, file_size, version) VALUES 
(1, 'professional', 
 '{"personal": {"name": "John Doe", "email": "john.doe@example.com", "phone": "+1234567890", "location": "San Francisco, CA"}, "summary": "Experienced full-stack developer", "skills": ["JavaScript", "React", "Node.js"], "experience": [{"title": "Senior Software Engineer", "company": "Tech Solutions Inc.", "duration": "2021-2024"}]}',
 '/uploads/resumes/john_doe_resume_v1.pdf', 245678, 1),
 
(2, 'modern',
 '{"personal": {"name": "Jane Smith", "email": "jane.smith@example.com", "phone": "+1987654321", "location": "New York, NY"}, "summary": "Data scientist specializing in ML", "skills": ["Python", "Machine Learning", "TensorFlow"], "experience": [{"title": "Data Scientist", "company": "Analytics Corp", "duration": "2022-2024"}]}',
 '/uploads/resumes/jane_smith_resume_v1.pdf', 198765, 1);
