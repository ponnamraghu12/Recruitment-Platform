 // src/routes/resume.js
const express = require('express');
const path = require('path');
const auth = require('../middleware/auth');
const resumeGenerator = require('../services/resumeGenerator');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Generate new resume
router.post('/generate', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const { templateType = 'standard' } = req.body;

    if (!['standard', 'modern', 'minimal'].includes(templateType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid template type'
      });
    }

    const result = await resumeGenerator.generateResume(req.user.userId, templateType);

    res.json({
      success: true,
      message: 'Resume generated successfully',
      data: result
    });

  } catch (error) {
    console.error('Resume generation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate resume'
    });
  }
});

// Get resume by ID
router.get('/:id', async (req, res) => {
  try {
    const resumeId = req.params.id;
    const resume = await resumeGenerator.getResumeById(resumeId);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      data: resume
    });

  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resume'
    });
  }
});

// Download resume file
router.get('/download/:id', async (req, res) => {
  try {
    const resumeId = req.params.id;
    const resume = await resumeGenerator.getResumeById(resumeId);

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    res.download(resume.file_path, resume.filename, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({
          success: false,
          message: 'Failed to download resume'
        });
      }
    });

  } catch (error) {
    console.error('Download resume error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download resume'
    });
  }
});

// Get user's resumes
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    
    // Users can only access their own resumes, recruiters can access any
    if (req.user.role === 'jobseeker' && req.user.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const resumes = await resumeGenerator.getUserResumes(userId);

    res.json({
      success: true,
      data: resumes
    });

  } catch (error) {
    console.error('Get user resumes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get resumes'
    });
  }
});

// Delete resume
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Jobseeker role required.'
      });
    }

    const resumeId = req.params.id;
    await resumeGenerator.deleteResume(resumeId, req.user.userId);

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete resume'
    });
  }
});

module.exports = router;

// ================================
