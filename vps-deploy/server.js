const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files - use dist folder in production, current directory in development
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction) {
    // Serve built files from dist directory
    app.use(express.static(path.join(__dirname, 'dist')));
} else {
    // Serve files from current directory for development
    app.use(express.static(__dirname));
}

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Generate unique filename with timestamp
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const fileExtension = path.extname(file.originalname);
        const fileName = `beach-memory-${uniqueSuffix}${fileExtension}`;
        cb(null, fileName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 20 * 1024 * 1024 // 20MB limit
    },
    fileFilter: (req, file, cb) => {
        // Check file type - allow images and videos
        const allowedTypes = [
            // Image types
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
            // Video types
            'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'
        ];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF, WebP) and videos (MP4, MPEG, MOV, AVI, WebM) are allowed.'));
        }
    }
});

// API Routes

// Upload multiple images
app.post('/api/upload', upload.array('images', 10), (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }

        const uploadedImages = req.files.map(file => ({
            id: `image-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            filename: file.filename,
            originalName: file.originalname,
            path: `/uploads/${file.filename}`,
            size: file.size,
            uploadDate: new Date().toISOString()
        }));

        res.json({
            success: true,
            message: `${uploadedImages.length} image(s) uploaded successfully`,
            images: uploadedImages
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// Get all uploaded images
app.get('/api/images', (req, res) => {
    try {
        const uploadsDir = path.join(__dirname, 'uploads');
        
        if (!fs.existsSync(uploadsDir)) {
            return res.json({ images: [] });
        }

        const files = fs.readdirSync(uploadsDir);
        const mediaFiles = files.filter(file => {
            const ext = path.extname(file).toLowerCase();
            return ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.mp4', '.mpeg', '.mov', '.avi', '.webm'].includes(ext);
        });

        const media = mediaFiles.map(file => {
            const filePath = path.join(uploadsDir, file);
            const stats = fs.statSync(filePath);
            const ext = path.extname(file).toLowerCase();
            const isVideo = ['.mp4', '.mpeg', '.mov', '.avi', '.webm'].includes(ext);
            
            return {
                id: `media-${file}`,
                filename: file,
                originalName: file,
                path: `/uploads/${file}`,
                size: stats.size,
                uploadDate: stats.mtime.toISOString(),
                type: isVideo ? 'video' : 'image'
            };
        });

        res.json({ images: media });
    } catch (error) {
        console.error('Error fetching images:', error);
        res.status(500).json({ error: 'Failed to fetch images' });
    }
});

// Delete an image
app.delete('/api/images/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, 'uploads', filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            res.json({ success: true, message: 'Image deleted successfully' });
        } else {
            res.status(404).json({ error: 'Image not found' });
        }
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete image' });
    }
});

// Serve the main HTML file
app.get('/', (req, res) => {
    if (isProduction) {
        res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    } else {
        res.sendFile(path.join(__dirname, 'index.html'));
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
        }
        return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`💙 Ulcinj 2025 Gallery Server running on http://localhost:${PORT}`);
    console.log(`📸 Upload endpoint: http://localhost:${PORT}/api/upload`);
    console.log(`🖼️ Images endpoint: http://localhost:${PORT}/api/images`);
}); 