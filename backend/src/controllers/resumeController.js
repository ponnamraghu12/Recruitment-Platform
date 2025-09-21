const path = require('path');
const fs = require('fs').promises;
const db = require('../config/database');
const resumeGenerator = require('../services/resumeGenerator');
const pdfService = require('../services/pdfService');

const resumeController = {
  // Generate ATS-friendly resume
  generateResume: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      const { title, template = 'modern', customData } = req.body;

      // Get jobseeker profile data
      const profileQuery = `
        SELECT js.full_name, js.phone, js.location, js.skills, 
               js.experience_years, js.education, js.certifications,
               js.summary, u.email
        FROM jobseekers js
        JOIN users u ON js.user_id = u.id
        WHERE js.user_id = ?
      `;
      
      const [profileRows] = await db.execute(profileQuery, [jobseekerId]);
      
      if (profileRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Profile not found. Please complete your profile first.'
        });
      }

      const profileData = profileRows[0];
      
      // Parse JSON fields
      profileData.skills = profileData.skills ? JSON.parse(profileData.skills) : [];
      profileData.education = profileData.education ? JSON.parse(profileData.education) : [];
      profileData.certifications = profileData.certifications ? JSON.parse(profileData.certifications) : [];

      // Merge with custom data if provided
      const resumeData = customData ? { ...profileData, ...customData } : profileData;

      // Generate resume HTML
      const resumeHtml = await resumeGenerator.generateResumeHTML(resumeData, template);
      
      // Generate PDF
      const fileName = `resume_${jobseekerId}_${Date.now()}.pdf`;
      const filePath = path.join('uploads', 'resumes', fileName);
      
      // Ensure directory exists
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      
      await pdfService.generatePDF(resumeHtml, filePath);

      // Save resume record to database
      const insertQuery = `
        INSERT INTO resumes (jobseeker_id, title, template, file_path, data, created_at)
        VALUES (?, ?, ?, ?, ?, NOW())
      `;

      const [result] = await db.execute(insertQuery, [
        jobseekerId,
        title || `Resume - ${new Date().toLocaleDateString()}`,
        template,
        filePath,
        JSON.stringify(resumeData)
      ]);

      res.json({
        success: true,
        message: 'Resume generated successfully',
        data: {
          id: result.insertId,
          title: title || `Resume - ${new Date().toLocaleDateString()}`,
          file_path: filePath,
          download_url: `/api/resume/download/${result.insertId}`
        }
      });
    } catch (error) {
      console.error('Generate resume error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while generating resume'
      });
    }
  },

  // Get user's resumes
  getUserResumes: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      
      const query = `
        SELECT id, title, template, file_path, created_at
        FROM resumes 
        WHERE jobseeker_id = ?
        ORDER BY created_at DESC
      `;
      
      const [resumes] = await db.execute(query, [jobseekerId]);
      
      res.json({
        success: true,
        data: resumes.map(resume => ({
          ...resume,
          download_url: `/api/resume/download/${resume.id}`
        }))
      });
    } catch (error) {
      console.error('Get user resumes error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching resumes'
      });
    }
  },

  // Download resume
  downloadResume: async (req, res) => {
    try {
      const { resumeId } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      let query;
      let queryParams;

      if (userRole === 'jobseeker') {
        // Jobseekers can only download their own resumes
        query = `
          SELECT id, title, file_path, created_at
          FROM resumes 
          WHERE id = ? AND jobseeker_id = ?
        `;
        queryParams = [resumeId, userId];
      } else if (userRole === 'recruiter') {
        // Recruiters can download any resume
        query = `
          SELECT id, title, file_path, created_at
          FROM resumes 
          WHERE id = ?
        `;
        queryParams = [resumeId];
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
      
      const [rows] = await db.execute(query, queryParams);
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }

      const resume = rows[0];
      const filePath = resume.file_path;

      try {
        await fs.access(filePath);
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.pdf"`);
        
        const fileBuffer = await fs.readFile(filePath);
        res.send(fileBuffer);
      } catch (fileError) {
        console.error('File access error:', fileError);
        res.status(404).json({
          success: false,
          message: 'Resume file not found'
        });
      }
    } catch (error) {
      console.error('Download resume error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while downloading resume'
      });
    }
  },

  // Delete resume
  deleteResume: async (req, res) => {
    try {
      const { resumeId } = req.params;
      const jobseekerId = req.user.id;

      // Get resume info
      const selectQuery = `
        SELECT id, file_path
        FROM resumes 
        WHERE id = ? AND jobseeker_id = ?
      `;
      
      const [rows] = await db.execute(selectQuery, [resumeId, jobseekerId]);
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }

      const resume = rows[0];
      
      // Delete file
      try {
        await fs.unlink(resume.file_path);
      } catch (fileError) {
        console.error('File deletion error:', fileError);
        // Continue with database deletion even if file deletion fails
      }

      // Delete database record
      const deleteQuery = `DELETE FROM resumes WHERE id = ? AND jobseeker_id = ?`;
      await db.execute(deleteQuery, [resumeId, jobseekerId]);

      res.json({
        success: true,
        message: 'Resume deleted successfully'
      });
    } catch (error) {
      console.error('Delete resume error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while deleting resume'
      });
    }
  },

  // Get resume preview (HTML)
  previewResume: async (req, res) => {
    try {
      const { resumeId } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      let query;
      let queryParams;

      if (userRole === 'jobseeker') {
        query = `
          SELECT data, template
          FROM resumes 
          WHERE id = ? AND jobseeker_id = ?
        `;
        queryParams = [resumeId, userId];
      } else if (userRole === 'recruiter') {
        query = `
          SELECT data, template
          FROM resumes 
          WHERE id = ?
        `;
        queryParams = [resumeId];
      } else {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
      
      const [rows] = await db.execute(query, queryParams);
      
      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Resume not found'
        });
      }

      const resume = rows[0];
      const resumeData = JSON.parse(resume.data);
      
      // Generate HTML preview
      const resumeHtml = await resumeGenerator.generateResumeHTML(resumeData, resume.template);
      
      res.setHeader('Content-Type', 'text/html');
      res.send(resumeHtml);
    } catch (error) {
      console.error('Preview resume error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while generating preview'
      });
    }
  },

  // Get available resume templates
  getTemplates: async (req, res) => {
    try {
      const templates = [
        {
          id: 'modern',
          name: 'Modern ATS',
          description: 'Clean, modern design optimized for ATS systems',
          preview: '/api/resume/template-preview/modern'
        },
        {
          id: 'classic',
          name: 'Classic Professional',
          description: 'Traditional professional layout',
          preview: '/api/resume/template-preview/classic'
        },
        {
          id: 'minimal',
          name: 'Minimal',
          description: 'Simple, clean design with focus on content',
          preview: '/api/resume/template-preview/minimal'
        }
      ];

      res.json({
        success: true,
        data: templates
      });
    } catch (error) {
      console.error('Get templates error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching templates'
      });
    }
  }
};

module.exports = resumeController;
