 # Setup Guide - Job Platform MVP

This guide will help you set up the Job Platform MVP on your local machine for development and testing.

## Prerequisites

Before starting, make sure you have the following installed on your system:

- **Node.js** (v16 or higher) - [Download from nodejs.org](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download from mysql.com](https://dev.mysql.com/downloads/)
- **Git** - [Download from git-scm.com](https://git-scm.com/)
- **Code Editor** (VS Code recommended) - [Download from code.visualstudio.com](https://code.visualstudio.com/)

## Installation Steps

### 1. Clone or Set Up the Project

If you're setting up from the file structure, create the project directory and navigate to it:

```bash
mkdir job-platform-mvp
cd job-platform-mvp
```

Copy all the provided files according to the file structure document.

### 2. Database Setup

#### 2.1 Create MySQL Database

1. Open MySQL Command Line or MySQL Workbench
2. Create a new database:

```sql
CREATE DATABASE job_platform_db;
```

3. Create a database user (optional but recommended):

```sql
CREATE USER 'job_platform_user'@'localhost' IDENTIFIED BY 'your_password_here';
GRANT ALL PRIVILEGES ON job_platform_db.* TO 'job_platform_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 2.2 Run Database Migrations

Execute the migration files in order:

```bash
cd database/migrations
```

Run each migration file:

```sql
-- Connect to your database first
USE job_platform_db;

-- Run migrations in order
SOURCE 001_create_users.sql;
SOURCE 002_create_jobseekers.sql;
SOURCE 003_create_recruiters.sql;
SOURCE 004_create_resumes.sql;
```

#### 2.3 Seed Sample Data (Optional)

```sql
SOURCE ../seeds/sample_data.sql;
```

### 3. Backend Setup

#### 3.1 Install Dependencies

```bash
cd backend
npm install
```

#### 3.2 Environment Configuration

Create a `.env` file in the backend directory:

```bash
touch .env
```

Add the following configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=job_platform_db
DB_USER=root
DB_PASSWORD=proot

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRES_IN=7d

# File Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

**Important:** Replace `your_password_here` and `your_super_secret_jwt_key_here_make_it_long_and_random` with your actual values.

#### 3.3 Create Upload Directory

```bash
mkdir -p uploads/resumes
```

#### 3.4 Start Backend Server

```bash
npm run dev
```

The backend server should start on `http://localhost:5000`

### 4. Frontend Setup

#### 4.1 Install Dependencies

Open a new terminal and navigate to frontend directory:

```bash
cd frontend
npm install
```

#### 4.2 Environment Configuration

Create a `.env` file in the frontend directory:

```bash
touch .env
```

Add the following configuration:

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Job Platform MVP
REACT_APP_VERSION=1.0.0
```

#### 4.3 Start Frontend Server

```bash
npm start
```

The frontend should start on `http://localhost:3000`

### 5. Docker Setup (Alternative)

If you prefer using Docker, you can use the provided `docker-compose.yml`:

#### 5.1 Install Docker

Make sure you have Docker and Docker Compose installed on your system.

#### 5.2 Environment Setup

Create a `.env` file in the root directory:

```env
# Database
MYSQL_ROOT_PASSWORD=rootpassword
MYSQL_DATABASE=job_platform_db
MYSQL_USER=job_platform_user
MYSQL_PASSWORD=userpassword

# Backend
JWT_SECRET=your_super_secret_jwt_key_here
FRONTEND_URL=http://localhost:3000
```

#### 5.3 Start Services

```bash
docker-compose up -d
```

This will start:
- MySQL database on port 3306
- Backend API on port 5000
- Frontend app on port 3000

#### 5.4 Run Migrations (Docker)

```bash
# Connect to MySQL container
docker-compose exec mysql mysql -u job_platform_user -p job_platform_db

# Run migration files
SOURCE /docker-entrypoint-initdb.d/001_create_users.sql;
SOURCE /docker-entrypoint-initdb.d/002_create_jobseekers.sql;
SOURCE /docker-entrypoint-initdb.d/003_create_recruiters.sql;
SOURCE /docker-entrypoint-initdb.d/004_create_resumes.sql;
```

### 6. Testing the Setup

#### 6.1 Backend Health Check

Visit `http://localhost:5000/api/health` - you should see a success response.

#### 6.2 Frontend Access

Visit `http://localhost:3000` - you should see the homepage.

#### 6.3 Database Connection

Check if the backend connects to the database by looking at the console logs when the server starts.

### 7. Creating Test Accounts

You can create test accounts through the registration form or use the sample data provided in the seeds file.

**Default Test Accounts (if you ran the seed file):**

Job Seeker:
- Email: jobseeker@test.com
- Password: password123

Recruiter:
- Email: recruiter@test.com
- Password: password123

### 8. Development Workflow

#### 8.1 File Structure

Your project structure should look like this:

```
job-platform-mvp/
├── backend/           # Node.js/Express backend
├── frontend/          # React frontend
├── database/          # SQL migration and seed files
├── docs/             # Documentation
├── docker-compose.yml # Docker configuration
└── README.md         # Project readme
```

#### 8.2 Running in Development Mode

1. **Backend** (Terminal 1):
```bash
cd backend
npm run dev
```

2. **Frontend** (Terminal 2):
```bash
cd frontend
npm start
```

3. **Database**: Make sure MySQL is running

#### 8.3 Making Changes

- Backend changes: Files are watched automatically with nodemon
- Frontend changes: React will hot reload automatically
- Database changes: Create new migration files in `database/migrations/`

### 9. Troubleshooting

#### 9.1 Common Issues

**Backend won't start:**
- Check if MySQL is running
- Verify database credentials in `.env`
- Ensure port 5000 is not in use

**Frontend won't start:**
- Check if Node.js version is 16+
- Try deleting `node_modules` and run `npm install` again
- Ensure port 3000 is not in use

**Database connection failed:**
- Verify MySQL is running
- Check database credentials
- Ensure database exists

**CORS errors:**
- Verify `FRONTEND_URL` in backend `.env`
- Check if both servers are running

#### 9.2 Logs and Debugging

**Backend logs:**
- Console output shows server status and errors
- Check network tab in browser for API errors

**Frontend logs:**
- Browser console shows React errors
- Network tab shows API request/response

**Database logs:**
- Check MySQL error logs
- Use MySQL Workbench for debugging queries

### 10. Next Steps

Once setup is complete:

1. **Test Registration**: Create job seeker and recruiter accounts
2. **Test Profile Creation**: Fill out job seeker profile using the chatbot
3. **Test Resume Generation**: Generate and download a resume
4. **Test Recruiter Features**: Search for candidates as a recruiter
5. **API Testing**: Use tools like Postman to test API endpoints

### 11. Production Considerations

For production deployment, consider:

- Use environment-specific configuration files
- Set up proper SSL certificates
- Configure production database with proper security
- Set up logging and monitoring
- Implement proper backup strategies
- Use process managers like PM2 for Node.js

### 12. Getting Help

If you encounter issues:

1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check if all required services are running
5. Review the API documentation for endpoint usage

For additional support, refer to the project documentation or create an issue in the project repository.
