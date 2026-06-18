const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// middleware
app.use(cors());
app.use(express.json()); // parse JSON bodies
app.use(express.urlencoded({ extended: false }));

// routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/football', require('./routes/footballRoutes'));
app.use('/api/players', require('./routes/playerRoutes'));

// simple test route
app.get('/', (req, res) => {
    res.json({ message: 'Football Management API is running 🏈' });
});

module.exports = app;
