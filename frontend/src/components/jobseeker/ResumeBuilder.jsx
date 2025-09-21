import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import jobseekerService from '../../services/jobseekerService';
import Loader from '../common/Loader';

const ResumeBuilder = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [profile, setProfile] = useState(null);
  const [resumeData, setResumeData] = useState({
    template: 'professional',
    sections: {
      personalInfo: true,
      summary: true,
      experience: true,
      education: true,
      skills: true,
      certifications: true,
      projects: false,
      languages: false
    },
    customizations: {
      primaryColor: '#2563eb',
      fontSize: 'medium',
      spacing: 'normal'
    }
  });
  const [generatedResume, setGeneratedResume] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await jobseekerService.getProfile();
      setProfile(response.data);
    } catch (err) {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSectionToggle = (section) => {
    setResumeData(prev => ({
      ...prev,
      sections: {
        ...prev.sections,
        [section]: !prev.sections[section]
      }
    }));
  };

  const handleCustomizationChange = (key, value) => {
    setResumeData(prev => ({
      ...prev,
      customizations: {
        ...prev.customizations,
        [key]: value
      }
    }));
  };

  const generateResume = async () => {
    setGenerating(true);
    setError('');
    
    try {
      const response = await fetch('/api/resume/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(resumeData)
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        setGeneratedResume(url);
        
        // Save resume record
        await jobseekerService.saveResume({
          template: resumeData.template,
          sections: resumeData.sections,
          customizations: resumeData.customizations
        });
      } else {
        throw new Error('Failed to generate resume');
      }
    } catch (err) {
      setError('Failed to generate resume. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const downloadResume = () => {
    if (generatedResume) {
      const link = document.createElement('a');
      link.href = generatedResume;
      link.download = `${user.email}_resume.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (loading) return <Loader />;

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-yellow-800 mb-2">Complete Your Profile First</h3>
          <p className="text-yellow-700">
            Please complete your profile information before building your resume.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Builder</h1>
        <p className="text-gray-600">
          Create an ATS-friendly resume using your profile information
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-1 space-y-6">
          {/* Template Selection */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Template</h3>
            <div className="space-y-3">
              {['professional', 'modern', 'minimal', 'creative'].map((template) => (
                <label key={template} className="flex items-center">
                  <input
                    type="radio"
                    name="template"
                    value={template}
                    checked={resumeData.template === template}
                    onChange={(e) => setResumeData(prev => ({ ...prev, template: e.target.value }))}
                    className="mr-2"
                  />
                  <span className="capitalize">{template}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sections Selection */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Sections to Include</h3>
            <div className="space-y-3">
              {Object.entries(resumeData.sections).map(([section, included]) => (
                <label key={section} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={included}
                    onChange={() => handleSectionToggle(section)}
                    className="mr-2"
                    disabled={['personalInfo', 'summary'].includes(section)}
                  />
                  <span className="capitalize">
                    {section.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  {['personalInfo', 'summary'].includes(section) && (
                    <span className="ml-2 text-xs text-gray-500">(Required)</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Customizations */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold mb-4">Customizations</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Primary Color</label>
                <input
                  type="color"
                  value={resumeData.customizations.primaryColor}
                  onChange={(e) => handleCustomizationChange('primaryColor', e.target.value)}
                  className="w-full h-10 rounded border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Font Size</label>
                <select
                  value={resumeData.customizations.fontSize}
                  onChange={(e) => handleCustomizationChange('fontSize', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Spacing</label>
                <select
                  value={resumeData.customizations.spacing}
                  onChange={(e) => handleCustomizationChange('spacing', e.target.value)}
                  className="w-full p-2 border rounded-lg"
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="spacious">Spacious</option>
                </select>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateResume}
            disabled={generating}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generating ? 'Generating...' : 'Generate Resume'}
          </button>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Preview</h3>
              {generatedResume && (
                <button
                  onClick={downloadResume}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
                >
                  Download PDF
                </button>
              )}
            </div>

            {generatedResume ? (
              <div className="border rounded-lg overflow-hidden">
                <iframe
                  src={generatedResume}
                  width="100%"
                  height="800"
                  className="border-0"
                  title="Resume Preview"
                />
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" />
                  </svg>
                </div>
                <h4 className="text-lg font-medium text-gray-600 mb-2">Resume Preview</h4>
                <p className="text-gray-500">
                  Configure your resume settings and click "Generate Resume" to see the preview
                </p>
              </div>
            )}
          </div>

          {/* Profile Summary */}
          <div className="mt-6 bg-blue-50 rounded-lg p-6">
            <h4 className="font-semibold mb-3">Your Profile Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Experience:</span> {profile.experience || 'Not specified'}
              </div>
              <div>
                <span className="font-medium">Skills:</span> {profile.skills?.join(', ') || 'Not specified'}
              </div>
              <div>
                <span className="font-medium">Education:</span> {profile.education?.degree || 'Not specified'}
              </div>
              <div>
                <span className="font-medium">Location:</span> {profile.location || 'Not specified'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tips Section */}
      <div className="mt-8 bg-green-50 rounded-lg p-6">
        <h4 className="font-semibold mb-3">ATS-Friendly Resume Tips</h4>
        <ul className="text-sm text-green-700 space-y-1">
          <li>• Use standard section headings (Experience, Education, Skills)</li>
          <li>• Include relevant keywords from job descriptions</li>
          <li>• Use bullet points for easy scanning</li>
          <li>• Keep formatting simple and clean</li>
          <li>• Save in PDF format for consistent formatting</li>
        </ul>
      </div>
    </div>
  );
};

export default ResumeBuilder;
