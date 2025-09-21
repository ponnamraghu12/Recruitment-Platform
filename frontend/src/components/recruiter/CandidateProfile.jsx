import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import recruiterService from '../../services/recruiterService';

const CandidateProfile = () => {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCandidateProfile();
  }, [id]);

  const fetchCandidateProfile = async () => {
    try {
      setLoading(true);
      const response = await recruiterService.getCandidateProfile(id);
      setCandidate(response.data);
    } catch (err) {
      setError('Failed to fetch candidate profile');
      console.error('Error fetching candidate profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadResume = async () => {
    try {
      const response = await recruiterService.downloadResume(candidate.resumeId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${candidate.fullName}_Resume.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading resume:', err);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Candidate Not Found</h2>
          <p className="text-gray-600">The candidate profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{candidate.fullName}</h1>
              <p className="text-xl text-gray-600 mb-4">{candidate.title}</p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                <span>📍 {candidate.location}</span>
                <span>📧 {candidate.email}</span>
                <span>📱 {candidate.phone}</span>
                <span>🎓 {candidate.education}</span>
                <span>💼 {candidate.experience} years exp</span>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium mb-2">
                Job Ready Score: {candidate.jobReadyScore || 85}%
              </div>
              <button
                onClick={handleDownloadResume}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Download Resume
              </button>
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {candidate.skills && candidate.skills.map((skill, index) => (
              <span
                key={index}
                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Experience</h2>
          {candidate.workExperience && candidate.workExperience.length > 0 ? (
            <div className="space-y-6">
              {candidate.workExperience.map((exp, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4">
                  <h3 className="text-lg font-semibold text-gray-900">{exp.position}</h3>
                  <p className="text-gray-600 mb-2">{exp.company} • {exp.duration}</p>
                  <p className="text-gray-700">{exp.description}</p>
                  {exp.achievements && exp.achievements.length > 0 && (
                    <ul className="mt-2 list-disc list-inside text-gray-700">
                      {exp.achievements.map((achievement, idx) => (
                        <li key={idx}>{achievement}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No work experience added yet.</p>
          )}
        </div>

        {/* Education */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Education</h2>
          {candidate.educationDetails && candidate.educationDetails.length > 0 ? (
            <div className="space-y-4">
              {candidate.educationDetails.map((edu, index) => (
                <div key={index} className="border-l-4 border-green-500 pl-4">
                  <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                  <p className="text-gray-600">{edu.institution} • {edu.year}</p>
                  {edu.grade && <p className="text-gray-700">Grade: {edu.grade}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No education details added yet.</p>
          )}
        </div>

        {/* Certifications */}
        {candidate.certifications && candidate.certifications.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Certifications</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidate.certifications.map((cert, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-4">
                  <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                  <p className="text-gray-600">{cert.issuer}</p>
                  <p className="text-sm text-gray-500">{cert.date}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {candidate.projects && candidate.projects.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Projects</h2>
            <div className="space-y-4">
              {candidate.projects.map((project, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-4">
                  <h3 className="font-semibold text-gray-900">{project.name}</h3>
                  <p className="text-gray-700 mb-2">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies && project.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm mt-2 inline-block"
                    >
                      View Project →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Candidate</h2>
          <div className="flex gap-4">
            <a
              href={`mailto:${candidate.email}`}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Send Email
            </a>
            <a
              href={`tel:${candidate.phone}`}
              className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              Call Now
            </a>
            {candidate.linkedin && (
              <a
                href={candidate.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-700 text-white px-6 py-2 rounded-md hover:bg-blue-800 transition-colors"
              >
                LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfile;