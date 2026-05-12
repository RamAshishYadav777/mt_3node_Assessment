const User = require('../models/User');
const fs = require('fs');
const path = require('path');

// User manager
class UserController {

    // Get all
    getAllUsers = async (req, res) => {
        try {
            // Find users
            const users = await User.find();
            res.status(200).json({ success: true, data: users });
        } catch (err) {
            // Server error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // Delete user
    deleteUser = async (req, res) => {
        try {
            const user = await User.findById(req.params.id);
            if (!user) return res.status(404).json({ success: false, message: 'User not found' });

            // Unlink image
            if (user.profileImage && user.profileImage !== 'default-profile.png') {
                const imgPath = path.join(__dirname, '../../uploads', user.profileImage);
                if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
            }

            // Remove user
            await User.findByIdAndDelete(req.params.id);
            req.flash('success_msg', 'User removed');
            res.status(200).json({ success: true, message: 'User deleted' });
        } catch (err) {
            // Delete error
            res.status(500).json({ success: false, message: err.message });
        }
    }
}

module.exports = new UserController();
