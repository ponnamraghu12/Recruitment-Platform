// Phase-1 RAGHU.P 09/09/2025
const bcrypt = require('bcryptjs');
const db = require('../config/database');

const recruiterController = {
  // Get recruiter profile
  getProfile: async (req, res) => {
    try {
      const recruiterId = req.user.id;
      
      const query = `
        SELECT u.id, u.email, u.role, u.created_at,
               r.company_name, r.full_name, r.position, r.phone,
               r.company_size, r.industry, r.location, r.created_at as profile_created
        FROM users u
        JOIN recruiters r ON u.id = r.user_id
        WHERE u.id = ? AND u.role = 'recruiter'
      `;
      
      const [rows] = await db.execute(query, [recruiterId]);
      
      if (rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Recruiter profile not found' 
        });
      }
      
      res.json({
        success: true,
        data: rows[0]
      });
    } catch (error) {
      console.error('Get recruiter profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching profile'
      });
    }
  },

  // Update recruiter profile
  updateProfile: async (req, res) => {
    try {
      const recruiterId = req.user.id;
      const {
        company_name,
        full_name,
        position,
        phone,
        company_size,
        industry,
        location
      } = req.body;

      const updateQuery = `
        UPDATE recruiters 
        SET company_name = ?, full_name = ?, position = ?, phone = ?,
            company_size = ?, industry = ?, location = ?, updated_at = NOW()
        WHERE user_id = ?
      `;

      await db.execute(updateQuery, [
        company_name,
        full_name,
        position,
        phone,
        company_size,
        industry,
        location,
        recruiterId
      ]);

      res.json({
        success: true,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      console.error('Update recruiter profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while updating profile'
      });
    }
  },

  // Search job seekers
  searchCandidates: async (req, res) => {
    try {
      const {
        skills = '',
        location = '',
        experience_min = 0,
        experience_max = 50,
        limit = 20,
        offset = 0
      } = req.query;

      let query = `
        SELECT u.id, js.full_name, js.location, js.skills, 
               js.experience_years, js.summary, js.profile_completeness,
               js.updated_at, u.created_at
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.role = 'jobseeker' AND js.profile_completeness > 30
      `;
      
      const queryParams = [];

      // Add skills filter
      if (skills) {
        const skillsArray = skills.split(',').map(skill => skill.trim().toLowerCase());
        const skillsConditions = skillsArray.map(() => 'LOWER(js.skills) LIKE ?').join(' OR ');
        query += ` AND (${skillsConditions})`;
        skillsArray.forEach(skill => {
          queryParams.push(`%${skill}%`);
        });
      }

      // Add location filter
      if (location) {
        query += ` AND LOWER(js.location) LIKE ?`;
        queryParams.push(`%${location.toLowerCase()}%`);
      }

      // Add experience filter
      query += ` AND js.experience_years >= ? AND js.experience_years <= ?`;
      queryParams.push(parseInt(experience_min), parseInt(experience_max));

      // Add ordering and pagination
      query += ` ORDER BY js.profile_completeness DESC, js.updated_at DESC LIMIT ? OFFSET ?`;
      queryParams.push(parseInt(limit), parseInt(offset));

      const [candidates] = await db.execute(query, queryParams);

      // Parse skills JSON for each candidate
      const parsedCandidates = candidates.map(candidate => ({
        ...candidate,
        skills: candidate.skills ? JSON.parse(candidate.skills) : []
      }));

      // Get total count for pagination
      let countQuery = `
        SELECT COUNT(*) as total
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.role = 'jobseeker' AND js.profile_completeness > 30
      `;
      
      const countParams = [];

      // Add same filters to count query
      if (skills) {
        const skillsArray = skills.split(',').map(skill => skill.trim().toLowerCase());
        const skillsConditions = skillsArray.map(() => 'LOWER(js.skills) LIKE ?').join(' OR ');
        countQuery += ` AND (${skillsConditions})`;
        skillsArray.forEach(skill => {
          countParams.push(`%${skill}%`);
        });
      }

      if (location) {
        countQuery += ` AND LOWER(js.location) LIKE ?`;
        countParams.push(`%${location.toLowerCase()}%`);
      }

      countQuery += ` AND js.experience_years >= ? AND js.experience_years <= ?`;
      countParams.push(parseInt(experience_min), parseInt(experience_max));

      const [countResult] = await db.execute(countQuery, countParams);
      const total = countResult[0].total;

      res.json({
        success: true,
        data: {
          candidates: parsedCandidates,
          pagination: {
            total,
            limit: parseInt(limit),
            offset: parseInt(offset),
            hasMore: parseInt(offset) + parseInt(limit) < total
          }
        }
      });
    } catch (error) {
      console.error('Search candidates error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while searching candidates'
      });
    }
  },

  // Get candidate details
  getCandidateDetails: async (req, res) => {
    try {
      const { candidateId } = req.params;

      const query = `
        SELECT u.id, u.email, u.created_at,
               js.full_name, js.phone, js.location, js.skills, 
               js.experience_years, js.education, js.certifications,
               js.summary, js.profile_completeness, js.updated_at
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.id = ? AND u.role = 'jobseeker'
      `;
      
      const [rows] = await db.execute(query, [candidateId]);
      
      if (rows.length === 0) {
        return res.status(404).json({ 
          success: false, 
          message: 'Candidate not found' 
        });
      }
      
      const candidate = rows[0];
      
      // Parse JSON fields
      candidate.skills = candidate.skills ? JSON.parse(candidate.skills) : [];
      candidate.education = candidate.education ? JSON.parse(candidate.education) : [];
      candidate.certifications = candidate.certifications ? JSON.parse(candidate.certifications) : [];

      // Get candidate's resumes
      const resumesQuery = `
        SELECT id, title, created_at, file_path
        FROM resumes 
        WHERE jobseeker_id = ?
        ORDER BY created_at DESC
      `;
      const [resumes] = await db.execute(resumesQuery, [candidateId]);

      candidate.resumes = resumes;

      res.json({
        success: true,
        data: candidate
      });
    } catch (error) {
      console.error('Get candidate details error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching candidate details'
      });
    }
  },

  // Get recruiter dashboard data
  getDashboard: async (req, res) => {
    try {
      const recruiterId = req.user.id;
      
      // Get total candidates count
      const totalCandidatesQuery = `
        SELECT COUNT(*) as total_candidates
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.role = 'jobseeker' AND js.profile_completeness > 30
      `;
      const [totalResult] = await db.execute(totalCandidatesQuery);
      
      // Get new candidates this week
      const newCandidatesQuery = `
        SELECT COUNT(*) as new_candidates
        FROM users u
        JOIN jobseekers js ON u.id = js.user_id
        WHERE u.role = 'jobseeker' 
        AND js.profile_completeness > 30
        AND u.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      `;
      const [newResult] = await db.execute(newCandidatesQuery);

      // Get top skills
      const topSkillsQuery = `
        SELECT js.skills
        FROM jobseekers js
        JOIN users u ON js.user_id = u.id
        WHERE u.role = 'jobseeker' AND js.skills IS NOT NULL
      `;
      const [skillsResult] = await db.execute(topSkillsQuery);
      
      // Process skills data
      const skillsMap = {};
      skillsResult.forEach(row => {
        if (row.skills) {
          try {
            const skills = JSON.parse(row.skills);
            skills.forEach(skill => {
              skillsMap[skill.toLowerCase()] = (skillsMap[skill.toLowerCase()] || 0) + 1;
            });
          } catch (e) {
            // Skip invalid JSON
          }
        }
      });

      const topSkills = Object.entries(skillsMap)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count }));

      const dashboardData = {
        total_candidates: totalResult[0].total_candidates,
        new_candidates: newResult[0].new_candidates,
        top_skills: topSkills
      };

      res.json({
        success: true,
        data: dashboardData
      });
    } catch (error) {
      console.error('Get recruiter dashboard error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error while fetching dashboard data'
      });
    }
  }
};

module.exports = recruiterController;
