// routes/dashboardRoutes.js (Complete Replacement)

const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const Certificate = require('../models/Certificate');
const User = require('../models/User');

// @route   GET /api/dashboard/faculty-stats
// @desc    Get stats for Faculty/Admin dashboard
// @access  Private (Faculty/Admin)
router.get('/faculty-stats', protect, restrictTo('Faculty', 'Admin'), async (req, res) => {
    try {
        const pendingCount = await Certificate.countDocuments({ status: 'Pending' });
        const approvedCount = await Certificate.countDocuments({ verifiedBy: req.user._id, status: 'Approved' });
        
        const totalStudents = await User.countDocuments({ role: 'Student' });
        const attendancePercentage = 85; // Hardcoded simulation

        res.json({
            pendingCount,
            approvedCount,
            attendance: {
                percentage: attendancePercentage,
                presentCount: Math.round(totalStudents * (attendancePercentage / 100)),
                total: totalStudents
            },
            requestsCount: 2 
        });

    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve faculty dashboard data.' });
    }
});

// @route   GET /api/dashboard/recruiter-analytics
// @desc    Get data for Recruiter analytics dashboard
// @access  Private (Recruiter/Admin)
router.get('/recruiter-analytics', protect, restrictTo('Recruiter', 'Admin'), async (req, res) => {
    try {
        const allCertificates = await Certificate.find({ status: 'Approved' });
        const totalStudents = await User.countDocuments({ role: 'Student' });
        const jobPostsCount = await mongoose.model('JobPost').countDocuments({ status: 'Active' });

        const domainDistribution = allCertificates.reduce((acc, cert) => {
            acc[cert.domain] = (acc[cert.domain] || 0) + 1;
            return acc;
        }, {});

        res.json({
            totalStudents,
            certifiedStudents: allCertificates.length,
            jobPostsCount,
            verificationRate: ((allCertificates.length / totalStudents) * 100).toFixed(1),
            domainDistribution,
            // Hardcoded top achievers for display
            topAchievers: [
                { name: "Rajesh Kumar", rollNo: "S301", badges: 10, branch: "CSE", skills: ["Python", "AI/ML"] },
                { name: "Ananya Singh", rollNo: "S201", badges: 9, branch: "CSE", skills: ["Leadership", "Public Speaking"] },
            ]
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve recruiter dashboard data.' });
    }
});

module.exports = router;