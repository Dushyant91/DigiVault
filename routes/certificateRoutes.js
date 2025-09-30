// routes/certificateRoutes.js (Complete Replacement)

const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const Certificate = require('../models/Certificate');
const crypto = require('crypto');

// --- STUDENT ACCESS (Protected) ---

// @route   POST /api/certificates/submit
// @desc    Submit a new certificate for verification
// @access  Private (Student)
router.post('/submit', protect, restrictTo('Student'), async (req, res) => {
    const { eventName, domain, subdomain, description, filePath } = req.body;

    if (!eventName || !domain || !filePath) {
        return res.status(400).json({ message: 'Missing required certificate details.' });
    }

    try {
        const qrHash = crypto.randomBytes(20).toString('hex');
        
        const newCertificate = await Certificate.create({
            student: req.user._id,
            eventName, domain, subdomain, description, filePath, qrHash, status: 'Pending',
        });

        res.status(201).json({ 
            message: 'Certificate submitted successfully for verification.', 
            certificate: newCertificate 
        });
    } catch (error) {
        res.status(500).json({ message: 'Failed to submit certificate.', error: error.message });
    }
});

// @route   GET /api/certificates/my-status
// @desc    Get all certificates submitted by the logged-in student
// @access  Private (Student)
router.get('/my-status', protect, restrictTo('Student'), async (req, res) => {
    try {
        const certificates = await Certificate.find({ student: req.user._id }).sort({ submissionDate: -1 });
        res.json(certificates);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve certificate status.' });
    }
});

// --- FACULTY ACCESS (Protected) ---

// @route   GET /api/certificates/pending
// @desc    Get all certificates pending verification (Faculty queue)
// @access  Private (Faculty/Admin)
router.get('/pending', protect, restrictTo('Faculty', 'Admin'), async (req, res) => {
    try {
        // Find students associated with the certificates to get name/rollNo/dept
        const certificates = await Certificate.find({ status: 'Pending' })
            .populate('student', 'name rollNo dept');
        
        res.json(certificates);
    } catch (error) {
        res.status(500).json({ message: 'Failed to retrieve verification queue.' });
    }
});

// @route   PATCH /api/certificates/:id/approve
// @desc    Approve a pending certificate
// @access  Private (Faculty/Admin)
router.patch('/:id/approve', protect, restrictTo('Faculty', 'Admin'), async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id);

        if (!certificate) return res.status(404).json({ message: 'Certificate not found.' });
        if (certificate.status !== 'Pending') return res.status(400).json({ message: 'Certificate is not pending verification.' });

        certificate.status = 'Approved';
        certificate.verifiedBy = req.user._id;
        certificate.verificationDate = Date.now();
        await certificate.save();

        res.json({ message: 'Certificate approved successfully.', certificate });
    } catch (error) {
        res.status(500).json({ message: 'Failed to approve certificate.' });
    }
});

// @route   PATCH /api/certificates/:id/reject
// @desc    Reject a pending certificate
// @access  Private (Faculty/Admin)
router.patch('/:id/reject', protect, restrictTo('Faculty', 'Admin'), async (req, res) => {
    const { reason } = req.body;
    
    try {
        const certificate = await Certificate.findById(req.params.id);

        if (!certificate) return res.status(404).json({ message: 'Certificate not found.' });
        if (certificate.status !== 'Pending') return res.status(400).json({ message: 'Certificate is not pending verification.' });
        
        certificate.status = 'Rejected';
        certificate.verificationDate = Date.now();
        // The rejection reason is not explicitly stored in the model but can be logged.
        
        await certificate.save();

        res.json({ message: 'Certificate rejected successfully.', certificate });
    } catch (error) {
        res.status(500).json({ message: 'Failed to reject certificate.' });
    }
});

module.exports = router;