// Phase-1 RAGHU.P 13/09/2025
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');

const jobseekerController = {
  // Get jobseeker profile
  getProfile: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      
      const query = `
        SELECT u.id, u.email, u.role, u.created_at,
               js.full_name, js.phone, js.location, js.skills, 
               js.experience_years, js.education, js.certifications,
               js.summary, js.profile_completeness, js.updated_at
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.id = ? AND u.role = 'jobseeker'
      `;
      
      const [rows] = await db.execute(query, [jobseekerId]);
      
      if (rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Jobseeker profile not found' 
        });
      }
      
      const profile = rows[0];
      
      // Parse JSON fields
      profile.skills = profile.skills ? JSON.parse(profile.skills) : [];
      profile.education = profile.education ? JSON.parse(profile.education) : [];
      profile.certifications = profile.certifications ? JSON.parse(profile.certifications) : [];
      
      res.json({
        success: true,
        data: profile
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching profile'
      });
    }
  },

  // Update jobseeker profile
  updateProfile: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      const {
        full_name,
        phone,
        location,
        skills,
        experience_years,
        education,
        certifications,
        summary
      } = req.body;

      // Calculate profile completeness
      const completenessFields = [
        full_name, phone, location, skills?.length > 0,
        experience_years !== undefined, education?.length > 0,
        summary
      ];
      const completedFields = completenessFields.filter(Boolean).length;
      const profile_completeness = Math.round((completedFields / completenessFields.length) * 100);

      const updateQuery = `
        UPDATE jobseekers 
        SET full_name = ?, phone = ?, location = ?, skills = ?, 
            experience_years = ?, education = ?, certifications = ?,
            summary = ?, profile_completeness = ?, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.execute(updateQuery, [
        full_name,
        phone,
        location,
        JSON.stringify(skills || []),
        experience_years,
        JSON.stringify(education || []),
        JSON.stringify(certifications || []),
        summary,
        profile_completeness,
        jobseekerId
      ]);

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          profile_completeness
        }
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while updating profile'
      });
    }
  },

  // Get jobseeker dashboard data
  getDashboard: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      
      // Get profile completeness
      const profileQuery = `
        SELECT profile_completeness, updated_at
        FROM jobseekers 
        WHERE user_id = ?
      `;
      const [profileRows] = await db.execute(profileQuery, [jobseekerId]);
      
      // Get resume count
      const resumeQuery = `
        SELECT COUNT(*) as resume_count
        FROM resumes 
        WHERE jobseeker_id = ?
      `;
      const [resumeRows] = await db.execute(resumeQuery, [jobseekerId]);
      
      // Get recent resumes
      const recentResumesQuery = `
        SELECT id, title, created_at, file_path
        FROM resumes 
        WHERE jobseeker_id = ?
        ORDER BY created_at DESC
        LIMIT 5
      `;
      const [recentResumes] = await db.execute(recentResumesQuery, [jobseekerId]);

      const dashboardData = {
        profile_completeness: profileRows[0]?.profile_completeness || 0,
        last_updated: profileRows[0]?.updated_at,
        resume_count: resumeRows[0]?.resume_count || 0,
        recent_resumes: recentResumes
      };

      res.json({
        success: true,
        data: dashboardData
      });
    } catch (error) {
      console.error('Get dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching dashboard data'
      });
    }
  },

  // Process chatbot conversation
  processChatbotData: async (req, res) => {
    try {
      const jobseekerId = req.user.id;
      const { chatbotData } = req.body;

      if (!chatbotData) {
        return res.status(400).json({
          success: false,
          message: 'Chatbot data is required'
        });
      }

      // Extract data from chatbot responses
      const profileData = {
        full_name: chatbotData.full_name || '',
        phone: chatbotData.phone || '',
        location: chatbotData.location || '',
        skills: chatbotData.skills || [],
        experience_years: chatbotData.experience_years || 0,
        education: chatbotData.education || [],
        certifications: chatbotData.certifications || [],
        summary: chatbotData.summary || ''
      };

      // Calculate profile completeness
      const completenessFields = [
        profileData.full_name, 
        profileData.phone, 
        profileData.location, 
        profileData.skills.length > 0,
        profileData.experience_years !== undefined, 
        profileData.education.length > 0,
        profileData.summary
      ];
      const completedFields = completenessFields.filter(Boolean).length;
      const profile_completeness = Math.round((completedFields / completenessFields.length) * 100);

      // Update or insert jobseeker profile
      const upsertQuery = `
        INSERT INTO jobseekers (
          user_id, full_name, phone, location, skills, 
          experience_years, education, certifications, summary, 
          profile_completeness, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          full_name = VALUES(full_name),
          phone = VALUES(phone),
          location = VALUES(location),
          skills = VALUES(skills),
          experience_years = VALUES(experience_years),
          education = VALUES(education),
          certifications = VALUES(certifications),
          summary = VALUES(summary),
          profile_completeness = VALUES(profile_completeness),
          updated_at = NOW()
      `;

      await db.execute(upsertQuery, [
        jobseekerId,
        profileData.full_name,
        profileData.phone,
        profileData.location,
        JSON.stringify(profileData.skills),
        profileData.experience_years,
        JSON.stringify(profileData.education),
        JSON.stringify(profileData.certifications),
        profileData.summary,
        profile_completeness
      ]);

      res.json({
        success: true,
        message: 'Profile created/updated successfully from chatbot data',
        data: {
          profile_completeness
        }
      });
    } catch (error) {
      console.error('Process chatbot data error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while processing chatbot data'
      });
    }
  }
};

module.exports = jobseekerController;
