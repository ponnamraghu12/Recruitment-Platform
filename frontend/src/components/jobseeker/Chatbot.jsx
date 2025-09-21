import React, { useState, useEffect, useRef } from 'react';
// import { jobseekerService } from '../../services/jobseekerService';
import jobseekerService from "../../services/jobseekerService";

import './Chatbot.css';

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionData, setSessionData] = useState({});
  const [currentStep, setCurrentStep] = useState('greeting');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize chatbot with greeting message
    const greeting = {
      id: Date.now(),
      text: "Hello! I'm your AI assistant here to help you create an ATS-friendly resume. I'll ask you a few questions to gather your information. Let's start with your basic details. What's your full name?",
      sender: 'bot',
      timestamp: new Date()
    };
    setMessages([greeting]);
  }, []);

  const chatbotFlow = {
    greeting: {
      question: "What's your full name?",
      field: 'fullName',
      nextStep: 'email'
    },
    email: {
      question: "What's your email address?",
      field: 'email',
      nextStep: 'phone'
    },
    phone: {
      question: "What's your phone number?",
      field: 'phone',
      nextStep: 'location'
    },
    location: {
      question: "What's your current location (City, State)?",
      field: 'location',
      nextStep: 'summary'
    },
    summary: {
      question: "Please provide a brief professional summary about yourself (2-3 sentences):",
      field: 'summary',
      nextStep: 'skills'
    },
    skills: {
      question: "List your key skills (separate with commas):",
      field: 'skills',
      nextStep: 'experience'
    },
    experience: {
      question: "Tell me about your work experience. Include company name, position, duration, and key responsibilities:",
      field: 'experience',
      nextStep: 'education'
    },
    education: {
      question: "What's your educational background? Include degree, institution, and graduation year:",
      field: 'education',
      nextStep: 'certifications'
    },
    certifications: {
      question: "Do you have any certifications? If yes, please list them (or type 'none' if you don't have any):",
      field: 'certifications',
      nextStep: 'complete'
    }
  };

  const addMessage = (text, sender = 'user') => {
    const newMessage = {
      id: Date.now() + Math.random(),
      text,
      sender,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  };

  const simulateTyping = (text, delay = 1000) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage(text, 'bot');
    }, delay);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    addMessage(inputValue);
    const userInput = inputValue;
    setInputValue('');

    // Store user response
    const currentStepData = chatbotFlow[currentStep];
    if (currentStepData) {
      setSessionData(prev => ({
        ...prev,
        [currentStepData.field]: userInput
      }));
    }

    // Process response and move to next step
    if (currentStep === 'complete') {
      // Generate resume
      await handleGenerateResume();
      return;
    }

    // Move to next step
    const nextStep = currentStepData?.nextStep;
    if (nextStep && chatbotFlow[nextStep]) {
      setCurrentStep(nextStep);
      
      if (nextStep === 'complete') {
        simulateTyping(
          "Great! I have all the information I need. Let me generate your ATS-friendly resume now. This will take a moment...",
          1500
        );
        setTimeout(() => handleGenerateResume(), 2500);
      } else {
        simulateTyping(chatbotFlow[nextStep].question, 1000);
      }
    }
  };

  const handleGenerateResume = async () => {
    try {
      setIsTyping(true);
      
      // Prepare resume data
      const resumeData = {
        personalInfo: {
          name: sessionData.fullName || '',
          email: sessionData.email || '',
          phone: sessionData.phone || '',
          location: sessionData.location || '',
          summary: sessionData.summary || ''
        },
        skills: sessionData.skills ? sessionData.skills.split(',').map(s => s.trim()) : [],
        experience: sessionData.experience || '',
        education: sessionData.education || '',
        certifications: sessionData.certifications !== 'none' ? sessionData.certifications : ''
      };

      // Generate resume
      const response = await jobseekerService.generateResume(resumeData);
      
      setIsTyping(false);
      
      if (response.success) {
        addMessage(
          "🎉 Your ATS-friendly resume has been generated successfully! You can download it from your dashboard or create additional versions. Would you like me to help you with anything else?",
          'bot'
        );
        
        // Show download button
        setTimeout(() => {
          addMessage(
            `<div class="resume-actions">
              <a href="${response.downloadUrl}" class="download-btn" download>📄 Download Resume</a>
              <button onclick="window.location.href='/jobseeker/dashboard'" class="dashboard-btn">Go to Dashboard</button>
            </div>`,
            'bot'
          );
        }, 1000);
      } else {
        addMessage(
          "I encountered an issue while generating your resume. Please try again or contact support if the problem persists.",
          'bot'
        );
      }
    } catch (error) {
      console.error('Error generating resume:', error);
      setIsTyping(false);
      addMessage(
        "I'm sorry, there was an error generating your resume. Please try again later.",
        'bot'
      );
    }
  };

  const restartChat = () => {
    setMessages([]);
    setSessionData({});
    setCurrentStep('greeting');
    const greeting = {
      id: Date.now(),
      text: "Let's start over! What's your full name?",
      sender: 'bot',
      timestamp: new Date()
    };
    setMessages([greeting]);
  };

  const formatMessage = (text) => {
    if (text.includes('<div class="resume-actions">')) {
      return <div dangerouslySetInnerHTML={{ __html: text }} />;
    }
    return text;
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <div className="bot-info">
          <div className="bot-avatar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1v6m0 6v6"/>
              <path d="M17 12h4M7 12H3"/>
              <path d="M17.657 6.343l2.828-2.828m-11.314 0l-2.828 2.828"/>
              <path d="M17.657 17.657l2.828 2.828m-11.314 0l-2.828-2.828"/>
            </svg>
          </div>
          <div className="bot-details">
            <h3>Resume Assistant</h3>
            <span className="status online">Online</span>
          </div>
        </div>
        <button onClick={restartChat} className="restart-btn" title="Restart Chat">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23,4 23,10 17,10"/>
            <path d="M20.49,15a9,9,0,1,1-2.12-9.36L23,10"/>
          </svg>
        </button>
      </div>

      <div className="chatbot-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-content">
              {formatMessage(message.text)}
            </div>
            <div className="message-time">
              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="message bot">
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chatbot-input">
        <div className="input-group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your response..."
            disabled={isTyping}
          />
          <button type="submit" disabled={!inputValue.trim() || isTyping}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22,2 15,22 11,13 2,9 22,2"/>
            </svg>
          </button>
        </div>
      </form>

      {/* Progress Indicator */}
      <div className="progress-indicator">
        <div className="progress-steps">
          {Object.keys(chatbotFlow).map((step, index) => (
            <div 
              key={step}
              className={`progress-step ${
                Object.keys(chatbotFlow).indexOf(currentStep) >= index ? 'completed' : ''
              }`}
            >
              <div className="step-dot"></div>
              {index < Object.keys(chatbotFlow).length - 1 && <div className="step-line"></div>}
            </div>
          ))}
        </div>
        <div className="progress-text">
          Step {Object.keys(chatbotFlow).indexOf(currentStep) + 1} of {Object.keys(chatbotFlow).length}
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
