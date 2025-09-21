import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';

// Auth Components
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import RoleSelection from './components/auth/RoleSelection';

// JobSeeker Components
import JobSeekerDashboard from './components/jobseeker/Dashboard';
import Profile from './components/jobseeker/Profile';
import Chatbot from './components/jobseeker/Chatbot';
import ResumeBuilder from './components/jobseeker/ResumeBuilder';

// Recruiter Components
import RecruiterDashboard from './components/recruiter/Dashboard';
import ProfileSearch from './components/recruiter/ProfileSearch';
import CandidateList from './components/recruiter/CandidateList';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <main className="flex-grow">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/role-selection" element={<RoleSelection />} />

                {/* JobSeeker Protected Routes */}
                <Route path="/jobseeker/dashboard" element={
                  <ProtectedRoute role="jobseeker">
                    <JobSeekerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/jobseeker/profile" element={
                  <ProtectedRoute role="jobseeker">
                    <Profile />
                  </ProtectedRoute>
                } />
                <Route path="/jobseeker/chatbot" element={
                  <ProtectedRoute role="jobseeker">
                    <Chatbot />
                  </ProtectedRoute>
                } />
                <Route path="/jobseeker/resume-builder" element={
                  <ProtectedRoute role="jobseeker">
                    <ResumeBuilder />
                  </ProtectedRoute>
                } />

                {/* Recruiter Protected Routes */}
                <Route path="/recruiter/dashboard" element={
                  <ProtectedRoute role="recruiter">
                    <RecruiterDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/search" element={
                  <ProtectedRoute role="recruiter">
                    <ProfileSearch />
                  </ProtectedRoute>
                } />
                <Route path="/recruiter/candidates" element={
                  <ProtectedRoute role="recruiter">
                    <CandidateList />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
            <Footer />
            <Toaster position="top-right" />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
