const express = require('express');
const router = express.Router();
const blogController = require('../controllers/BlogController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public access
router.get('/', blogController.getBlogs);
router.get('/:id', blogController.getBlog);

// Protected routes
router.use(protect);
router.post('/', upload.single('image'), blogController.createBlog);
router.put('/:id', upload.single('image'), blogController.updateBlog);
router.delete('/:id', blogController.deleteBlog);
router.patch('/:id/restore', authorize('Admin', 'Super Admin'), blogController.restoreBlog);

module.exports = router;
