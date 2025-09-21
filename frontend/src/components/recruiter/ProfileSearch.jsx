import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import recruiterService from '../../services/recruiterService';
import Loader from '../common/Loader';

const ProfileSearch = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    skills: '',
    experience: '',
    location: '',
    education: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const experienceOptions = [
    { value: '', label: 'Any Experience' },
    { value: '0-1', label: '0-1 years' },
    { value: '1-3', label: '1-3 years' },
    { value: '3-5', label: '3-5 years' },
    { value: '5-10', label: '5-10 years' },
    { value: '10+', label: '10+ years' }
  ];

  const educationOptions = [
    { value: '', label: 'Any Education' },
    { value: 'high_school', label: 'High School' },
    { value: 'bachelors', label: "Bachelor's Degree" },
    { value: 'masters', label: "Master's Degree" },
    { value: 'phd', label: 'PhD' }
  ];

  useEffect(() => {
    if (filters.query || searchParams.get('q')) {
      searchCandidates();
    }
  }, [currentPage]);

  useEffect(() => {
    const query = searchParams.get('q');
    if (query && query !== filters.query) {
      setFilters(prev => ({ ...prev, query }));
      searchCandidates();
    }
  }, [searchParams]);

  const searchCandidates = async () => {
    try {
      setLoading(true);
      const response = await recruiterService.searchCandidates({
        ...filters,
        page: currentPage,
        limit: 10
      });

      if (response.success) {
        setCandidates(response.data.candidates);
        setTotalPages(response.data.totalPages);
      } else {
        console.error('Search failed:', response.message);
        setCandidates([]);
      }
    } catch (error) {
      console.error('Error searching candidates:', error);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const handleSearch = () => {
    setCurrentPage(1);
    searchCandidates();
  };

  const handleClearFilters = () => {
    setFilters({
      query: '',
      skills: '',
      experience: '',
      location: '',
      education: ''
    });
    setCandidates([]);
    setCurrentPage(1);
  };

  const handleViewProfile = (candidateId) => {
    navigate(`/recruiter/candidate/${candidateId}`);
  };

  const handleSaveCandidate = async (candidateId) => {
    try {
      const response = await recruiterService.saveCandidate(candidateId);
      if (response.success) {
        alert('Candidate saved successfully!');
      } else {
        alert('Failed to save candidate');
      }
    } catch (error) {
      console.error('Error saving candidate:', error);
      alert('Error saving candidate');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Search Candidates</h1>
              <p className="text-gray-600">Find the perfect candidates for your positions</p>
            </div>
            <button
              onClick={() => navigate('/recruiter/dashboard')}
              className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Search Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          {/* Basic Search */}
          <div className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search by name, skills, job title..."
                  value={filters.query}
                  onChange={(e) => handleFilterChange('query', e.target.value)}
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
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 transition-colors"
              >
                {showAdvanced ? 'Hide Filters' : 'Advanced Filters'}
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showAdvanced && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Skills
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. React, Python, AWS"
                    value={filters.skills}
                    onChange={(e) => handleFilterChange('skills', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience
                  </label>
                  <select
                    value={filters.experience}
                    onChange={(e) => handleFilterChange('experience', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {experienceOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New York, Remote"
                    value={filters.location}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Education
                  </label>
                  <select
                    value={filters.education}
                    onChange={(e) => handleFilterChange('education', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {educationOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex gap-4">
                <button
                  onClick={handleSearch}
                  className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  Apply Filters
                </button>
                <button
                  onClick={handleClearFilters}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search Results */}
        {loading ? (
          <Loader />
        ) : (
          <div className="bg-white rounded-lg shadow-sm">
            {candidates.length === 0 ? (
              <div className="p-8 text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="text-gray-600 mb-2">No candidates found</p>
                <p className="text-sm text-gray-500">Try adjusting your search criteria</p>
              </div>
            ) : (
              <>
                {/* Results Header */}
                <div className="p-6 border-b border-gray-200">
                  <p className="text-gray-600">
                    Found {candidates.length} candidates
                  </p>
                </div>

                {/* Results List */}
                <div className="divide-y divide-gray-200">
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="p-6 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <h3 className="text-lg font-medium text-gray-900 mr-3">
                              {candidate.name || 'Anonymous User'}
                            </h3>
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              Available
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-2">
                            {candidate.title || 'Software Developer'} • 
                            {candidate.experience || '2'} years experience • 
                            {candidate.location || 'Remote'}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-3">
                            {(candidate.skills || ['JavaScript', 'React', 'Node.js']).slice(0, 6).map((skill, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                            {(candidate.skills || []).length > 6 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                +{(candidate.skills || []).length - 6} more
                              </span>
                            )}
                          </div>

                          <div className="text-sm text-gray-500">
                            <p>Education: {candidate.education || "Bachelor's in Computer Science"}</p>
                            <p>Last updated: {new Date(candidate.updatedAt || Date.now()).toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="ml-6 flex-shrink-0 space-y-2">
                          <div>
                            <button
                              onClick={() => handleViewProfile(candidate.id)}
                              className="block w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-center"
                            >
                              View Profile
                            </button>
                          </div>
                          <div>
                            <button
                              onClick={() => handleSaveCandidate(candidate.id)}
                              className="block w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-center"
                            >
                              Save Candidate
                            </button>
                          </div>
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

export default ProfileSearch;
