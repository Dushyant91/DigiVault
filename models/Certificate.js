// models/Certificate.js (Complete Replacement)

const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    eventName: {
        type: String,
        required: true,
        trim: true,
    },
    domain: {
        type: String, 
        required: true,
    },
    subdomain: {
        type: String,
    },
    description: {
        type: String,
        maxlength: 500,
    },
    filePath: {
        type: String, 
        required: true,
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
    },
    submissionDate: {
        type: Date,
        default: Date.now,
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    verificationDate: {
        type: Date,
    },
    qrHash: {
        type: String,
        unique: true,
        required: true,
    }
}, {
    timestamps: true,
});

const Certificate = mongoose.model('Certificate', certificateSchema);
module.exports = Certificate;