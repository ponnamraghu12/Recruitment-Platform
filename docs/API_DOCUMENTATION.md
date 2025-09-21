# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Response Format
All API responses follow this format:
```json
{
  "success": true/false,
  "message": "Response message",
  "data": {}, // Response data (optional)
  "error": "Error message" // Only present when success is false
}
```

## Authentication Endpoints

### POST /auth/register
Register a new user (job seeker or recruiter).

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "jobseeker" // or "recruiter"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "role": "jobseeker"
    }
  }
}
```

### POST /auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "role": "jobseeker"
    }
  }
}
```

### GET /auth/me
Get current user information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "role": "jobseeker"
  }
}
```

## Job Seeker Endpoints

### GET /jobseeker/profile
Get job seeker profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 1,
    "full_name": "John Doe",
    "phone": "+1234567890",
    "location": "New York, NY",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": [
      {
        "company": "Tech Corp",
        "position": "Software Developer",
        "duration": "2020-2023",
        "description": "Developed web applications"
      }
    ],
    "education": [
      {
        "institution": "University XYZ",
        "degree": "Computer Science",
        "year": "2020"
      }
    ],
    "certifications": ["AWS Certified Developer"]
  }
}
```

### PUT /jobseeker/profile
Update job seeker profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "full_name": "John Doe",
  "phone": "+1234567890",
  "location": "New York, NY",
  "skills": ["JavaScript", "React", "Node.js"],
  "experience": [
    {
      "company": "Tech Corp",
      "position": "Software Developer",
      "duration": "2020-2023",
      "description": "Developed web applications"
    }
  ],
  "education": [
    {
      "institution": "University XYZ",
      "degree": "Computer Science",
      "year": "2020"
    }
  ],
  "certifications": ["AWS Certified Developer"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    // Updated profile data
  }
}
```

### POST /jobseeker/chat
Process chatbot interaction for profile building.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "message": "I have 3 years of experience in React development",
  "context": "experience" // Optional context hint
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "response": "Great! I've noted your React development experience. Can you tell me about the companies you worked for?",
    "extractedData": {
      "skills": ["React"],
      "experience_years": 3
    },
    "nextStep": "company_details"
  }
}
```

## Resume Endpoints

### POST /resume/generate
Generate a new ATS-friendly resume.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "template": "modern", // Optional: "modern", "classic", "minimal"
  "includeSkills": true,
  "includeExperience": true,
  "includeEducation": true,
  "includeCertifications": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Resume generated successfully",
  "data": {
    "id": 1,
    "filename": "resume_john_doe_20241201.pdf",
    "downloadUrl": "/api/resume/download/1",
    "createdAt": "2024-12-01T10:30:00Z"
  }
}
```

### GET /resume/download/:id
Download generated resume PDF.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="resume.pdf"
```

### GET /resume/list
Get list of user's generated resumes.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "filename": "resume_john_doe_20241201.pdf",
      "downloadUrl": "/api/resume/download/1",
      "createdAt": "2024-12-01T10:30:00Z"
    }
  ]
}
```

### DELETE /resume/:id
Delete a resume.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

## Recruiter Endpoints

### GET /recruiter/profile
Get recruiter profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "user_id": 2,
    "company_name": "Tech Recruiters Inc",
    "contact_person": "Jane Smith",
    "company_size": "50-100",
    "industry": "Technology"
  }
}
```

### PUT /recruiter/profile
Update recruiter profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "company_name": "Tech Recruiters Inc",
  "contact_person": "Jane Smith",
  "company_size": "50-100",
  "industry": "Technology"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    // Updated profile data
  }
}
```

### GET /recruiter/candidates
Search and list job seeker candidates.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `search` (optional): Search term for skills, location, or name
- `skills` (optional): Comma-separated list of required skills
- `location` (optional): Filter by location
- `experience` (optional): Minimum years of experience
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 10)

**Example:**
```
GET /recruiter/candidates?search=javascript&location=New York&experience=2&page=1&limit=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "candidates": [
      {
        "id": 1,
        "full_name": "John Doe",
        "location": "New York, NY",
        "skills": ["JavaScript", "React", "Node.js"],
        "experience_summary": "3 years of web development experience",
        "profile_completion": 85
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalResults": 45,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### GET /recruiter/candidates/:id
Get detailed candidate profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "full_name": "John Doe",
    "phone": "+1234567890",
    "location": "New York, NY",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": [
      {
        "company": "Tech Corp",
        "position": "Software Developer",
        "duration": "2020-2023",
        "description": "Developed web applications"
      }
    ],
    "education": [
      {
        "institution": "University XYZ",
        "degree": "Computer Science",
        "year": "2020"
      }
    ],
    "certifications": ["AWS Certified Developer"],
    "profile_completion": 85,
    "last_updated": "2024-12-01T10:30:00Z"
  }
}
```

## Error Codes

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (e.g., email already exists)
- `422` - Validation Error
- `500` - Internal Server Error

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Invalid request data",
  "error": "Validation failed"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Authentication required",
  "error": "No token provided"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Access denied",
  "error": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Resource not found",
  "error": "User not found"
}
```

**422 Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "email": ["Email is required"],
    "password": ["Password must be at least 6 characters"]
  }
}
```

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Something went wrong"
}
```

## Rate Limiting
- API requests are limited to 100 requests per minute per IP address
- Authenticated users have a higher limit of 500 requests per minute
- When rate limit is exceeded, API returns status 429 with retry-after header

## Data Formats

### Date Format
All dates are returned in ISO 8601 format:
```
2024-12-01T10:30:00Z
```

### Skills Format
Skills are stored as JSON arrays:
```json
["JavaScript", "React", "Node.js", "Python"]
```

### Experience Format
Experience is stored as JSON array of objects:
```json
[
  {
    "company": "Company Name",
    "position": "Job Title",
    "duration": "2020-2023",
    "description": "Job description and achievements"
  }
]
```

### Education Format
Education is stored as JSON array of objects:
```json
[
  {
    "institution": "University Name",
    "degree": "Degree Name",
    "year": "2020",
    "description": "Additional details (optional)"
  }
]
```

## Testing
For testing purposes, you can use the following test accounts:

**Job Seeker:**
- Email: jobseeker@test.com
- Password: password123

**Recruiter:**
- Email: recruiter@test.com  
- Password: password123

## Support
For API support and issues, please refer to the project documentation or contact the development team.