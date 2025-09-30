// routes/jobRoutes.js (Complete Replacement)

const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const JobPost = require('../models/JobPost');

// @route   POST /api/jobs/post
// @desc    Post a new job/opportunity
// @access  Private (Recruiter)
router.post('/post', protect, restrictTo('Recruiter', 'Admin'), async (req, res) => {
    const { postType, title, description, deadline, contactEmail } = req.body;

    if (!postType || !title || !description || !deadline || !contactEmail) {
        return res.status(400).json({ message: 'Missing required job posting details.' });
    }

    try {
        const newPost = await JobPost.create({
            recruiter: req.user._id,
            postType,
            title,
            description,
            deadline,
            contactEmail,
            status: 'Active',
        });

        res.status(201).json({ message: 'Opportunity posted successfully.', post: newPost });
    } catch (error) {
        res.status(500).json({ message: 'Failed to create job post.', error: error.message });
    }
});

// @route   GET /api/jobs/active
// @desc    Get all active job posts (For Student/Home view)
// @access  Public
router.get('/active', async (req, res) => {
    try {
        const activePosts = await JobPost.find({ status: 'Active', deadline: { $gte: new Date() } })
            .populate('recruiter', 'name company')
            .sort({ createdAt: -1 });

        res.json(activePosts);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve active jobs.' });
    }
});

module.exports = router;