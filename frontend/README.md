 # JobPlatform Frontend

This is the frontend application for the JobPlatform project built with React.js.

## Features

- **User Authentication**: Login/Register for job seekers and recruiters
- **Job Seeker Dashboard**: Profile management, resume builder, and chatbot
- **Recruiter Dashboard**: Candidate search and profile viewing
- **AI Chatbot**: Interactive resume building assistant
- **ATS-Friendly Resume Generator**: PDF generation with optimized formatting
- **Responsive Design**: Mobile-friendly interface

## Technology Stack

- React.js 18
- React Router for navigation
- Context API for state management
- Tailwind CSS for styling
- Axios for API communication

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend server running on port 5000

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

3. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── auth/         # Authentication components
│   ├── common/       # Shared components
│   ├── jobseeker/    # Job seeker specific components
│   └── recruiter/    # Recruiter specific components
├── contexts/         # React contexts
├── hooks/           # Custom React hooks
├── pages/           # Main page components
├── services/        # API service functions
├── styles/          # CSS and styling files
└── utils/           # Utility functions
```

## Available Scripts

- `npm start` - Run development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Key Components

### Authentication
- Login/Register forms with validation
- Role-based access control
- Protected routes

### Job Seeker Features
- Interactive profile builder
- AI chatbot for resume creation
- Resume preview and PDF download
- Dashboard with statistics

### Recruiter Features
- Candidate search with filters
- Profile viewing and analysis
- Dashboard with recruitment metrics

## API Integration

The frontend communicates with the backend API using Axios. All API calls are centralized in the `services/` directory:

- `authService.js` - Authentication endpoints
- `jobseekerService.js` - Job seeker related endpoints
- `recruiterService.js` - Recruiter related endpoints

## Styling

The project uses a combination of:
- Tailwind CSS for utility classes
- Custom CSS components in `styles/components.css`
- Responsive design principles

## State Management

- AuthContext for user authentication state
- ThemeContext for UI theme management
- Local component state for form handling

## Build and Deployment

To build for production:

```bash
npm run build
```

This creates a `build/` directory with optimized static files ready for deployment.

## Environment Variables

- `REACT_APP_API_URL`: Backend API base URL

## Browser Support

The application supports all modern browsers including:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
