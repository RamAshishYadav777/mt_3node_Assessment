const express = require('express');
const router = express.Router();
const viewController = require('../controllers/ViewController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public views
router.get('/', (req, res) => res.redirect('/blogs'));
router.get('/login', viewController.getLogin);
router.get('/register', viewController.getRegister);
router.get('/blogs', viewController.getBlogs);

// Protected views - MUST come before /blogs/:id to avoid conflict
router.get('/blogs/create', protect, viewController.getCreateBlog);
router.get('/blogs/edit/:id', protect, viewController.getEditBlog);
router.get('/blogs/manage', protect, authorize('Admin', 'Super Admin'), viewController.getManageBlogs);

// Single blog view
router.get('/blogs/:id', viewController.getBlog);

// Other Protected views
router.use(protect);
router.get('/dashboard', authorize('User'), viewController.getDashboard);
router.get('/profile', viewController.getProfile);

// Admin only views
router.get('/users', authorize('Admin', 'Super Admin'), viewController.getUsers);

module.exports = router;
