 // src/routes/recruiter.js
const express = require('express');
const auth = require('../middleware/auth');
const { database } = require('../config/database');

const router = express.Router();

// All routes require authentication and recruiter role
router.use(auth);

router.use((req, res, next) => {
  if (req.user.role !== 'recruiter') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Recruiter role required.'
    });
  }
  next();
});

// Get recruiter profile
router.get('/profile', async (req, res) => {
  try {
    const profile = await database.get(`
      SELECT company_name, first_name, last_name, phone, company_website,
             company_size, industry
      FROM recruiters WHERE user_id = ?
    `, [req.user.userId]);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter profile not found'
      });
    }

    res.json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('Get recruiter profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
});

// Update recruiter profile
router.put('/profile', async (req, res) => {
  try {
    const {
      company_name, first_name, last_name, phone, 
      company_website, company_size, industry
    } = req.body;

    await database.run(`
      UPDATE recruiters SET
        company_name = ?, first_name = ?, last_name = ?, phone = ?,
        company_website = ?, company_size = ?, industry = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `, [
      company_name || '', first_name || '', last_name || '', phone || '',
      company_website || '', company_size || '', industry || '',
      req.user.userId
    ]);

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update recruiter profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Search candidates
router.get('/candidates', async (req, res) => {
  try {
    const { 
      skills, 
      location, 
      experience_level,
      page = 1, 
      limit = 10 
    } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = ['js.profile_completed = 1'];
    let params = [];

    // Build search conditions
    if (skills) {
      whereConditions.push("js.skills LIKE ?");
      params.push(`%${skills}%`);
    }

    if (location) {
      whereConditions.push("js.location LIKE ?");
      params.push(`%${location}%`);
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // Get candidates
    const candidates = await database.all(`
      SELECT 
        js.user_id,
        js.first_name,
        js.last_name,
        js.location,
        js.summary,
        js.skills,
        js.experience,
        u.email,
        COUNT(r.id) as resume_count
      FROM jobseekers js
      JOIN users u ON js.user_id = u.id
      LEFT JOIN resumes r ON js.id = r.jobseeker_id
      ${whereClause}
      GROUP BY js.user_id
      ORDER BY js.updated_at DESC
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), parseInt(offset)]);

    // Parse JSON fields
    const parsedCandidates = candidates.map(candidate => ({
      ...candidate,
      skills: candidate.skills ? JSON.parse(candidate.skills) : [],
      experience: candidate.experience ? JSON.parse(candidate.experience) : []
    }));

    // Get total count
    const countResult = await database.get(`
      SELECT COUNT(*) as total
      FROM jobseekers js
      ${whereClause}
    `, params);

    res.json({
      success: true,
      data: {
        candidates: parsedCandidates,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(countResult.total / limit),
          totalCandidates: countResult.total,
          hasNext: offset + candidates.length < countResult.total,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Search candidates error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search candidates'
    });
  }
});

// Get candidate profile by ID
router.get('/candidates/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    const candidate = await database.get(`
      SELECT 
        js.first_name, js.last_name, js.phone, js.location,
        js.linkedin_url, js.github_url, js.portfolio_url,
        js.summary, js.skills, js.experience, js.education, js.certifications,
        u.email, u.created_at as member_since
      FROM jobseekers js
      JOIN users u ON js.user_id = u.id
      WHERE js.user_id = ? AND js.profile_completed = 1
    `, [userId]);

    if (!candidate) {
      return res.status(404).json({
        success: false,
        message: 'Candidate not found or profile not completed'
      });
    }

    // Parse JSON fields
    const parsedCandidate = {
      ...candidate,
      skills: candidate.skills ? JSON.parse(candidate.skills) : [],
      experience: candidate.experience ? JSON.parse(candidate.experience) : [],
      education: candidate.education ? JSON.parse(candidate.education) : [],
      certifications: candidate.certifications ? JSON.parse(candidate.certifications) : []
    };

    // Get candidate's resumes
    const resumes = await database.all(`
      SELECT r.id, r.title, r.filename, r.template_type, r.created_at
      FROM resumes r
      JOIN jobseekers js ON r.jobseeker_id = js.id
      WHERE js.user_id = ?
      ORDER BY r.created_at DESC
    `, [userId]);

    res.json({
      success: true,
      data: {
        candidate: parsedCandidate,
        resumes
      }
    });

  } catch (error) {
    console.error('Get candidate error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get candidate profile'
    });
  }
});

module.exports = router;
