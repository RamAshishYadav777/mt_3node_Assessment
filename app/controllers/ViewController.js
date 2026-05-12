const Blog = require('../models/Blog');
const User = require('../models/User');

// View manager
class ViewController {

    // Register page
    getRegister = (req, res) => {
        res.render('auth/register', { title: 'Register Account' });
    }

    // Login page
    getLogin = (req, res) => {
        res.render('auth/login', { title: 'Login Account' });
    }

    // Dashboard page
    getDashboard = async (req, res) => {
        try {
            // User blogs
            const blogs = await Blog.find({ author: req.user.id, isDeleted: false });
            res.render('dashboard', { title: 'User Dashboard', blogs });
        } catch (err) {
            // Dashboard error
            res.redirect('/');
        }
    }

    // User management
    getUsers = async (req, res) => {
        try {
            // All users
            const users = await User.find();
            res.render('users/list', { title: 'Manage Users', users });
        } catch (err) {
            // Users error
            res.redirect('/dashboard');
        }
    }

    // Blog list
    getBlogs = async (req, res) => {
        try {
            // All blogs
            const blogs = await Blog.find({ isDeleted: false }).populate('author', 'name');
            res.render('blogs/list', { title: 'All Blogs', blogs });
        } catch (err) {
            // Blogs error
            res.redirect('/');
        }
    }

    // Create blog
    getCreateBlog = (req, res) => {
        res.render('blogs/create', { title: 'Create Blog' });
    }

    // Edit blog
    getEditBlog = async (req, res) => {
        try {
            // Find blog
            const blog = await Blog.findById(req.params.id);
            if (!blog) return res.redirect('/blogs');
            res.render('blogs/edit', { title: 'Edit Blog', blog });
        } catch (err) {
            // Edit error
            res.redirect('/blogs');
        }
    }

    // View blog
    getBlog = async (req, res) => {
        try {
            // Find blog
            const blog = await Blog.findById(req.params.id).populate('author', 'name');
            if (!blog) return res.redirect('/blogs');
            res.render('blogs/view', { title: blog.title, blog });
        } catch (err) {
            // View error
            res.redirect('/blogs');
        }
    }

    // Profile page
    getProfile = (req, res) => {
        res.render('auth/profile', { title: 'My Profile' });
    }

    // Admin Manage Blogs
    getManageBlogs = async (req, res) => {
        try {
            const blogs = await Blog.find({}).populate('author', 'name').sort({ createdAt: -1 });
            console.log(`Admin Manage: Found ${blogs.length} total blogs.`);
            res.render('blogs/manage', { title: 'Manage Blogs', blogs });
        } catch (err) {
            console.error('Manage Blogs Error:', err);
            res.redirect('/blogs');
        }
    }
}

module.exports = new ViewController();
