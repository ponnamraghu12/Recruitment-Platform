const express = require('express');
const auth = require('../middleware/auth');
const chatbotService = require('../services/chatbotService');
const { database } = require('../config/database');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get jobseeker profile
router.get('/profile', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const profile = await database.get(`
      SELECT first_name, last_name, phone, location, linkedin_url, github_url,
             portfolio_url, summary, skills, experience, education, 
             certifications, profile_completed
      FROM jobseekers WHERE user_id = ?
    `, [req.user.userId]);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    // Parse JSON fields
    const parsedProfile = {
      ...profile,
      skills: profile.skills ? JSON.parse(profile.skills) : [],
      experience: profile.experience ? JSON.parse(profile.experience) : [],
      education: profile.education ? JSON.parse(profile.education) : [],
      certifications: profile.certifications ? JSON.parse(profile.certifications) : []
    };

    res.json({
      success: true,
      data: parsedProfile
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
});

// Update jobseeker profile
router.put('/profile', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const {
      first_name, last_name, phone, location, linkedin_url, 
      github_url, portfolio_url, summary, skills, experience, 
      education, certifications
    } = req.body;

    await database.run(`
      UPDATE jobseekers SET
        first_name = ?, last_name = ?, phone = ?, location = ?,
        linkedin_url = ?, github_url = ?, portfolio_url = ?,
        summary = ?, skills = ?, experience = ?, education = ?,
        certifications = ?, profile_completed = 1, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `, [
      first_name || '', last_name || '', phone || '', location || '',
      linkedin_url || '', github_url || '', portfolio_url || '',
      summary || '',
      JSON.stringify(skills || []),
      JSON.stringify(experience || []),
      JSON.stringify(education || []),
      JSON.stringify(certifications || []),
      req.user.userId
    ]);

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// Chatbot interaction
router.post('/chatbot', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    const response = await chatbotService.handleMessage(req.user.userId, message);

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({
      success: false,
      message: 'Chatbot service error'
    });
  }
});

// Reset chatbot conversation
router.post('/chatbot/reset', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const response = chatbotService.resetConversation(req.user.userId);

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('Reset chatbot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset conversation'
    });
  }
});

// Get chatbot help
router.get('/chatbot/help', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const state = chatbotService.getConversationState(req.user.userId);
    const currentStep = state ? state.currentStep : 'greeting';
    const helpMessage = chatbotService.getHelpMessage(currentStep);

    res.json({
      success: true,
      data: {
        message: helpMessage,
        currentStep
      }
    });

  } catch (error) {
    console.error('Chatbot help error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get help'
    });
  }
});

module.exports = router;
