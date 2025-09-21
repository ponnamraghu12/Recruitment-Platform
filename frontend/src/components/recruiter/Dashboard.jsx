import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import recruiterService from '../../services/recruiterService';
import Loader from '../common/Loader';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCandidates: 0,
    recentProfiles: 0,
    savedCandidates: 0
  });
  const [recentCandidates, setRecentCandidates] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load dashboard statistics
      const statsResponse = await recruiterService.getDashboardStats();
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }

      // Load recent candidates
      const candidatesResponse = await recruiterService.getRecentCandidates();
      if (candidatesResponse.success) {
        setRecentCandidates(candidatesResponse.data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/recruiter/search?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/recruiter/search');
    }
  };

  const handleViewProfile = (candidateId) => {
    navigate(`/recruiter/candidate/${candidateId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Recruiter Dashboard
              </h1>
              <p className="text-gray-600">
                Welcome back, {user?.name || 'Recruiter'}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a2.25 2.25 0 110-4.5 2.25 2.25 0 010 4.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Candidates</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalCandidates}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Recent Profiles</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.recentProfiles}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Saved Candidates</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.savedCandidates}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Find Candidates</h2>
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by skills, experience, location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={handleSearch}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Search
            </button>
            <button
              onClick={() => navigate('/recruiter/search')}
              className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Advanced Search
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/recruiter/search')}
                className="w-full text-left p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
              >
                <div className="font-medium text-gray-900">Browse All Candidates</div>
                <div className="text-sm text-gray-600">View all available job seekers</div>
              </button>
              <button
                onClick={() => navigate('/recruiter/saved')}
                className="w-full text-left p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
              >
                <div className="font-medium text-gray-900">Saved Candidates</div>
                <div className="text-sm text-gray-600">View your saved candidate profiles</div>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Tips</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use specific skills like "React", "Python", "AWS"</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Search by experience level: "2+ years", "senior"</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Filter by location, education, or certifications</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use advanced search for detailed filtering</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Recent Candidates */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Recent Candidates</h2>
              <button
                onClick={() => navigate('/recruiter/search')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                View All
              </button>
            </div>
          </div>
          
          {recentCandidates.length === 0 ? (
            <div className="p-8 text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a2.25 2.25 0 110-4.5 2.25 2.25 0 010 4.5z" />
              </svg>
              <p className="text-gray-600 mb-4">No candidates found</p>
              <button
                onClick={() => navigate('/recruiter/search')}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Start Searching
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {recentCandidates.map((candidate) => (
                <div key={candidate.id} className="p-6 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {candidate.name || 'Anonymous User'}
                      </h3>
                      <p className="text-gray-600 mb-2">
                        {candidate.title || 'Software Developer'} • {candidate.experience || '2'} years experience
                      </p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(candidate.skills || ['JavaScript', 'React', 'Node.js']).slice(0, 4).map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {(candidate.skills || []).length > 4 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{(candidate.skills || []).length - 4} more
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        Last updated: {new Date(candidate.updatedAt || Date.now()).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="ml-6 flex-shrink-0">
                      <button
                        onClick={() => handleViewProfile(candidate.id)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
