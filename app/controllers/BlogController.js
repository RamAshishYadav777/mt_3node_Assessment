const Blog = require('../models/Blog');
const fs = require('fs');
const path = require('path');

// Blog manager
class BlogController {

    // Create blog
    createBlog = async (req, res) => {
        try {
            // Block Admins from creating blogs
            if (req.user.role === 'Admin' || req.user.role === 'Super Admin') {
                return res.status(403).json({ success: false, message: 'Admins cannot create blogs' });
            }
            const { title, content } = req.body;
            // New blog
            const blog = await Blog.create({
                title,
                content,
                author: req.user.id,
                image: req.file ? req.file.filename : 'default-blog.png'
            });

            req.flash('success_msg', 'Blog created');
            res.status(201).json({ success: true, data: blog });
        } catch (err) {
            // Create error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // List blogs
    getBlogs = async (req, res) => {
        try {
            // Find active
            const blogs = await Blog.find({ isDeleted: false }).populate('author', 'name');
            res.status(200).json({ success: true, data: blogs });
        } catch (err) {
            // List error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // Single blog
    getBlog = async (req, res) => {
        try {
            // Find one
            const blog = await Blog.findById(req.params.id).populate('author', 'name');
            if (!blog || blog.isDeleted) {
                return res.status(404).json({ success: false, message: 'Blog missing' });
            }
            res.status(200).json({ success: true, data: blog });
        } catch (err) {
            // Fetch error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // Update blog
    updateBlog = async (req, res) => {
        try {
            // Find blog
            let blog = await Blog.findById(req.params.id);
            if (!blog) return res.status(404).json({ success: false, message: 'Blog missing' });

            // Check author
            if (blog.author.toString() !== req.user.id && req.user.role !== 'Admin' && req.user.role !== 'Super Admin') {
                return res.status(403).json({ success: false, message: 'Unauthorized access' });
            }

            // New data
            const updateData = { ...req.body };
            if (req.file) {
                // Remove old
                if (blog.image && blog.image !== 'default-blog.png') {
                    const oldPath = path.join(__dirname, '../../uploads', blog.image);
                    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
                }
                updateData.image = req.file.filename;
            }

            // Save updates
            blog = await Blog.findByIdAndUpdate(req.params.id, updateData, { new: true });
            req.flash('success_msg', 'Blog updated');
            res.status(200).json({ success: true, data: blog });
        } catch (err) {
            // Update error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // Delete blog
    deleteBlog = async (req, res) => {
        try {
            // Find blog
            const blog = await Blog.findById(req.params.id);
            if (!blog) return res.status(404).json({ success: false, message: 'Blog missing' });

            // Admin Soft Delete (Hide)
            if (req.user.role === 'Admin' || req.user.role === 'Super Admin') {
                blog.isDeleted = true;
                await blog.save();
                req.flash('success_msg', 'Blog hidden by administrator');
                return res.status(200).json({ success: true, message: 'Blog hidden' });
            }

            // Soft delete
            if (blog.author.toString() === req.user.id) {
                blog.isDeleted = true;
                await blog.save();
                req.flash('success_msg', 'Soft deleted');
                return res.status(200).json({ success: true, message: 'Soft deleted' });
            }

            res.status(403).json({ success: false, message: 'Unauthorized delete' });
        } catch (err) {
            // Delete error
            res.status(500).json({ success: false, message: err.message });
        }
    }

    // Restore blog
    restoreBlog = async (req, res) => {
        try {
            const blog = await Blog.findByIdAndUpdate(req.params.id, { isDeleted: false }, { new: true });
            if (!blog) return res.status(404).json({ success: false, message: 'Blog missing' });
            
            req.flash('success_msg', 'Blog restored');
            res.status(200).json({ success: true, message: 'Blog restored' });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
}

module.exports = new BlogController();
