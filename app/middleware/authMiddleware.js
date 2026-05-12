const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Auth shield
const protect = async (req, res, next) => {
    let token;

    // Get token
    if (req.cookies.accessToken) {
        token = req.cookies.accessToken;
    }

    // Check token
    if (!token) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({ success: false, message: 'Unauthorized access' });
        }
        return res.redirect('/login');
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        req.user = await User.findById(decoded.id);

        // Pass user
        res.locals.user = req.user;
        next();
    } catch (err) {
        // Token error
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }
        res.redirect('/login');
    }
};

// Role shield
const authorize = (...roles) => {
    return (req, res, next) => {
        // Check role
        if (!roles.includes(req.user.role)) {
            if (req.xhr || req.path.startsWith('/api/')) {
                return res.status(403).json({ success: false, message: 'Forbidden access' });
            }
            req.flash('error_msg', 'Access denied');
            return res.redirect('/dashboard');
        }
        next();
    };
};

// Global user setter
const setUser = async (req, res, next) => {
    const token = req.cookies.accessToken;
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
            req.user = await User.findById(decoded.id);
            res.locals.user = req.user;
        } catch (err) {
            res.locals.user = null;
        }
    } else {
        res.locals.user = null;
    }
    next();
};

module.exports = { protect, authorize, setUser };

