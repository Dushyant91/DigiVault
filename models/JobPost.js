// models/JobPost.js (Complete Replacement)

const mongoose = require('mongoose');

const jobPostSchema = new mongoose.Schema({
    recruiter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    postType: {
        type: String,
        enum: ['job', 'event', 'internship', 'workshop'],
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    deadline: {
        type: Date,
        required: true,
    },
    contactEmail: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['Active', 'Expired', 'Draft'],
        default: 'Active',
    }
}, {
    timestamps: true,
});

const JobPost = mongoose.model('JobPost', jobPostSchema);
module.exports = JobPost;