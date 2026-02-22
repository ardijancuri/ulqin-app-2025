const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const sharp = require('sharp');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: [
        'https://kujtimet.fun',
        'https://www.kujtimet.fun',
        'http://localhost:3000',
        'http://localhost:5173'
    ],
    credentials: true
}));
app.use(express.json());

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/thumbnails', express.static(path.join(__dirname, 'thumbnails')));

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
        const fileName = `ulcinj-memory-${uniqueSuffix}${fileExtension}`;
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

// Function to generate thumbnail
async function generateThumbnail(originalPath, filename) {
    try {
        const thumbnailDir = path.join(__dirname, 'thumbnails');
        if (!fs.existsSync(thumbnailDir)) {
            fs.mkdirSync(thumbnailDir, { recursive: true });
        }

        const thumbnailPath = path.join(thumbnailDir, filename);
        
        // Generate optimized thumbnail (300x300, 80% quality)
        await sharp(originalPath)
            .resize(300, 300, {
                fit: 'cover',
                position: 'center'
            })
            .jpeg({ quality: 80, progressive: true })
            .toFile(thumbnailPath);

        return `/thumbnails/${filename}`;
    } catch (error) {
        console.error('Thumbnail generation error:', error);
        return null;
    }
}

// API Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Ulcinj Gallery 2025 Backend is running!',
        timestamp: new Date().toISOString()
    });
});

// Upload single media file with caption
app.post('/api/upload', upload.single('media'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const caption = req.body.caption || '';
        const isImage = req.file.mimetype.startsWith('image/');
        let thumbnailPath = null;

        // Generate thumbnail for images only
        if (isImage) {
            thumbnailPath = await generateThumbnail(
                path.join(__dirname, 'uploads', req.file.filename),
                req.file.filename
            );
        }

        const uploadedMedia = {
            id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: `/uploads/${req.file.filename}`,
            thumbnailPath: thumbnailPath,
            size: req.file.size,
            uploadDate: new Date().toISOString(),
            type: isImage ? 'image' : 'video',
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
            const isImage = !isVideo;
            
            // Check if thumbnail exists for images
            let thumbnailPath = null;
            if (isImage) {
                const thumbnailFile = path.join(__dirname, 'thumbnails', file);
                if (fs.existsSync(thumbnailFile)) {
                    thumbnailPath = `/thumbnails/${file}`;
                }
            }
            
            return {
                id: `media-${file}`,
                filename: file,
                originalName: file,
                path: `/uploads/${file}`,
                thumbnailPath: thumbnailPath,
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

// Delete an image (optional - for admin use)
app.delete('/api/images/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, 'uploads', filename);
        const thumbnailPath = path.join(__dirname, 'thumbnails', filename);

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            
            // Also delete thumbnail if it exists
            if (fs.existsSync(thumbnailPath)) {
                fs.unlinkSync(thumbnailPath);
            }
            
            res.json({ success: true, message: 'Image deleted successfully' });
        } else {
            res.status(404).json({ error: 'Image not found' });
        }
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete image' });
    }
});

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 20MB.' });
        }
        return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`💙 Ulcinj Gallery 2025 Backend running on port ${PORT}`);
    console.log(`📸 Upload endpoint: http://localhost:${PORT}/api/upload`);
    console.log(`🖼️ Images endpoint: http://localhost:${PORT}/api/images`);
    console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
}); 