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

// Helper functions for caption management
const captionsFile = path.join(__dirname, 'uploads', 'captions.json');

function loadCaptions() {
    try {
        if (fs.existsSync(captionsFile)) {
            const data = fs.readFileSync(captionsFile, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading captions:', error);
    }
    return {};
}

function saveCaptions(captions) {
    try {
        const uploadsDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        fs.writeFileSync(captionsFile, JSON.stringify(captions, null, 2));
    } catch (error) {
        console.error('Error saving captions:', error);
    }
}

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

// Upload single media file with caption
app.post('/api/upload', upload.single('media'), (req, res) => {
    console.log('=== Upload Request Debug ===');
    console.log('req.file:', req.file);
    console.log('req.body:', req.body);
    console.log('req.headers:', req.headers);
    
    try {
        if (!req.file) {
            console.log('ERROR: No file uploaded');
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const caption = req.body.caption || '';
        console.log('Caption:', caption);
        const uploadedMedia = {
            id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: `/uploads/${req.file.filename}`,
            size: req.file.size,
            uploadDate: new Date().toISOString(),
            caption: caption
        };

        // Save caption to captions file
        if (caption) {
            const captions = loadCaptions();
            captions[req.file.filename] = caption;
            saveCaptions(captions);
        }

        res.json({
            success: true,
            message: 'Media uploaded successfully',
            media: uploadedMedia
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// Get all uploaded images with captions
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

        const captions = loadCaptions();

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
                type: isVideo ? 'video' : 'image',
                caption: captions[file] || ''
            };
        });

        // Sort by upload date (newest first)
        media.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));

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
            // Remove file
            fs.unlinkSync(filePath);
            
            // Remove caption from captions file
            const captions = loadCaptions();
            if (captions[filename]) {
                delete captions[filename];
                saveCaptions(captions);
            }
            
            res.json({ success: true, message: 'Media deleted successfully' });
        } else {
            res.status(404).json({ error: 'Media not found' });
        }
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete media' });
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
    console.log('=== Error Middleware Debug ===');
    console.log('Error:', error);
    
    if (error instanceof multer.MulterError) {
        console.log('Multer error code:', error.code);
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 20MB.' });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({ error: 'Unexpected field name. Expected "media".' });
        }
        return res.status(400).json({ error: error.message });
    }
    
    if (error.message && error.message.includes('Invalid file type')) {
        return res.status(400).json({ error: error.message });
    }
    
    console.log('Non-multer error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`💙 Ulcinj 2025 Gallery Server running on http://localhost:${PORT}`);
    console.log(`📸 Upload endpoint: http://localhost:${PORT}/api/upload`);
    console.log(`🖼️ Images endpoint: http://localhost:${PORT}/api/images`);
}); 