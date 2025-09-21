@echo off
REM Set base directory
set BASE_DIR=E:\AI Projects

REM Create folders
mkdir "%BASE_DIR%\backend"
mkdir "%BASE_DIR%\backend\uploads"
mkdir "%BASE_DIR%\backend\uploads\resumes"
mkdir "%BASE_DIR%\backend\src"
mkdir "%BASE_DIR%\backend\src\config"
mkdir "%BASE_DIR%\backend\src\models"
mkdir "%BASE_DIR%\backend\src\routes"
mkdir "%BASE_DIR%\backend\src\controllers"
mkdir "%BASE_DIR%\backend\src\middleware"
mkdir "%BASE_DIR%\backend\src\services"
mkdir "%BASE_DIR%\backend\src\utils"

mkdir "%BASE_DIR%\frontend"
mkdir "%BASE_DIR%\frontend\public"
mkdir "%BASE_DIR%\frontend\src"
mkdir "%BASE_DIR%\frontend\src\components"
mkdir "%BASE_DIR%\frontend\src\components\common"
mkdir "%BASE_DIR%\frontend\src\components\auth"
mkdir "%BASE_DIR%\frontend\src\components\jobseeker"
mkdir "%BASE_DIR%\frontend\src\components\recruiter"
mkdir "%BASE_DIR%\frontend\src\pages"
mkdir "%BASE_DIR%\frontend\src\services"
mkdir "%BASE_DIR%\frontend\src\utils"
mkdir "%BASE_DIR%\frontend\src\contexts"
mkdir "%BASE_DIR%\frontend\src\hooks"
mkdir "%BASE_DIR%\frontend\src\styles"

mkdir "%BASE_DIR%\database"
mkdir "%BASE_DIR%\database\migrations"
mkdir "%BASE_DIR%\database\seeds"

mkdir "%BASE_DIR%\docs"

REM Create files
echo. > "%BASE_DIR%\backend\src\config\database.js"
echo. > "%BASE_DIR%\backend\src\config\config.js"

echo. > "%BASE_DIR%\backend\src\models\User.js"
echo. > "%BASE_DIR%\backend\src\models\JobSeeker.js"
echo. > "%BASE_DIR%\backend\src\models\Recruiter.js"
echo. > "%BASE_DIR%\backend\src\models\Resume.js"

echo. > "%BASE_DIR%\backend\src\routes\auth.js"
echo. > "%BASE_DIR%\backend\src\routes\jobseeker.js"
echo. > "%BASE_DIR%\backend\src\routes\recruiter.js"
echo. > "%BASE_DIR%\backend\src\routes\resume.js"

echo. > "%BASE_DIR%\backend\src\controllers\authController.js"
echo. > "%BASE_DIR%\backend\src\controllers\jobseekerController.js"
echo. > "%BASE_DIR%\backend\src\controllers\recruiterController.js"
echo. > "%BASE_DIR%\backend\src\controllers\resumeController.js"

echo. > "%BASE_DIR%\backend\src\middleware\auth.js"
echo. > "%BASE_DIR%\backend\src\middleware\validation.js"

echo. > "%BASE_DIR%\backend\src\services\resumeGenerator.js"
echo. > "%BASE_DIR%\backend\src\services\chatbotService.js"
echo. > "%BASE_DIR%\backend\src\services\pdfService.js"

echo. > "%BASE_DIR%\backend\src\utils\helpers.js"
echo. > "%BASE_DIR%\backend\src\utils\constants.js"

echo. > "%BASE_DIR%\backend\src\app.js"
echo. > "%BASE_DIR%\backend\server.js"
echo. > "%BASE_DIR%\backend\package.json"

echo. > "%BASE_DIR%\frontend\public\index.html"
echo. > "%BASE_DIR%\frontend\public\favicon.ico"
echo. > "%BASE_DIR%\frontend\public\manifest.json"

echo. > "%BASE_DIR%\frontend\src\components\common\Header.jsx"
echo. > "%BASE_DIR%\frontend\src\components\common\Footer.jsx"
echo. > "%BASE_DIR%\frontend\src\components\common\Loader.jsx"
echo. > "%BASE_DIR%\frontend\src\components\common\ProtectedRoute.jsx"

echo. > "%BASE_DIR%\frontend\src\components\auth\Login.jsx"
echo. > "%BASE_DIR%\frontend\src\components\auth\Register.jsx"
echo. > "%BASE_DIR%\frontend\src\components\auth\RoleSelection.jsx"

echo. > "%BASE_DIR%\frontend\src\components\jobseeker\Dashboard.jsx"
echo. > "%BASE_DIR%\frontend\src\components\jobseeker\Profile.jsx"
echo. > "%BASE_DIR%\frontend\src\components\jobseeker\Chatbot.jsx"
echo. > "%BASE_DIR%\frontend\src\components\jobseeker\ResumeBuilder.jsx"
echo. > "%BASE_DIR%\frontend\src\components\jobseeker\ResumePreview.jsx"

echo. > "%BASE_DIR%\frontend\src\components\recruiter\Dashboard.jsx"
echo. > "%BASE_DIR%\frontend\src\components\recruiter\ProfileSearch.jsx"
echo. > "%BASE_DIR%\frontend\src\components\recruiter\CandidateList.jsx"
echo. > "%BASE_DIR%\frontend\src\components\recruiter\CandidateProfile.jsx"

echo. > "%BASE_DIR%\frontend\src\pages\Home.jsx"
echo. > "%BASE_DIR%\frontend\src\pages\About.jsx"
echo. > "%BASE_DIR%\frontend\src\pages\Contact.jsx"

echo. > "%BASE_DIR%\frontend\src\services\api.js"
echo. > "%BASE_DIR%\frontend\src\services\authService.js"
echo. > "%BASE_DIR%\frontend\src\services\jobseekerService.js"
echo. > "%BASE_DIR%\frontend\src\services\recruiterService.js"

echo. > "%BASE_DIR%\frontend\src\utils\constants.js"
echo. > "%BASE_DIR%\frontend\src\utils\helpers.js"
echo. > "%BASE_DIR%\frontend\src\utils\validation.js"

echo. > "%BASE_DIR%\frontend\src\contexts\AuthContext.jsx"
echo. > "%BASE_DIR%\frontend\src\contexts\ThemeContext.jsx"

echo. > "%BASE_DIR%\frontend\src\hooks\useAuth.js"
echo. > "%BASE_DIR%\frontend\src\hooks\useLocalStorage.js"

echo. > "%BASE_DIR%\frontend\src\styles\globals.css"
echo. > "%BASE_DIR%\frontend\src\styles\components.css"

echo. > "%BASE_DIR%\frontend\App.jsx"
echo. > "%BASE_DIR%\frontend\index.js"
echo. > "%BASE_DIR%\frontend\package.json"
echo. > "%BASE_DIR%\frontend\README.md"

echo. > "%BASE_DIR%\database\migrations\001_create_users.sql"
echo. > "%BASE_DIR%\database\migrations\002_create_jobseekers.sql"
echo. > "%BASE_DIR%\database\migrations\003_create_recruiters.sql"
echo. > "%BASE_DIR%\database\migrations\004_create_resumes.sql"

echo. > "%BASE_DIR%\database\seeds\sample_data.sql"

echo. > "%BASE_DIR%\docs\API_DOCUMENTATION.md"
echo. > "%BASE_DIR%\docs\SETUP_GUIDE.md"
echo. > "%BASE_DIR%\docs\DEPLOYMENT.md"

echo. > "%BASE_DIR%\.gitignore"
echo. > "%BASE_DIR%\README.md"
echo. > "%BASE_DIR%\docker-compose.yml"

echo Project structure created successfully at %BASE_DIR%
pause
