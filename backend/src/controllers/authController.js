// Phase-1 RAGHU.P 13/09/2025
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { database } = require('../config/database');
const { registerValidation, loginValidation } = require('../middleware/validation');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      // Validate input
      const { error } = registerValidation(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const { email, password, role, ...profileData } = req.body;

      // Check if user already exists
      const existingUser = await database.get(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const userResult = await database.run(
        'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
        [email, hashedPassword, role]
      );

      const userId = userResult.id;

      // Create role-specific profile
      if (role === 'jobseeker') {
        await database.run(`
          INSERT INTO jobseekers (user_id, first_name, last_name, phone)
          VALUES (?, ?, ?, ?)
        `, [userId, profileData.firstName || '', profileData.lastName || '', profileData.phone || '']);
      } else if (role === 'recruiter') {
        await database.run(`
          INSERT INTO recruiters (user_id, company_name, first_name, last_name, phone)
          VALUES (?, ?, ?, ?, ?)
        `, [userId, profileData.companyName || '', profileData.firstName || '', profileData.lastName || '', profileData.phone || '']);
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId, email, role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: userId,
            email,
            role
          },
          token
        }
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Registration failed'
      });
    }
  }

  // User login
  async login(req, res) {
    try {
      // Validate input
      const { error } = loginValidation(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const { email, password } = req.body;

      // Find user
      const user = await database.get(
        'SELECT id, email, password, role FROM users WHERE email = ?',
        [email]
      );

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role
          },
          token
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Login failed'
      });
    }
  }

  // Get current user profile
  async getProfile(req, res) {
    try {
      const userId = req.user.userId;
      const role = req.user.role;

      // Get user basic info
      const user = await database.get(
        'SELECT id, email, role, created_at FROM users WHERE id = ?',
        [userId]
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let profileData = {};

      // Get role-specific profile data
      if (role === 'jobseeker') {
        const jobseeker = await database.get(`
          SELECT first_name, last_name, phone, location, linkedin_url, github_url,
                 portfolio_url, summary, skills, experience, education, 
                 certifications, profile_completed
          FROM jobseekers WHERE user_id = ?
        `, [userId]);

        if (jobseeker) {
          profileData = {
            ...jobseeker,
            skills: jobseeker.skills ? JSON.parse(jobseeker.skills) : [],
            experience: jobseeker.experience ? JSON.parse(jobseeker.experience) : [],
            education: jobseeker.education ? JSON.parse(jobseeker.education) : [],
            certifications: jobseeker.certifications ? JSON.parse(jobseeker.certifications) : []
          };
        }
      } else if (role === 'recruiter') {
        const recruiter = await database.get(`
          SELECT company_name, first_name, last_name, phone, company_website,
                 company_size, industry
          FROM recruiters WHERE user_id = ?
        `, [userId]);

        profileData = recruiter || {};
      }

      res.json({
        success: true,
        data: {
          ...user,
          profile: profileData
        }
      });

    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user profile'
      });
    }
  }
}

module.exports = new AuthController();
