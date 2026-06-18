const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// protected route (need to be logged in)
router.get('/profile', protect, getUserProfile);

module.exports = router;
