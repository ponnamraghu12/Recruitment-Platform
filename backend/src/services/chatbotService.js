const { database } = require('../config/database');

class ChatbotService {
  constructor() {
    this.conversationStates = new Map(); // In-memory storage for conversation states
    this.questions = {
      greeting: {
        message: "Hello! I'm here to help you build your professional profile. Let's start with some basic information. What's your full name?",
        field: 'name',
        next: 'phone'
      },
      phone: {
        message: "Great! What's your phone number?",
        field: 'phone',
        next: 'location'
      },
      location: {
        message: "What's your current location (City, Country)?",
        field: 'location',
        next: 'linkedin'
      },
      linkedin: {
        message: "Do you have a LinkedIn profile? Please share the URL (or type 'skip' if you don't have one):",
        field: 'linkedin_url',
        next: 'github'
      },
      github: {
        message: "Do you have a GitHub profile? Please share the URL (or type 'skip'):",
        field: 'github_url',
        next: 'portfolio'
      },
      portfolio: {
        message: "Do you have a portfolio website? Please share the URL (or type 'skip'):",
        field: 'portfolio_url',
        next: 'summary'
      },
      summary: {
        message: "Please provide a brief professional summary about yourself (2-3 sentences about your experience and goals):",
        field: 'summary',
        next: 'skills'
      },
      skills: {
        message: "What are your key technical skills? Please separate them with commas (e.g., JavaScript, Python, React, SQL):",
        field: 'skills',
        next: 'experience'
      },
      experience: {
        message: "Let's add your work experience. Please provide your most recent job in this format:\nCompany Name | Job Title | Start Date - End Date | Brief description of your role and achievements",
        field: 'experience',
        next: 'more_experience'
      },
      more_experience: {
        message: "Would you like to add another work experience? Type 'yes' to add more, or 'no' to continue:",
        field: 'add_more_experience',
        next: 'education'
      },
      education: {
        message: "Please provide your highest level of education:\nInstitution Name | Degree | Field of Study | Graduation Year",
        field: 'education',
        next: 'more_education'
      },
      more_education: {
        message: "Would you like to add more education details? Type 'yes' to add more, or 'no' to continue:",
        field: 'add_more_education',
        next: 'certifications'
      },
      certifications: {
        message: "Do you have any professional certifications? List them separated by commas (or type 'none' if you don't have any):",
        field: 'certifications',
        next: 'complete'
      },
      complete: {
        message: "Perfect! I've collected all your information. Your profile is now ready! You can generate your ATS-optimized resume or update your profile anytime.",
        field: 'completion',
        next: null
      }
    };
  }

  async handleMessage(userId, message) {
    try {
      let state = this.conversationStates.get(userId);
      
      // Initialize conversation if first time
      if (!state) {
        state = {
          currentStep: 'greeting',
          profileData: {},
          isComplete: false
        };
        this.conversationStates.set(userId, state);
        return {
          message: this.questions.greeting.message,
          isComplete: false,
          step: 'greeting'
        };
      }

      // Process user input
      const currentQuestion = this.questions[state.currentStep];
      let processedValue = this.processUserInput(currentQuestion.field, message);
      
      // Handle special cases
      if (state.currentStep === 'more_experience' || state.currentStep === 'more_education') {
        if (message.toLowerCase() === 'yes') {
          const nextStep = state.currentStep === 'more_experience' ? 'experience' : 'education';
          state.currentStep = nextStep;
          return {
            message: this.questions[nextStep].message,
            isComplete: false,
            step: nextStep
          };
        } else {
          const nextStep = this.questions[state.currentStep].next;
          state.currentStep = nextStep;
          return {
            message: this.questions[nextStep].message,
            isComplete: false,
            step: nextStep
          };
        }
      }

      // Store the processed value
      if (currentQuestion.field === 'name') {
        const nameParts = processedValue.split(' ');
        state.profileData.first_name = nameParts[0] || '';
        state.profileData.last_name = nameParts.slice(1).join(' ') || '';
      } else if (currentQuestion.field === 'experience') {
        if (!state.profileData.experience) state.profileData.experience = [];
        if (processedValue && processedValue !== 'skip') {
          state.profileData.experience.push(this.parseExperience(processedValue));
        }
      } else if (currentQuestion.field === 'education') {
        if (!state.profileData.education) state.profileData.education = [];
        if (processedValue && processedValue !== 'skip') {
          state.profileData.education.push(this.parseEducation(processedValue));
        }
      } else if (currentQuestion.field === 'skills') {
        state.profileData.skills = processedValue.split(',').map(skill => skill.trim()).filter(skill => skill);
      } else if (currentQuestion.field === 'certifications') {
        if (processedValue.toLowerCase() === 'none') {
          state.profileData.certifications = [];
        } else {
          state.profileData.certifications = processedValue.split(',').map(cert => cert.trim()).filter(cert => cert);
        }
      } else {
        state.profileData[currentQuestion.field] = processedValue;
      }

      // Move to next step
      const nextStep = currentQuestion.next;
      if (!nextStep || nextStep === 'complete') {
        state.isComplete = true;
        state.currentStep = 'complete';
        
        // Save profile to database
        await this.saveProfile(userId, state.profileData);
        
        return {
          message: this.questions.complete.message,
          isComplete: true,
          step: 'complete',
          profileData: state.profileData
        };
      }

      state.currentStep = nextStep;
      return {
        message: this.questions[nextStep].message,
        isComplete: false,
        step: nextStep
      };

    } catch (error) {
      console.error('Chatbot error:', error);
      return {
        message: "I'm sorry, something went wrong. Let's try again. What would you like to tell me?",
        isComplete: false,
        step: 'error'
      };
    }
  }

  processUserInput(field, input) {
    if (!input || input.trim() === '') return '';
    
    const cleanInput = input.trim();
    
    // Handle skip cases
    if (['skip', 'none', 'n/a', 'na'].includes(cleanInput.toLowerCase())) {
      return 'skip';
    }
    
    // Field-specific processing
    switch (field) {
      case 'phone':
        return cleanInput.replace(/[^\d+\-\s\(\)]/g, '');
      case 'linkedin_url':
      case 'github_url':
      case 'portfolio_url':
        if (!cleanInput.startsWith('http')) {
          return cleanInput.includes('.') ? `https://${cleanInput}` : cleanInput;
        }
        return cleanInput;
      default:
        return cleanInput;
    }
  }

  parseExperience(experienceString) {
    const parts = experienceString.split('|').map(part => part.trim());
    return {
      company: parts[0] || '',
      title: parts[1] || '',
      period: parts[2] || '',
      description: parts[3] || ''
    };
  }

  parseEducation(educationString) {
    const parts = educationString.split('|').map(part => part.trim());
    return {
      institution: parts[0] || '',
      degree: parts[1] || '',
      field: parts[2] || '',
      year: parts[3] || ''
    };
  }

  async saveProfile(userId, profileData) {
    try {
      const {
        first_name, last_name, phone, location, linkedin_url, 
        github_url, portfolio_url, summary, skills, experience, 
        education, certifications
      } = profileData;

      await database.run(`
        UPDATE jobseekers SET
          first_name = ?, last_name = ?, phone = ?, location = ?,
          linkedin_url = ?, github_url = ?, portfolio_url = ?,
          summary = ?, skills = ?, experience = ?, education = ?,
          certifications = ?, profile_completed = 1, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `, [
        first_name || '', last_name || '', phone || '', location || '',
        linkedin_url === 'skip' ? '' : linkedin_url || '',
        github_url === 'skip' ? '' : github_url || '',
        portfolio_url === 'skip' ? '' : portfolio_url || '',
        summary || '',
        JSON.stringify(skills || []),
        JSON.stringify(experience || []),
        JSON.stringify(education || []),
        JSON.stringify(certifications || []),
        userId
      ]);

      console.log(`✅ Profile saved for user ${userId}`);
    } catch (error) {
      console.error('Error saving profile:', error);
      throw error;
    }
  }

  // Get conversation state for debugging
  getConversationState(userId) {
    return this.conversationStates.get(userId);
  }

  // Reset conversation
  resetConversation(userId) {
    this.conversationStates.delete(userId);
    return {
      message: this.questions.greeting.message,
      isComplete: false,
      step: 'greeting'
    };
  }

  // Get help message
  getHelpMessage(currentStep) {
    const helpMessages = {
      name: "Please enter your full name, for example: 'John Smith'",
      phone: "Enter your phone number with country code, for example: '+1 (555) 123-4567'",
      location: "Enter your current city and country, for example: 'New York, USA'",
      linkedin_url: "Enter your LinkedIn profile URL or type 'skip'",
      github_url: "Enter your GitHub profile URL or type 'skip'",
      portfolio_url: "Enter your portfolio website URL or type 'skip'",
      summary: "Write 2-3 sentences about your professional background and career goals",
      skills: "List your technical skills separated by commas, like: 'JavaScript, Python, React'",
      experience: "Format: Company Name | Job Title | Start Date - End Date | Brief description",
      education: "Format: Institution | Degree | Field of Study | Graduation Year",
      certifications: "List your certifications separated by commas or type 'none'"
    };

    return helpMessages[currentStep] || "I'm here to help you build your profile. Just answer the questions step by step!";
  }
}

module.exports = new ChatbotService();