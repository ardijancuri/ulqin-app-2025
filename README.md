# 🏖️ Marigona & Ardijan - Beach Engagement Gallery

A stunning web application for uploading and displaying beach engagement photos with a beautiful summer/ocean theme, elegant typography, and professional media viewer.

## ✨ Features

### 📸 Upload & Storage
- **Drag & Drop Upload**: Simply drag and drop images and videos onto the upload area
- **Click to Upload**: Click the upload button to select files from your device
- **Multiple File Support**: Upload multiple images and videos at once
- **Real File Storage**: Media files are stored in the `uploads/` directory on the server
- **Media Validation**: Supports images (JPG, PNG, GIF, WebP) and videos (MP4, MPEG, MOV, AVI, WebM) up to 20MB each

### 🎨 Beautiful Design
- **Elegant Typography**: Playfair Display for headings and Poppins for body text
- **Beach Theme**: Ocean blues, sandy golds, and coral accents
- **Responsive Layout**: Beautiful grid layout that adapts to all screen sizes
- **Smooth Animations**: Hover effects and transitions throughout

### 🖼️ Media Viewer
- **Full-Screen Viewing**: Click any image or video to open in media viewer
- **Video Playback**: Videos play with full controls in the viewer
- **Slide Navigation**: Navigate left/right with arrow buttons or keyboard
- **Keyboard Support**: Use arrow keys to navigate, Escape to close
- **Media Information**: Display upload date and media count
- **Smooth Transitions**: Elegant transitions between images and videos

### 🎯 Management
- **Permanent Storage**: Images are safely stored and cannot be deleted by users
- **Loading States**: Visual feedback during upload process
- **Real-time Updates**: Gallery updates automatically after uploads
- **Error Handling**: Comprehensive error notifications

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation & Setup

1. **Clone/Download the project**
   ```bash
   cd ulqin-app-2025
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open in browser**
   - Navigate to `http://localhost:3000`
   - Start uploading your beautiful beach engagement photos!

## 🎨 Typography

- **Playfair Display**: Elegant serif font for headings and image names
- **Poppins**: Modern sans-serif font for body text and UI elements
- **Font Weights**: Light (300), Regular (400), Medium (500), Semibold (600), Bold (700)

## 🎯 How to Use

### Upload Media
1. Click "Choose Media" or drag and drop images/videos
2. Select multiple files at once (up to 20MB each)
3. Media files are automatically uploaded to the server
4. View them appear in the gallery below

### View Media
1. Click any image or video to open the media viewer
2. Videos will play automatically with controls
3. Use navigation arrows or keyboard:
   - **Left Arrow**: Previous media
   - **Right Arrow**: Next media
   - **Escape**: Close viewer
4. Upload date shows at the bottom

### Manage Photos
- **Permanent Storage**: All uploaded images are safely stored
- **No Deletion**: Images cannot be removed once uploaded
- **Real-time Updates**: Gallery refreshes automatically

## 📁 Project Structure

```
ulqin-app-2025/
├── index.html           # Frontend HTML with media viewer
├── script.js            # Frontend JavaScript with backend API integration
├── server.js            # Backend Express server
├── vite.config.js       # Vite build configuration
├── package.json         # Node.js dependencies and build scripts
├── .gitignore          # Git ignore file
├── setup-vite.md       # Vite setup instructions
├── public/             # Static assets for Vite
│   └── heart.png       # Favicon
├── dist/               # Built files (created by Vite build)
├── uploads/            # Directory where media files are stored
│   ├── .gitkeep       # Keeps directory in version control
│   └── [uploaded media]
└── README.md          # This file
```

## 🎨 Color Palette

- **Ocean Blues**: `#075985` to `#f0f9ff` (Primary colors)
- **Sandy Golds**: `#78350f` to `#fefce8` (Accent colors)
- **Coral**: `#742a2a` to `#fef7f0` (Action elements)
- **Gradient Background**: Ocean → Sand → Coral

## 🔧 Technical Details

### Backend
- **Node.js + Express**: RESTful API server
- **Multer**: File upload handling
- **Real File Storage**: Images saved in `uploads/` directory
- **CORS Enabled**: Cross-origin resource sharing
- **Error Handling**: Comprehensive error responses

### Frontend
- **HTML5**: Modern semantic markup
- **Tailwind CSS**: Utility-first CSS framework
- **Vanilla JavaScript**: ES6+ features, async/await
- **Media Viewer**: Custom fullscreen image viewer
- **Keyboard Navigation**: Accessibility features

### API Endpoints
- `POST /api/upload` - Upload multiple images and videos (up to 20MB each)
- `GET /api/images` - Get all uploaded media files
- `DELETE /api/images/:filename` - Delete specific media file (admin only)
- `GET /uploads/:filename` - Serve media files

## 🌟 Advanced Features

### Media Viewer
- **Full-screen display** with overlay
- **Smooth navigation** between images
- **Keyboard shortcuts** for accessibility
- **Image counter** showing current position
- **Responsive design** works on all devices

### File Management
- **Unique filenames** with timestamps
- **File type validation** on server (images and videos)
- **Size limits** (20MB per file)
- **Error handling** for failed uploads

## 🚀 Future Enhancements

- **Image thumbnails** for faster loading
- **Image compression** for optimized storage
- **User authentication** for private galleries
- **Album organization** for multiple events
- **Social sharing** functionality
- **Download all images** feature
- **Image metadata** (EXIF data, geolocation)

## 🛠️ Development

### Prerequisites
First, install Vite (if not installed due to network issues):
```bash
npm install --save-dev vite
```

### Development Servers

**Backend Development (Express server):**
```bash
npm run dev  # Starts on http://localhost:3000
```

**Frontend Development (Vite with hot reload):**
```bash
npm run dev:frontend  # Starts on http://localhost:5173
```

**Full Development (recommended):**
Run both servers in separate terminals for full development experience.

### Production Build & Deployment

**Build for Production:**
```bash
npm run build  # Creates optimized build in dist/
```

**Preview Production Build:**
```bash
npm run preview  # Test production build locally
```

**Production Server:**
```bash
NODE_ENV=production npm start  # Serves built files from dist/
```

## 📱 Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 💝 Perfect for Your Ulcinj 2025 Gallery

This gallery is specifically designed for Ardijan & Marigona's Ulcinj 2025 memories with:
- **Beautiful blue theme** with elegant color palette
- **Video support** for capturing all your special moments
- **Elegant typography** for a sophisticated look
- **Professional media viewer** to showcase photos and videos
- **Real file storage** for permanent keepsakes

Start uploading your stunning Ulcinj 2025 memories and enjoy the beautiful viewing experience! 💙 