import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import jobseekerService from '../../services/jobseekerService';
import Loader from '../common/Loader';

const ResumePreview = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const response = await jobseekerService.getResumes();
      setResumes(response.data);
      if (response.data.length > 0) {
        setSelectedResume(response.data[0]);
        loadResumePreview(response.data[0]._id);
      }
    } catch (err) {
      setError('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const loadResumePreview = async (resumeId) => {
    try {
      const response = await fetch(`/api/resume/${resumeId}/preview`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        setPreviewUrl(url);
      } else {
        throw new Error('Failed to load preview');
      }
    } catch (err) {
      setError('Failed to load resume preview');
    }
  };

  const downloadResume = async (resumeId, filename) => {
    try {
      const response = await fetch(`/api/resume/${resumeId}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || `resume_${new Date().toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        throw new Error('Download failed');
      }
    } catch (err) {
      setError('Failed to download resume');
    }
  };

  const deleteResume = async (resumeId) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;

    try {
      await fetch(`/api/resume/${resumeId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      setResumes(resumes.filter(r => r._id !== resumeId));
      if (selectedResume?._id === resumeId) {
        const remaining = resumes.filter(r => r._id !== resumeId);
        if (remaining.length > 0) {
          setSelectedResume(remaining[0]);
          loadResumePreview(remaining[0]._id);
        } else {
          setSelectedResume(null);
          setPreviewUrl('');
        }
      }
    } catch (err) {
      setError('Failed to delete resume');
    }
  };

  const selectResume = (resume) => {
    setSelectedResume(resume);
    loadResumePreview(resume._id);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Resumes</h1>
        <p className="text-gray-600">
          View, download, and manage your generated resumes
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {resumes.length === 0 ? (
        <div className="bg-gray-50 rounded-lg p-12 text-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">No Resumes Found</h3>
          <p className="text-gray-500 mb-4">
            You haven't created any resumes yet. Start building your first resume!
          </p>
          <a
            href="/jobseeker/resume-builder"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create Resume
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Resume List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b">
                <h3 className="font-semibold">Resume History</h3>
              </div>
              <div className="divide-y">
                {resumes.map((resume) => (
                  <div
                    key={resume._id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedResume?._id === resume._id ? 'bg-blue-50 border-r-4 border-blue-600' : ''
                    }`}
                    onClick={() => selectResume(resume)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-sm capitalize">
                        {resume.template} Resume
                      </h4>
                      <div className="flex space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            downloadResume(resume._id, `${resume.template}_resume.pdf`);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                          title="Download"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteResume(resume._id);
                          }}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">
                      Created: {formatDate(resume.createdAt)}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(resume.sections || {})
                        .filter(([_, included]) => included)
                        .slice(0, 3)
                        .map(([section]) => (
                          <span
                            key={section}
                            className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                          >
                            {section}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Resume Preview */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">
                    {selectedResume ? `${selectedResume.template} Resume Preview` : 'Resume Preview'}
                  </h3>
                  {selectedResume && (
                    <p className="text-sm text-gray-500">
                      Created on {formatDate(selectedResume.createdAt)}
                    </p>
                  )}
                </div>
                {selectedResume && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => downloadResume(selectedResume._id, `${selectedResume.template}_resume.pdf`)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Download PDF
                    </button>
                    <a
                      href="/jobseeker/resume-builder"
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
                    >
                      Create New
                    </a>
                  </div>
                )}
              </div>

              <div className="p-4">
                {previewUrl ? (
                  <div className="border rounded-lg overflow-hidden">
                    <iframe
                      src={previewUrl}
                      width="100%"
                      height="800"
                      className="border-0"
                      title="Resume Preview"
                    />
                  </div>
                ) : selectedResume ? (
                  <div className="bg-gray-50 rounded-lg p-12 text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-gray-600">Loading preview...</p>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-12 text-center">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="text-gray-600">Select a resume to preview</p>
                  </div>
                )}
              </div>
            </div>

            {/* Resume Details */}
            {selectedResume && (
              <div className="mt-6 bg-blue-50 rounded-lg p-6">
                <h4 className="font-semibold mb-3">Resume Configuration</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Template:</span>
                    <span className="ml-2 capitalize">{selectedResume.template}</span>
                  </div>
                  <div>
                    <span className="font-medium">Sections:</span>
                    <span className="ml-2">
                      {Object.values(selectedResume.sections || {}).filter(Boolean).length} included
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">File Size:</span>
                    <span className="ml-2">{selectedResume.fileSize || 'Unknown'}</span>
                  </div>
                </div>
                
                {selectedResume.sections && (
                  <div className="mt-4">
                    <span className="font-medium text-sm">Included Sections:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Object.entries(selectedResume.sections)
                        .filter(([_, included]) => included)
                        .map(([section]) => (
                          <span
                            key={section}
                            className="inline-block px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full"
                          >
                            {section.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumePreview;
