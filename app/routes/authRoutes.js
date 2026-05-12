const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Auth routes
router.post('/register', upload.single('profileImage'), authController.register);
router.post('/login', authController.login);
router.get('/logout', protect, authController.logout);
router.put('/profile', protect, upload.single('profileImage'), authController.updateProfile);
router.post('/refresh', authController.refresh);

module.exports = router;
