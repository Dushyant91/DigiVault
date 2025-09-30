// server.js (Complete Replacement)

const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables
dotenv.config();

// Initialize Express App
const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware Setup ---
app.use(express.json()); // Body parser for JSON data
app.use(cors({
    // Allow frontend to communicate (adjust origin if needed)
    origin: 'http://127.0.0.1:5500', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
}));


// --- Database Connection ---
const DB_URI = process.env.MONGO_URI;
mongoose.connect(DB_URI)
    .then(() => console.log('✅ MongoDB connection established successfully.'))
    .catch(err => console.error('❌ MongoDB connection error:', err));


// --- Import Routes ---
const authRoutes = require('./routes/authRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const publicRoutes = require('./routes/publicRoutes');
const jobRoutes = require('./routes/jobRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');


// --- Define Endpoints ---
app.get('/', (req, res) => {
    res.send('SIH 2025 Smart Campus Backend is running!');
});

// Primary Feature Routes
app.use('/api/auth', authRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/jobs', jobRoutes);

// General Data Routes
app.use('/api/public', publicRoutes);
app.use('/api/dashboard', dashboardRoutes);


// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});