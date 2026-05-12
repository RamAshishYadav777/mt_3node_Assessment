require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./app/config/db');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const { setUser } = require('./app/middleware/authMiddleware');

const app = express();

// Connect DB
connectDB();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Method override
app.use(methodOverride('_method'));

// Session config
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

// Flash messages
app.use(flash());

// Global vars
app.use(setUser);
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    res.locals.error = req.flash('error');
    next();
});

// EJS setup
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// App routes
app.use('/api/auth', require('./app/routes/authRoutes'));
app.use('/api/users', require('./app/routes/userRoutes'));
app.use('/api/blogs', require('./app/routes/blogRoutes'));
app.use('/', require('./app/routes/viewRoutes'));

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    
    // API or AJAX error
    if (req.xhr || req.path.startsWith('/api/')) {
        return res.status(err.status || 500).json({
            success: false,
            message: err.message || 'Internal Server Error'
        });
    }
    
    res.status(500).send('Server Error');
});

const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
