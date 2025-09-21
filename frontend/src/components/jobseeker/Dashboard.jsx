import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
// import { jobseekerService } from '../../services/jobseekerService';
import jobseekerService from "../../services/jobseekerService";

import Loader from '../common/Loader';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    profileViews: 0,
    resumesCreated: 0,
    profileCompleteness: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch profile data
      const profileResponse = await jobseekerService.getProfile();
      if (profileResponse.data) {
        setProfile(profileResponse.data);
        calculateProfileCompleteness(profileResponse.data);
      }

      // Fetch resumes
      const resumesResponse = await jobseekerService.getResumes();
      if (resumesResponse.data) {
        setResumes(resumesResponse.data);
        setStats(prev => ({ ...prev, resumesCreated: resumesResponse.data.length }));
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProfileCompleteness = (profile) => {
    const requiredFields = ['skills', 'experience', 'education', 'phone', 'location'];
    let completedFields = 0;
    
    requiredFields.forEach(field => {
      if (profile[field] && profile[field].length > 0) {
        completedFields++;
      }
    });

    const completeness = Math.round((completedFields / requiredFields.length) * 100);
    setStats(prev => ({ ...prev, profileCompleteness: completeness }));
  };

  const getQuickActions = () => [
    {
      title: 'Complete Profile',
      description: 'Add missing information to improve your profile',
      action: 'profile',
      urgent: stats.profileCompleteness < 80,
      icon: 'user'
    },
    {
      title: 'Create Resume',
      description: 'Build an ATS-friendly resume',
      action: 'resume',
      urgent: resumes.length === 0,
      icon: 'file'
    },
    {
      title: 'Update Skills',
      description: 'Keep your skills current and relevant',
      action: 'skills',
      urgent: false,
      icon: 'star'
    }
  ];

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name || 'Job Seeker'}!</h1>
        <p>Track your progress and manage your job search</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon profile-views">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{stats.profileViews}</h3>
            <p>Profile Views</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon resumes-created">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{stats.resumesCreated}</h3>
            <p>Resumes Created</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon profile-completeness">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12,6 12,12 16,14"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{stats.profileCompleteness}%</h3>
            <p>Profile Complete</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          {getQuickActions().map((action, index) => (
            <div key={index} className={`action-card ${action.urgent ? 'urgent' : ''}`}>
              <div className="action-header">
                <div className="action-icon">
                  {action.icon === 'user' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  )}
                  {action.icon === 'file' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14,2 14,8 20,8"/>
                    </svg>
                  )}
                  {action.icon === 'star' && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
                    </svg>
                  )}
                </div>
                {action.urgent && <span className="urgent-badge">!</span>}
              </div>
              <div className="action-content">
                <h3>{action.title}</h3>
                <p>{action.description}</p>
                <button 
                  className="action-btn"
                  onClick={() => {
                    if (action.action === 'profile') window.location.href = '/jobseeker/profile';
                    if (action.action === 'resume') window.location.href = '/jobseeker/resume-builder';
                    if (action.action === 'skills') window.location.href = '/jobseeker/profile#skills';
                  }}
                >
                  {action.urgent ? 'Complete Now' : 'Get Started'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Resumes */}
      <div className="recent-resumes">
        <h2>Your Resumes</h2>
        {resumes.length > 0 ? (
          <div className="resumes-grid">
            {resumes.slice(0, 3).map((resume) => (
              <div key={resume.id} className="resume-card">
                <div className="resume-preview">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14,2 14,8 20,8"/>
                  </svg>
                </div>
                <div className="resume-info">
                  <h3>{resume.title}</h3>
                  <p>Created: {new Date(resume.createdAt).toLocaleDateString()}</p>
                  <div className="resume-actions">
                    <button className="btn-secondary">Edit</button>
                    <button className="btn-primary">Download</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14,2 14,8 20,8"/>
            </svg>
            <h3>No resumes yet</h3>
            <p>Create your first ATS-friendly resume to get started</p>
            <button 
              className="btn-primary"
              onClick={() => window.location.href = '/jobseeker/resume-builder'}
            >
              Create Resume
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
