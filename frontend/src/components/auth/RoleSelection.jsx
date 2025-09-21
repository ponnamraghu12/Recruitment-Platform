import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './RoleSelection.css';

const RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (!selectedRole) {
      alert('Please select a role to continue');
      return;
    }

    setLoading(true);
    try {
      // Store role preference and navigate to registration
      sessionStorage.setItem('selectedRole', selectedRole);
      navigate('/register', { state: { role: selectedRole } });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="role-selection-container">
      <div className="role-selection-card">
        <div className="role-selection-header">
          <h1>Choose Your Path</h1>
          <p>Select your role to get started with the platform</p>
        </div>

        <div className="role-options">
          <div 
            className={`role-card ${selectedRole === 'jobseeker' ? 'selected' : ''}`}
            onClick={() => handleRoleSelect('jobseeker')}
          >
            <div className="role-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="8.5" cy="7" r="4"/>
                <path d="M20 8v6"/>
                <path d="M23 11h-6"/>
              </svg>
            </div>
            <div className="role-content">
              <h3>Job Seeker</h3>
              <p>Create ATS-friendly resumes, build your profile, and get discovered by recruiters</p>
              <ul className="role-features">
                <li>AI-powered resume builder</li>
                <li>Interactive profile creation</li>
                <li>ATS optimization</li>
                <li>Skills assessment</li>
              </ul>
            </div>
            <div className="role-check">
              {selectedRole === 'jobseeker' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              )}
            </div>
          </div>

          <div 
            className={`role-card ${selectedRole === 'recruiter' ? 'selected' : ''}`}
            onClick={() => handleRoleSelect('recruiter')}
          >
            <div className="role-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <div className="role-content">
              <h3>Recruiter</h3>
              <p>Find qualified candidates, search profiles, and access data-driven insights</p>
              <ul className="role-features">
                <li>Advanced candidate search</li>
                <li>Profile analytics</li>
                <li>Readiness scoring</li>
                <li>Job fit predictions</li>
              </ul>
            </div>
            <div className="role-check">
              {selectedRole === 'recruiter' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20,6 9,17 4,12"/>
                </svg>
              )}
            </div>
          </div>
        </div>

        <div className="role-selection-actions">
          <button 
            onClick={handleContinue}
            disabled={!selectedRole || loading}
            className="continue-btn"
          >
            {loading ? 'Loading...' : 'Continue'}
          </button>
          
          <p className="signin-link">
            Already have an account? 
            <button onClick={() => navigate('/login')} className="link-btn">
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
