const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const router = express.Router();

// Database pool configuration
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Helper function to generate JWT token
function generateToken(user) {
    return jwt.sign(
        { 
            userId: user.id, 
            email: user.email, 
            userType: user.user_type 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
}

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access token required'
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                message: 'Invalid or expired token'
            });
        }
        req.user = user;
        next();
    });
};

// ... Keep the top part as-is

// Register endpoint
router.post('/register', async (req, res) => {
    let connection;
    
    try {
        connection = await pool.getConnection();
        const { email, password, role, firstName, lastName, name, companyName } = req.body;

        // Handle both old format (name) and new format (firstName, lastName)
        let finalFirstName = firstName || '';
        let finalLastName = lastName || '';
        if (!firstName && !lastName && name) {
            const nameParts = name.trim().split(' ');
            finalFirstName = nameParts[0] || '';
            finalLastName = nameParts.slice(1).join(' ') || '';
        }

        // Ensure companyName is always defined to prevent backend crash
        let finalCompanyName = companyName?.trim() || '';

        console.log('Registration attempt:', { 
            email, 
            role, 
            firstName: finalFirstName, 
            lastName: finalLastName, 
            companyName: finalCompanyName
        });

        // Validation
        if (!email || !password || !role) {
            return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
        }

        const [existingUsers] = await connection.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ success: false, message: 'User with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        let userType = role.toLowerCase();
        if (role === 'jobseeker' || role === 'Job Seeker') userType = 'jobseeker';
        if (role === 'recruiter' || role === 'Recruiter') userType = 'recruiter';

        await connection.beginTransaction();

        try {
            const [userResult] = await connection.execute(
                'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
                [email, hashedPassword, userType]
            );
            const userId = userResult.insertId;

            if (userType === 'jobseeker') {
                await connection.execute(
                    'INSERT INTO jobseekers (user_id, full_name) VALUES (?, ?)',
                    [userId, `${finalFirstName} ${finalLastName}`.trim()]
                );
            } else {
                // Only throw error if recruiter tries to register with empty companyName
                if (!finalCompanyName) {
                    throw new Error('Company name is required for recruiters');
                }

                const contactPerson = `${finalFirstName} ${finalLastName}`.trim();
                await connection.execute(
                    'INSERT INTO recruiters (user_id, contact_person, company_name) VALUES (?, ?, ?)',
                    [userId, contactPerson, finalCompanyName]
                );
            }

            await connection.commit();

            const token = generateToken({ id: userId, email, user_type: userType });

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                token,
                user: {
                    id: userId,
                    email,
                    userType,
                    firstName: finalFirstName,
                    lastName: finalLastName,
                    name: `${finalFirstName} ${finalLastName}`.trim(),
                    companyName: userType === 'recruiter' ? finalCompanyName : undefined
                }
            });

        } catch (transactionError) {
            if (connection) await connection.rollback();
            throw transactionError;
        }

    } catch (error) {
        console.error('Registration error:', error);
        if (error.message.includes('Company name is required')) {
            res.status(400).json({ success: false, message: error.message });
        } else if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ success: false, message: 'User with this email already exists' });
        } else {
            res.status(500).json({ success: false, message: 'Server error during registration. Please try again.' });
        }
    } finally {
        if (connection) connection.release();
    }
});

// Login endpoint
router.post('/login', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const [users] = await connection.execute(
            'SELECT id, email, password_hash AS password, role AS user_type FROM users WHERE email = ?',
            [email]
        );
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            data: { token, user: { id: user.id, email: user.email, userType: user.user_type } }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error during login. Please try again.' });
    } finally {
        if (connection) connection.release();
    }
});

// Get current user profile endpoint
router.get('/me', authenticateToken, async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const userId = req.user.userId;

        const [users] = await connection.execute(
            'SELECT id, email, role AS user_type, created_at FROM users WHERE id = ?',
            [userId]
        );
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const user = users[0];
        let profileData = {};

        if (user.user_type === 'jobseeker') {
            const [jobseekers] = await connection.execute(
                'SELECT user_id, full_name, phone, location, skills, experience, education, certifications, profile_summary, linkedin_url, github_url, portfolio_url, profile_completion_score, is_job_ready, is_profile_public, created_at, updated_at FROM jobseekers WHERE user_id = ?',
                [userId]
            );
            if (jobseekers.length > 0) {
                const js = jobseekers[0];
                const nameParts = (js.full_name || '').trim().split(' ');
                profileData = {
                    ...js,
                    firstName: nameParts[0] || '',
                    lastName: nameParts.slice(1).join(' ') || ''
                };
            }
        } else {
            const [recruiters] = await connection.execute(
                'SELECT user_id, contact_person, company_name FROM recruiters WHERE user_id = ?',
                [userId]
            );
            profileData = recruiters[0] || {};
        }

        res.json({ success: true, user: { ...user, profile: profileData } });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Server error while fetching profile' });
    } finally {
        if (connection) connection.release();
    }
});

// Logout endpoint
router.post('/logout', authenticateToken, (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

// Change password endpoint
router.post('/change-password', authenticateToken, async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        const { currentPassword, newPassword, confirmNewPassword } = req.body;
        const userId = req.user.userId;

        if (!currentPassword || !newPassword || !confirmNewPassword) {
            return res.status(400).json({ success: false, message: 'All password fields are required' });
        }
        if (newPassword !== confirmNewPassword) {
            return res.status(400).json({ success: false, message: 'New passwords do not match' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
        }

        const [users] = await connection.execute('SELECT password_hash AS password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isValidPassword = await bcrypt.compare(currentPassword, users[0].password);
        if (!isValidPassword) {
            return res.status(401).json({ success: false, message: 'Current password is incorrect' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 12);
        await connection.execute(
            'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [hashedNewPassword, userId]
        );

        res.json({ success: true, message: 'Password changed successfully' });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, message: 'Server error while changing password' });
    } finally {
        if (connection) connection.release();
    }
});

module.exports = router;
