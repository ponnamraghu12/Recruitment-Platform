import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import recruiterService from '../../services/recruiterService';
import Loader from '../common/Loader';

const CandidateList = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState([]);
  const [savedCandidates, setSavedCandidates] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'saved'
  const [sortBy, setSortBy] = useState('recent');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const sortOptions = [
    { value: 'recent', label: 'Most Recent' },
    { value: 'name', label: 'Name (A-Z)' },
    { value: 'experience', label: 'Experience' }
  ];

  useEffect(() => {
    loadCandidates();
  }, [activeTab, sortBy, currentPage]);

  const loadCandidates = async () => {
    try {
      setLoading(true);
      let response;
      
      if (activeTab === 'saved') {
        response = await recruiterService.getSavedCandidates({
          page: currentPage,
          limit: 10,
          sortBy
        });
      } else {
        response = await recruiterService.getAllCandidates({
          page: currentPage,
          limit: 10,
          sortBy
        });
      }

      if (response.success) {
        if (activeTab === 'saved') {
          setSavedCandidates(response.data.candidates);
        } else {
          setCandidates(response.data.candidates);
        }
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      console.error('Error loading candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCandidate = async (candidateId) => {
    try {
      const response = await recruiterService.saveCandidate(candidateId);
      if (response.success) {
        alert('Candidate saved successfully!');
        // Reload saved candidates if we're on that tab
        if (activeTab === 'saved') {
          loadCandidates();
        }
      } else {
        alert('Failed to save candidate');
      }
    } catch (error) {
      console.error('Error saving candidate:', error);
      alert('Error saving candidate');
    }
  };

  const handleUnsaveCandidate = async (candidateId) => {
    try {
      const response = await recruiterService.unsaveCandidate(candidateId);
      if (response.success) {
        alert('Candidate removed from saved list');
        loadCandidates();
      } else {
        alert('Failed to remove candidate');
      }
    } catch (error) {
      console.error('Error removing candidate:', error);
      alert('Error removing candidate');
    }
  };

  const handleViewProfile = (candidateId) => {
    navigate(`/recruiter/candidate/${candidateId}`);
  };

  const currentCandidates = activeTab === 'saved' ? savedCandidates : candidates;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">All Candidates</h1>
              <p className="text-gray-600">Browse and manage candidate profiles</p>
            </div>
            <button
              onClick={() => navigate('/recruiter/dashboard')}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => {
                  setActiveTab('all');
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'all'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All Candidates
              </button>
              <button
                onClick={() => {
                  setActiveTab('saved');
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'saved'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Saved Candidates
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">
                Sort by:
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {sortOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Candidates List */}
        {loading ? (
          <Loader />
        ) : (
          <div className="bg-white rounded-lg shadow-sm">
            {currentCandidates.length === 0 ? (
              <div className="p-8 text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 0a2.25 2.25 0 110-4.5 2.25 2.25 0 010 4.5z" />
                </svg>
                <p className="text-gray-600 mb-2">
                  {activeTab === 'saved' ? 'No saved candidates' : 'No candidates found'}
                </p>
                <p className="text-sm text-gray-500">
                  {activeTab === 'saved' 
                    ? 'Save candidates from search results to see them here'
                    : 'Check back later for new candidate profiles'
                  }
                </p>
                {activeTab === 'saved' && (
                  <button
                    onClick={() => navigate('/recruiter/search')}
                    className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Search Candidates
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Results Header */}
                <div className="p-6 border-b border-gray-200">
                  <p className="text-gray-600">
                    {currentCandidates.length} {activeTab === 'saved' ? 'saved ' : ''}candidates
                  </p>
                </div>

                {/* Candidates Grid */}
                <div className="divide-y divide-gray-200">
                  {currentCandidates.map((candidate) => (
                    <div key={candidate.id} className="p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <h3 className="text-lg font-medium text-gray-900 mr-3">
                              {candidate.name || 'Anonymous User'}
                            </h3>
                            <div className="flex gap-2">
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                Available
                              </span>
                              {activeTab === 'saved' && (
                                <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                                  Saved
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-gray-600 mb-1">
                                <span className="font-medium">Role:</span> {candidate.title || 'Software Developer'}
                              </p>
                              <p className="text-gray-600 mb-1">
                                <span className="font-medium">Experience:</span> {candidate.experience || '2'} years
                              </p>
                              <p className="text-gray-600">
                                <span className="font-medium">Location:</span> {candidate.location || 'Remote'}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600 mb-1">
                                <span className="font-medium">Education:</span> {candidate.education || "Bachelor's in CS"}
                              </p>
                              <p className="text-gray-600 mb-1">
                                <span className="font-medium">Email:</span> {candidate.email || 'Not provided'}
                              </p>
                              <p className="text-gray-600">
                                <span className="font-medium">Phone:</span> {candidate.phone || 'Not provided'}
                              </p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Skills:</p>
                            <div className="flex flex-wrap gap-2">
                              {(candidate.skills || ['JavaScript', 'React', 'Node.js']).slice(0, 8).map((skill, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                                >
                                  {skill}
                                </span>
                              ))}
                              {(candidate.skills || []).length > 8 && (
                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                  +{(candidate.skills || []).length - 8} more
                                </span>
                              )}
                            </div>
                          </div>

                          {candidate.summary && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-1">Summary:</p>
                              <p className="text-sm text-gray-600 line-clamp-2">
                                {candidate.summary}
                              </p>
                            </div>
                          )}

                          <div className="text-sm text-gray-500">
                            <p>Profile updated: {new Date(candidate.updatedAt || Date.now()).toLocaleDateString()}</p>
                            {candidate.lastActive && (
                              <p>Last active: {new Date(candidate.lastActive).toLocaleDateString()}</p>
                            )}
                          </div>
                        </div>

                        <div className="ml-6 flex-shrink-0 space-y-2">
                          <button
                            onClick={() => handleViewProfile(candidate.id)}
                            className="block w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-center"
                          >
                            View Full Profile
                          </button>
                          
                          {activeTab === 'saved' ? (
                            <button
                              onClick={() => handleUnsaveCandidate(candidate.id)}
                              className="block w-full bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-center"
                            >
                              Remove from Saved
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSaveCandidate(candidate.id)}
                              className="block w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-center"
                            >
                              Save Candidate
                            </button>
                          )}
                          
                          <button
                            className="block w-full bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors text-center"
                            onClick={() => window.open(`mailto:${candidate.email}`, '_blank')}
                          >
                            Contact
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="p-6 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-gray-600">
                        Page {currentPage} of {totalPages}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className={`px-4 py-2 rounded-md ${
                            currentPage === 1
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                          }`}
                        >
                          Previous
                        </button>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className={`px-4 py-2 rounded-md ${
                            currentPage === totalPages
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                          }`}
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateList;
