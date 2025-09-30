// routes/publicRoutes.js (Complete Replacement)

const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const mongoose = require('mongoose');

// @route   POST /api/public/verify
// @desc    Verify a certificate using its unique hash (QR Code link)
// @access  Public (Used by Recruiter/external verifiers from visitor.html)
router.post('/verify', async (req, res) => {
    const { qrHash } = req.body;

    try {
        const certificate = await Certificate.findOne({ qrHash })
            .populate('student', 'name rollNo dept'); // Get student info

        if (!certificate) {
            return res.status(404).json({ message: 'Certificate not found or invalid hash.' });
        }

        if (certificate.status !== 'Approved') {
            return res.status(403).json({ 
                message: `Verification Failed: Certificate status is ${certificate.status}.`,
                status: certificate.status
            });
        }
        
        // Success: return verified details
        res.json({
            message: 'Certificate successfully verified.',
            status: 'Valid',
            certificate: {
                eventName: certificate.eventName,
                studentName: certificate.student.name,
                rollNo: certificate.student.rollNo,
                domain: certificate.domain,
                verificationDate: certificate.verificationDate,
                // In a real app, this should be a temporary, secured URL to the file
                originalFile: certificate.filePath, 
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error during verification.' });
    }
});

// @route   GET /api/public/home-data
// @desc    Get general data for the index.html page (stats, events, news)
// @access  Public
router.get('/home-data', async (req, res) => {
    try {
        const studentCount = await mongoose.model('User').countDocuments({ role: 'Student' });
        const approvedCertCount = await mongoose.model('Certificate').countDocuments({ status: 'Approved' });
        
        // Hardcoded or dynamically generated content placeholders
        res.json({
            stats: {
                students: studentCount,
                certificatesIssued: approvedCertCount,
                placementRate: '85%',
            },
            events: [
                { title: "SIH 2025 Final", date: "30 SEP", status: "upcoming", location: "Main Auditorium" },
                { title: "NCC Certificate Distribution", date: "25 SEP", status: "completed", location: "Clubs Office" },
            ],
            notices: [
                { title: "Academic Calendar 2025-26", file: "assets/pdf/sample1.pdf" },
                { title: "Placement Drive Schedule", file: "assets/pdf/sample2.pdf" },
            ]
        });
    } catch (error) {
         res.status(500).json({ message: 'Failed to retrieve home page data.' });
    }
});

module.exports = router;