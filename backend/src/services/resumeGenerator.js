const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { database } = require('../config/database');

class ResumeGenerator {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../../uploads/resumes');
    this.ensureUploadsDirectory();
  }

  ensureUploadsDirectory() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async generateResume(userId, templateType = 'standard') {
    try {
      // Get jobseeker profile data
      const profileData = await this.getJobseekerProfile(userId);
      
      if (!profileData) {
        throw new Error('Profile not found or incomplete');
      }

      // Generate PDF
      const filename = `resume_${userId}_${Date.now()}.pdf`;
      const filePath = path.join(this.uploadsDir, filename);
      
      await this.createPDF(profileData, filePath, templateType);
      
      // Get file size
      const stats = fs.statSync(filePath);
      const fileSize = stats.size;
      
      // Save resume record to database
      const resumeRecord = await database.run(`
        INSERT INTO resumes (jobseeker_id, title, filename, file_path, file_size, template_type)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        profileData.jobseeker_id,
        `${profileData.first_name} ${profileData.last_name} - Resume`,
        filename,
        filePath,
        fileSize,
        templateType
      ]);

      return {
        id: resumeRecord.id,
        filename,
        filePath,
        fileSize,
        downloadUrl: `/api/resume/download/${resumeRecord.id}`
      };

    } catch (error) {
      console.error('Resume generation error:', error);
      throw error;
    }
  }

  async getJobseekerProfile(userId) {
    try {
      const profile = await database.get(`
        SELECT 
          js.id as jobseeker_id,
          js.first_name, js.last_name, js.phone, js.location,
          js.linkedin_url, js.github_url, js.portfolio_url,
          js.summary, js.skills, js.experience, js.education, js.certifications,
          u.email
        FROM jobseekers js
        JOIN users u ON js.user_id = u.id
        WHERE js.user_id = ?
      `, [userId]);

      if (!profile) return null;

      // Parse JSON fields
      return {
        ...profile,
        skills: profile.skills ? JSON.parse(profile.skills) : [],
        experience: profile.experience ? JSON.parse(profile.experience) : [],
        education: profile.education ? JSON.parse(profile.education) : [],
        certifications: profile.certifications ? JSON.parse(profile.certifications) : []
      };
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }
  }

  async createPDF(profileData, filePath, templateType) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Generate content based on template type
        switch (templateType) {
          case 'modern':
            this.createModernTemplate(doc, profileData);
            break;
          case 'minimal':
            this.createMinimalTemplate(doc, profileData);
            break;
          default:
            this.createStandardTemplate(doc, profileData);
        }

        doc.end();

        stream.on('finish', () => {
          console.log(`✅ Resume generated: ${filePath}`);
          resolve();
        });

        stream.on('error', reject);

      } catch (error) {
        reject(error);
      }
    });
  }

  createStandardTemplate(doc, data) {
    const { first_name, last_name, email, phone, location, linkedin_url, 
            github_url, portfolio_url, summary, skills, experience, 
            education, certifications } = data;

    let yPosition = 80;

    // Header - Name and Contact
    doc.fontSize(24)
       .font('Helvetica-Bold')
       .text(`${first_name} ${last_name}`, 50, yPosition);
    
    yPosition += 35;

    // Contact Information
    doc.fontSize(11)
       .font('Helvetica');
    
    const contactInfo = [];
    if (email) contactInfo.push(`Email: ${email}`);
    if (phone) contactInfo.push(`Phone: ${phone}`);
    if (location) contactInfo.push(`Location: ${location}`);
    
    doc.text(contactInfo.join(' | '), 50, yPosition);
    yPosition += 20;

    // Links
    const links = [];
    if (linkedin_url && linkedin_url !== 'skip') links.push(`LinkedIn: ${linkedin_url}`);
    if (github_url && github_url !== 'skip') links.push(`GitHub: ${github_url}`);
    if (portfolio_url && portfolio_url !== 'skip') links.push(`Portfolio: ${portfolio_url}`);
    
    if (links.length > 0) {
      doc.text(links.join(' | '), 50, yPosition);
      yPosition += 30;
    } else {
      yPosition += 20;
    }

    // Professional Summary
    if (summary) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('PROFESSIONAL SUMMARY', 50, yPosition);
      
      yPosition += 20;
      
      doc.fontSize(11)
         .font('Helvetica')
         .text(summary, 50, yPosition, { width: 495, align: 'justify' });
      
      yPosition += doc.heightOfString(summary, { width: 495 }) + 20;
    }

    // Skills
    if (skills && skills.length > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('TECHNICAL SKILLS', 50, yPosition);
      
      yPosition += 20;
      
      doc.fontSize(11)
         .font('Helvetica')
         .text(skills.join(' • '), 50, yPosition, { width: 495 });
      
      yPosition += doc.heightOfString(skills.join(' • '), { width: 495 }) + 20;
    }

    // Work Experience
    if (experience && experience.length > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('WORK EXPERIENCE', 50, yPosition);
      
      yPosition += 20;

      experience.forEach(exp => {
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        // Job Title and Company
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text(`${exp.title} | ${exp.company}`, 50, yPosition);
        
        yPosition += 15;

        // Period
        doc.fontSize(10)
           .font('Helvetica-Oblique')
           .text(exp.period, 50, yPosition);
        
        yPosition += 15;

        // Description
        if (exp.description) {
          doc.fontSize(11)
             .font('Helvetica')
             .text(exp.description, 50, yPosition, { width: 495 });
          
          yPosition += doc.heightOfString(exp.description, { width: 495 }) + 15;
        }
      });
    }

    // Education
    if (education && education.length > 0) {
      if (yPosition > 650) {
        doc.addPage();
        yPosition = 50;
      }

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('EDUCATION', 50, yPosition);
      
      yPosition += 20;

      education.forEach(edu => {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text(`${edu.degree} in ${edu.field}`, 50, yPosition);
        
        yPosition += 15;

        doc.fontSize(11)
           .font('Helvetica')
           .text(`${edu.institution} | ${edu.year}`, 50, yPosition);
        
        yPosition += 20;
      });
    }

    // Certifications
    if (certifications && certifications.length > 0) {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }

      doc.fontSize(14)
         .font('Helvetica-Bold')
         .text('CERTIFICATIONS', 50, yPosition);
      
      yPosition += 20;

      doc.fontSize(11)
         .font('Helvetica')
         .text(certifications.join(' • '), 50, yPosition, { width: 495 });
    }
  }

  createModernTemplate(doc, data) {
    // Add color scheme and modern styling
    const primaryColor = '#2563eb';
    const secondaryColor = '#64748b';
    
    // This would implement a more modern design with colors and better typography
    this.createStandardTemplate(doc, data); // Fallback to standard for now
  }

  createMinimalTemplate(doc, data) {
    // Clean, minimal design with lots of whitespace
    this.createStandardTemplate(doc, data); // Fallback to standard for now
  }

  async getResumeById(resumeId) {
    try {
      return await database.get(`
        SELECT id, title, filename, file_path, file_size, template_type, created_at
        FROM resumes WHERE id = ?
      `, [resumeId]);
    } catch (error) {
      console.error('Error fetching resume:', error);
      throw error;
    }
  }

  async getUserResumes(userId) {
    try {
      const jobseeker = await database.get(
        'SELECT id FROM jobseekers WHERE user_id = ?',
        [userId]
      );

      if (!jobseeker) return [];

      return await database.all(`
        SELECT id, title, filename, file_size, template_type, created_at
        FROM resumes WHERE jobseeker_id = ?
        ORDER BY created_at DESC
      `, [jobseeker.id]);
    } catch (error) {
      console.error('Error fetching user resumes:', error);
      throw error;
    }
  }

  async deleteResume(resumeId, userId) {
    try {
      const resume = await database.get(`
        SELECT r.file_path, r.jobseeker_id
        FROM resumes r
        JOIN jobseekers js ON r.jobseeker_id = js.id
        WHERE r.id = ? AND js.user_id = ?
      `, [resumeId, userId]);

      if (!resume) {
        throw new Error('Resume not found or access denied');
      }

      // Delete file
      if (fs.existsSync(resume.file_path)) {
        fs.unlinkSync(resume.file_path);
      }

      // Delete database record
      await database.run('DELETE FROM resumes WHERE id = ?', [resumeId]);

      return true;
    } catch (error) {
      console.error('Error deleting resume:', error);
      throw error;
    }
  }
}

module.exports = new ResumeGenerator();
