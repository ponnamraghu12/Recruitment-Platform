 
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const jobseekerRoutes = require('./routes/jobseeker');
const recruiterRoutes = require('./routes/recruiter');
const resumeRoutes = require('./routes/resume');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobseeker', jobseekerRoutes);
app.use('/api/recruiter', recruiterRoutes);
app.use('/api/resume', resumeRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Job Platform API is running!',
    timestamp: new Date().toISOString()
  });
});

// API Documentation endpoint
app.get('/api/docs', (req, res) => {
  res.json({
    message: 'Job Platform API Documentation',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'User login',
        'GET /api/auth/me': 'Get current user profile'
      },
      jobseeker: {
        'GET /api/jobseeker/profile': 'Get jobseeker profile',
        'PUT /api/jobseeker/profile': 'Update jobseeker profile',
        'POST /api/jobseeker/chatbot': 'Interact with profile collection chatbot'
      },
      recruiter: {
        'GET /api/recruiter/candidates': 'Search candidates',
        'GET /api/recruiter/candidates/:id': 'Get candidate profile'
      },
      resume: {
        'POST /api/resume/generate': 'Generate ATS-friendly resume',
        'GET /api/resume/:id': 'Get resume by ID',
        'GET /api/resume/user/:userId': 'Get user resumes'
      }
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global Error:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

module.exports = app;