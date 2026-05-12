const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

// Auth controller
class AuthController {

    // Create tokens
    generateTokens = (user) => {
        const accessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m'
        });
        const refreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN_SECRET, {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d'
        });
        return { accessToken, refreshToken };
    }

    // Register user
    register = async (req, res) => {
        try {
            const { name, email, password, role } = req.body;

            // Check existence
            const userExists = await User.findOne({ email });
            if (userExists) {
                return res.status(400).json({ success: false, message: 'User exists' });
            }

            // Set role
            const userCount = await User.countDocuments();
            let finalRole = (userCount === 0) ? 'Super Admin' : (role || 'User');

            // Save user
            const user = await User.create({ 
                name, 
                email, 
                password, 
                role: finalRole,
                profileImage: req.file ? req.file.filename : 'default-profile.png'
            });

            return res.status(201).json({
                success: true,
                message: 'User created',
                data: { id: user._id, name: user.name, email: user.email, role: user.role }
            });
        } catch (err) {
            // Handle error
            return res.status(500).json({ success: false, message: err.message });
        }
    }

    // Login user
    login = async (req, res) => {
        try {
            const { email, password } = req.body;

            // Find user
            const user = await User.findOne({ email }).select('+password +isActive');

            // Validate user
            if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

            // Check password
            const isMatch = await user.comparePassword(password);
            if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

            // Check status
            if (!user.isActive) {
                return res.status(403).json({ success: false, message: 'Account deactivated' });
            }

            // Get tokens
            const { accessToken, refreshToken } = this.generateTokens(user);

            // Save token
            await User.findByIdAndUpdate(user._id, { refreshToken });

            const isProduction = process.env.NODE_ENV === 'production';

            // Set cookies
            res.cookie('accessToken', accessToken, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'None' : 'Lax',
                maxAge: 15 * 60 * 1000
            });

            res.cookie('refreshToken', refreshToken, {
                httpOnly: true,
                secure: isProduction,
                sameSite: isProduction ? 'None' : 'Lax',
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            req.flash('success_msg', 'Login success');

            return res.status(200).json({
                success: true,
                message: 'Login success',
                data: { user: { id: user._id, name: user.name, email: user.email, role: user.role } }
            });
        } catch (err) {
            // Error login
            return res.status(500).json({ success: false, message: err.message || 'Server error' });
        }
    }

    // Refresh token
    refresh = async (req, res) => {
        try {
            // Get token
            const token = req.cookies.refreshToken || req.body.refreshToken;
            if (!token) return res.status(401).json({ success: false, message: 'Token required' });

            // Verify token
            const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

            // Fetch user
            const user = await User.findById(decoded.id).select('+refreshToken');

            // Match token
            if (!user || user.refreshToken !== token) {
                return res.status(401).json({ success: false, message: 'Invalid token' });
            }

            // New tokens
            const tokens = this.generateTokens(user);
            user.refreshToken = tokens.refreshToken;
            await user.save();

            const isProduction = process.env.NODE_ENV === 'production';

            // Update cookies
            res.cookie('accessToken', tokens.accessToken, { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'None' : 'Lax', maxAge: 15 * 60 * 1000 });
            res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: isProduction, sameSite: isProduction ? 'None' : 'Lax', maxAge: 7 * 24 * 60 * 60 * 1000 });

            return res.status(200).json({ success: true, message: 'Token refreshed' });
        } catch (err) {
            // Refresh fail
            return res.status(401).json({ success: false, message: 'Token invalid' });
        }
    }

    // Logout user
    logout = async (req, res) => {
        try {
            // Clear token
            const token = req.cookies.refreshToken;
            if (token) {
                await User.findOneAndUpdate({ refreshToken: token }, { refreshToken: null });
            }

            // Clear cookies
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');

            req.flash('success_msg', 'Logout success');

            return res.status(200).json({ success: true, message: 'Logout success' });
        } catch (err) {
            // Logout error
            return res.status(500).json({ success: false, message: err.message });
        }
    }

    // Update profile
    updateProfile = async (req, res) => {
        try {
            const user = await User.findById(req.user.id);
            if (!user) return res.status(404).json({ success: false, message: 'User missing' });

            const updateData = { ...req.body };
            
            if (req.file) {
                // Remove old
                const fs = require('fs');
                const path = require('path');
                if (user.profileImage && user.profileImage !== 'default-profile.png') {
                    const oldPath = path.join(__dirname, '../../uploads', user.profileImage);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
                updateData.profileImage = req.file.filename;
            }

            const updatedUser = await User.findByIdAndUpdate(req.user.id, updateData, { new: true });
            
            return res.status(200).json({ 
                success: true, 
                message: 'Profile updated',
                data: updatedUser
            });
        } catch (err) {
            return res.status(500).json({ success: false, message: err.message });
        }
    }
}

module.exports = new AuthController();
