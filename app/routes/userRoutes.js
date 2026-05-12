const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Admin only
router.use(protect);
router.use(authorize('Admin', 'Super Admin'));

// User routes
router.get('/', userController.getAllUsers);
router.delete('/:id', userController.deleteUser);

module.exports = router;
