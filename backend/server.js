
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const authRoutes = require('./routes/authRoutes');
const providerRoutes = require('./routes/providerRoutes');
const serviceRoutes = require('./routes/serviceRoutes');


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
    res.send('Welcome to ServiceHub Backend!');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/provider', providerRoutes);
app.use('/api/services', serviceRoutes);


// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/servicehub')
    .then(() => {
        console.log('MongoDB Connected Successfully');

        app.listen(5000, () => {
            console.log('Server running on port 5000');
        });
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message);
    });
