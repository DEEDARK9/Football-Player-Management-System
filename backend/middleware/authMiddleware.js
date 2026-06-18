const jwt = require('jsonwebtoken');
const User = require('../models/User');

// middleware to protect routes - checks if user is logged in
const protect = async (req, res, next) => {
    let token;

    // check if token exists in the Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // grab the token (split "Bearer <token>")
            token = req.headers.authorization.split(' ')[1];

            // verify the token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // find user from the token's id, exclude password
            req.user = await User.findById(decoded.id).select('-password');

            next(); // move on to the next middleware/route
        } catch (error) {
            console.log(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
