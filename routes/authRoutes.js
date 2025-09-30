// routes/authRoutes.js (Complete Replacement)

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper function to generate JWT
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '1d',
    });
};

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
    const { username, password, role } = req.body;

    try {
        const user = await User.findOne({ username });

        if (!user || user.role !== role) {
            return res.status(401).json({ message: 'Invalid credentials or role mismatch.' });
        }

        if (await user.matchPassword(password)) {
            res.json({
                _id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
                dept: user.dept,
                company: user.company,
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid password.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error during login.' });
    }
});

// @route   POST /api/auth/register
// @desc    Register a new user (FOR INITIAL SETUP ONLY)
// @access  Public (Used to populate initial dummy users)
router.post('/register', async (req, res) => {
    const { name, username, email, password, role, rollNo, dept, company } = req.body;

    if (!name || !username || !email || !password || !role) {
        return res.status(400).json({ message: 'Missing required registration fields.' });
    }

    try {
        if (await User.findOne({ username })) {
            return res.status(400).json({ message: 'User already exists.' });
        }

        const user = await User.create({
            name, username, email, password, role,
            rollNo: role === 'Student' ? rollNo : undefined,
            dept: role === 'Student' || role === 'Faculty' ? dept : undefined,
            company: role === 'Recruiter' ? company : undefined,
        });

        res.status(201).json({
            message: `User ${user.name} registered as ${user.role}.`,
            _id: user._id,
            name: user.name,
            role: user.role,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration.', error: error.message });
    }
});

module.exports = router;