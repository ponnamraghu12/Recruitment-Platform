 # JobPlatform MVP - Phase 1

An intelligent platform designed to help job seekers create ATS-friendly resumes and provide recruiters with data-driven insights into candidates. This is Phase 1 of the project focusing on the core MVP functionality.

##  Project Overview

JobPlatform is a comprehensive solution that bridges the gap between job seekers and recruiters by providing:

- **AI-powered Chatbot** for interactive resume building
- **ATS-friendly Resume Generation** with PDF export
- **Smart Candidate Profiles** with completion tracking
- **Recruiter Dashboard** for candidate search and analysis
- **Real-time Profile Management** for job seekers

##  Phase 1 Features Implemented

### For Job Seekers
-  User registration and authentication
-  Interactive AI chatbot for profile building
-  Profile management with skills, experience, education
-  ATS-optimized resume generation and PDF download
-  Dashboard with profile completion tracking
-  Resume preview and multiple template support

### For Recruiters
-  Company registration and verification
-  Advanced candidate search with filters
-  Candidate profile viewing and analysis
-  Dashboard with recruitment metrics
-  Profile completeness insights

### Technical Features
-  JWT-based authentication system
-  RESTful API with comprehensive endpoints
-  MySQL database with optimized schema
-  File upload and PDF generation
-  Responsive React.js frontend
-  Real-time form validation
-  Error handling and loading states

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MySQL** database with proper indexing
- **JWT** for authentication
- **Multer** for file uploads
- **PDFKit** for resume PDF generation
- **bcrypt** for password hashing

### Frontend
- **React.js 18** with functional components and hooks
- **React Router** for navigation
- **Context API** for state management
- **Tailwind CSS** for styling
- **Axios** for API communication

### Development Tools
- **Docker & Docker Compose** for containerization
- **ESLint & Prettier** for code formatting
- **Git** for version control

## 📁 Project Structure

```
job-platform-mvp/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── config/         # Database and app configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic services
│   │   ├── middleware/     # Auth and validation middleware
│   │   └── utils/          # Helper utilities
│   ├── uploads/            # File storage directory
│   └── package.json
├── frontend/               # React.js application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utilities
│   │   └── styles/         # CSS files
│   └── package.json
├── database/               # SQL migration files
├── docs/                   # Documentation
└── docker-compose.yml      # Container orchestration
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn package manager

### Method 1: Manual Setup

1. **Clone the repository:**
```bash
git clone <repository-url>
cd job-platform-mvp
```

2. **Setup Backend:**
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npm run migrate

# Start backend server
npm run dev
```

3. **Setup Frontend:**
```bash
cd frontend
npm install

# Create .env file
cp .env.example .env
# Edit .env with API URL

# Start frontend server
npm start
```

### Method 2: Docker Setup

1. **Using Docker Compose:**
```bash
docker-compose up --build
```

This will start:
- MySQL database on port 3306
- Backend API on port 5000  
- Frontend app on port 3000
- Redis cache on port 6379

## 🔑 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=jobplatform_db
JWT_SECRET=your_jwt_secret_key
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Database Schema

The application uses MySQL with the following main tables:

- **users** - Authentication and basic user info
- **jobseekers** - Job seeker profiles and details  
- **recruiters** - Recruiter/company information
- **resumes** - Generated resume files and metadata

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Job Seekers
- `GET /api/jobseeker/profile` - Get job seeker profile
- `PUT /api/jobseeker/profile` - Update profile
- `POST /api/jobseeker/chatbot` - Chatbot interaction

### Recruiters
- `GET /api/recruiter/candidates` - Search candidates
- `GET /api/recruiter/candidate/:id` - Get candidate details
- `GET /api/recruiter/profile` - Get recruiter profile

### Resume Generation
- `POST /api/resume/generate` - Generate resume PDF
- `GET /api/resume/download/:id` - Download resume file

## Testing

### Sample Test Accounts

**Job Seeker:**
- Email: john.doe@example.com
- Password: password123

**Recruiter:**  
- Email: recruiter@techcorp.com
- Password: password123

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests  
cd frontend
npm test
```

## Usage Guide

### For Job Seekers
1. Register with email and select "Job Seeker" role
2. Complete profile through the interactive chatbot
3. Fill in skills, experience, and education details
4. Generate and download ATS-friendly resume
5. Track profile completion percentage

### For Recruiters
1. Register with company details and select "Recruiter" role
2. Browse and search candidate profiles
3. Filter candidates by skills, location, experience
4. View detailed candidate information
5. Access profile completion insights

## Future Phases

This is Phase 1 of the project. Future phases will include:

- **Phase 2**: Advanced AI matching and recommendation engine
- **Phase 3**: Real-time job alerts and application tracking  
- **Phase 4**: Video interviews and skill assessments
- **Phase 5**: Analytics dashboard and reporting tools

##  Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the [docs/](docs/) directory for detailed documentation
- Review API documentation in [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

## Project Status

**Phase 1: COMPLETED **

- ✅ Backend API with authentication
- ✅ Database schema and models  
- ✅ Frontend React application
- ✅ Resume generation system
- ✅ Chatbot integration
- ✅ Recruiter dashboard
- ✅ Docker configuration

**Next Steps:**
- Testing and bug fixes
- Performance optimization
- Deployment preparation
- Phase 2 planning and development
