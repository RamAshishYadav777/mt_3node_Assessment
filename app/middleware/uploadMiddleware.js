const multer = require('multer');
const path = require('path');

// Storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Upload path
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        // Unique name
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    // Allowed types
    const types = /jpeg|jpg|png|webp|gif/;
    const extName = path.extname(file.originalname).toLowerCase();
    const ext = types.test(extName);
    const mime = types.test(file.mimetype);

    if (ext && mime) {
        return cb(null, true);
    }
    cb(new Error('Invalid file type. Only JPEG, JPG, PNG, WEBP, and GIF are allowed.'));
};

// Multer upload
const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 1024 * 1024 * 5 } // 5MB
});

module.exports = upload;
