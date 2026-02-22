// Configuration
const RAILWAY_BACKEND_URL = 'https://ulcinj-gallery-production.up.railway.app';

// Global variables
let uploadedImages = [];
let imageCounter = 0;
let currentImageIndex = 0;
let selectedFile = null;

// DOM elements
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const uploadBtn = document.getElementById('uploadBtn');
const submitUploadBtn = document.getElementById('submitUpload');
const imageGallery = document.getElementById('imageGallery');
const galleryHeader = document.getElementById('galleryHeader');
const captionSection = document.getElementById('captionSection');
const captionInput = document.getElementById('captionInput');
const charCount = document.getElementById('charCount');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const fileIcon = document.getElementById('fileIcon');
const removeFile = document.getElementById('removeFile');

// Media viewer elements
const mediaViewer = document.getElementById('mediaViewer');
const viewerImage = document.getElementById('viewerImage');
const closeViewer = document.getElementById('closeViewer');
const prevImage = document.getElementById('prevImage');
const nextImage = document.getElementById('nextImage');
const imageInfo = document.getElementById('imageInfo');
const imageCounterElement = document.getElementById('imageCounter');

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadExistingImages();
});

function setupEventListeners() {
    // File input change event
    fileInput.addEventListener('change', handleFileSelection);
    
    // Upload button click
    uploadBtn.addEventListener('click', () => fileInput.click());
    
    // Submit upload button click
    submitUploadBtn.addEventListener('click', uploadSelectedFile);
    
    // Upload area click
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // Drag and drop events
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Caption character counting
    captionInput.addEventListener('input', updateCharCount);
    
    // Remove file button
    removeFile.addEventListener('click', clearFileSelection);
    
    // Media viewer events
    closeViewer.addEventListener('click', closeMediaViewer);
    prevImage.addEventListener('click', showPreviousImage);
    nextImage.addEventListener('click', showNextImage);
    
    // Touch/swipe support for mobile
    setupTouchNavigation();
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboard);
    
    // Prevent default drag behaviors on the document
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => e.preventDefault());
}

function handleFileSelection(event) {
    const file = event.target.files[0];
    if (file) {
        selectFile(file);
    }
}

function selectFile(file) {
    // Validate file
    const validTypes = [
        // Image types
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
        // Video types
        'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'
    ];
    const maxSize = 20 * 1024 * 1024; // 20MB
    
    if (!validTypes.includes(file.type)) {
        showNotification(`${file.name} is not a supported format. Only images and videos are allowed.`, 'error');
        return;
    }
    
    if (file.size > maxSize) {
        showNotification(`${file.name} is too large. Maximum size is 20MB.`, 'error');
        return;
    }
    
    selectedFile = file;
    showFilePreview(file);
    showCaptionInput();
    showSubmitButton();
}

function showFilePreview(file) {
    const isVideo = file.type.startsWith('video/');
    fileIcon.textContent = isVideo ? '🎥' : '📸';
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    
    filePreview.classList.remove('hidden');
}

function showCaptionInput() {
    captionSection.classList.remove('hidden');
}

function showSubmitButton() {
    uploadBtn.textContent = 'Choose Different Media';
    submitUploadBtn.classList.remove('hidden');
}

function clearFileSelection() {
    selectedFile = null;
    fileInput.value = '';
    filePreview.classList.add('hidden');
    captionSection.classList.add('hidden');
    captionInput.value = '';
    updateCharCount();
    uploadBtn.textContent = 'Choose Media';
    submitUploadBtn.classList.add('hidden');
}

function updateCharCount() {
    const count = captionInput.value.length;
    charCount.textContent = `${count}/500`;
    charCount.className = count > 450 ? 'text-xs text-red-500' : 'text-xs text-blue-500';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function handleDragOver(event) {
    event.preventDefault();
    uploadArea.classList.add('border-blue-400', 'bg-blue-50');
}

function handleDragLeave(event) {
    event.preventDefault();
    uploadArea.classList.remove('border-blue-400', 'bg-blue-50');
}

function handleDrop(event) {
    event.preventDefault();
    uploadArea.classList.remove('border-blue-400', 'bg-blue-50');
    
    const file = event.dataTransfer.files[0];
    if (file) {
        selectFile(file);
    }
}

async function uploadSelectedFile() {
    if (!selectedFile) {
        showNotification('Please select a file first.', 'error');
        return;
    }
    
    // Show loading state
    showLoadingState();
    
    try {
        // Create FormData for upload
        const formData = new FormData();
        formData.append('media', selectedFile);
        formData.append('caption', captionInput.value.trim());
        
        // Upload to Railway backend
        const response = await fetch(`${RAILWAY_BACKEND_URL}/api/upload`, {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            showNotification(data.message, 'success');
            
            // Clear the form
            clearFileSelection();
            
            // Reload media from Railway backend
            await loadExistingImages();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Upload failed', 'error');
        }
    } catch (error) {
        console.error('Upload error:', error);
        showNotification('Upload failed. Please try again.', 'error');
    } finally {
        hideLoadingState();
    }
}

async function loadExistingImages() {
    try {
        const response = await fetch(`${RAILWAY_BACKEND_URL}/api/images`);
        const data = await response.json();
        
        uploadedImages = data.images || [];
        renderGallery();
    } catch (error) {
        console.error('Error loading media:', error);
        showNotification('Failed to load media files', 'error');
    }
}

function renderGallery() {
    imageGallery.innerHTML = '';
    
    uploadedImages.forEach((imageData, index) => {
        const imageElement = createImageElement(imageData, index);
        imageGallery.appendChild(imageElement);
    });
    
    // Show/hide gallery header
    if (uploadedImages.length > 0) {
        galleryHeader.classList.remove('hidden');
    } else {
        galleryHeader.classList.add('hidden');
    }
}

function createImageElement(mediaData, index) {
    const mediaContainer = document.createElement('div');
    mediaContainer.className = 'bg-white rounded-2xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 border border-blue-200';
    mediaContainer.id = mediaData.id;
    
    const isVideo = mediaData.type === 'video';
    const imageSrc = mediaData.thumbnailPath ? `${RAILWAY_BACKEND_URL}${mediaData.thumbnailPath}` : `${RAILWAY_BACKEND_URL}${mediaData.path}`;
    
    const mediaElement = isVideo ? 
        `<video src="${RAILWAY_BACKEND_URL}${mediaData.path}" class="w-full h-64 object-cover" muted>
            <source src="${RAILWAY_BACKEND_URL}${mediaData.path}" type="video/mp4">
            Your browser does not support the video tag.
        </video>` :
        `<img src="${imageSrc}" alt="${mediaData.originalName}" class="w-full h-64 object-cover">`;
    
    const mediaIcon = isVideo ? '🎥' : '🔍';
    
    mediaContainer.innerHTML = `
        <div class="relative cursor-pointer media-viewer-trigger" data-index="${index}">
            ${mediaElement}
            <div class="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-opacity duration-300 flex items-center justify-center">
                <div class="text-white text-4xl opacity-0 hover:opacity-100 transition-opacity duration-300">${mediaIcon}</div>
            </div>
            ${isVideo ? '<div class="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">VIDEO</div>' : ''}
        </div>
        <div class="p-4 text-center">
            ${mediaData.caption ? `<p class="text-blue-800 font-medium text-sm mb-2 italic">"${mediaData.caption}"</p>` : ''}
            <p class="text-blue-700 text-sm">${new Date(mediaData.uploadDate).toLocaleString()}</p>
        </div>
    `;
    
    // Add click event for media viewer
    const viewerTrigger = mediaContainer.querySelector('.media-viewer-trigger');
    viewerTrigger.addEventListener('click', () => openMediaViewer(index));
    
    return mediaContainer;
}

// Media Viewer Functions
function openMediaViewer(index) {
    currentImageIndex = index;
    createThumbnailStrip();
    showCurrentImage();
    mediaViewer.classList.remove('hidden');
    mediaViewer.classList.add('flex');
    document.body.style.overflow = 'hidden';
}

function closeMediaViewer() {
    mediaViewer.classList.add('hidden');
    mediaViewer.classList.remove('flex');
    document.body.style.overflow = 'auto';
}

function createThumbnailStrip() {
    if (!thumbnailStrip) return;
    
    thumbnailStrip.innerHTML = '';
    
    uploadedImages.forEach((mediaData, index) => {
        const thumbContainer = document.createElement('div');
        thumbContainer.className = `relative cursor-pointer transition-all duration-200 ${
            index === currentImageIndex ? 'ring-2 ring-blue-400 scale-110' : 'hover:scale-105'
        }`;
        
        const isVideo = mediaData.type === 'video';
        const thumbSrc = isVideo 
            ? `${RAILWAY_BACKEND_URL}${mediaData.path}`
            : (mediaData.thumbnailPath 
                ? `${RAILWAY_BACKEND_URL}${mediaData.thumbnailPath}` 
                : `${RAILWAY_BACKEND_URL}${mediaData.path}`);
        
        if (isVideo) {
            thumbContainer.innerHTML = `
                <video class="w-16 h-16 object-cover rounded-lg" muted>
                    <source src="${thumbSrc}" type="video/mp4">
                </video>
                <div class="absolute inset-0 flex items-center justify-center">
                    <div class="text-white text-xs bg-black bg-opacity-60 px-1 rounded">▶</div>
                </div>
            `;
        } else {
            thumbContainer.innerHTML = `
                <img src="${thumbSrc}" alt="${mediaData.originalName}" class="w-16 h-16 object-cover rounded-lg">
            `;
        }
        
        thumbContainer.addEventListener('click', () => {
            currentImageIndex = index;
            showCurrentImage();
            updateThumbnailHighlight();
        });
        
        thumbnailStrip.appendChild(thumbContainer);
    });
}

function updateThumbnailHighlight() {
    const thumbs = thumbnailStrip.querySelectorAll('div');
    thumbs.forEach((thumb, index) => {
        if (index === currentImageIndex) {
            thumb.className = thumb.className.replace('hover:scale-105', 'ring-2 ring-blue-400 scale-110');
        } else {
            thumb.className = thumb.className.replace('ring-2 ring-blue-400 scale-110', 'hover:scale-105');
        }
    });
}

function showCurrentImage() {
    if (uploadedImages.length === 0) return;
    
    const currentMedia = uploadedImages[currentImageIndex];
    const isVideo = currentMedia.type === 'video';
    
    // Get the media container (the div that contains the viewerImage)
    const mediaContainer = document.querySelector('#mediaViewer .max-w-4xl');
    if (!mediaContainer) {
        console.error('Media container not found');
        return;
    }
    
    if (isVideo) {
        // Create video element
        const videoElement = document.createElement('video');
        videoElement.src = `${RAILWAY_BACKEND_URL}${currentMedia.path}`;
        videoElement.controls = true;
        videoElement.autoplay = true;
        videoElement.className = 'max-w-full max-h-full object-contain rounded-lg shadow-2xl opacity-0 transition-opacity duration-300';
        videoElement.id = 'viewerImage';
        
        // Replace the existing content
        mediaContainer.innerHTML = '';
        mediaContainer.appendChild(videoElement);
        
        // Fade in animation
        setTimeout(() => {
            videoElement.classList.remove('opacity-0');
            videoElement.classList.add('opacity-100');
        }, 50);
    } else {
        // Update existing image element or create new one
        let imageElement = document.getElementById('viewerImage');
        if (!imageElement || imageElement.tagName !== 'IMG') {
            // Create new image element if it doesn't exist or is not an img
            imageElement = document.createElement('img');
            imageElement.id = 'viewerImage';
            imageElement.className = 'max-w-full max-h-full object-contain rounded-lg shadow-2xl opacity-0 transition-opacity duration-300';
            mediaContainer.innerHTML = '';
            mediaContainer.appendChild(imageElement);
        }
        
        // Update image properties
        imageElement.src = `${RAILWAY_BACKEND_URL}${currentMedia.path}`;
        imageElement.alt = currentMedia.originalName;
        imageElement.className = 'max-w-full max-h-full object-contain rounded-lg shadow-2xl opacity-0 transition-opacity duration-300';
        
        // Fade in animation after image loads
        imageElement.onload = () => {
            imageElement.classList.remove('opacity-0');
            imageElement.classList.add('opacity-100');
        };
    }
    
    // Display caption and date
    if (imageInfo) {
        if (currentMedia.caption) {
            imageInfo.innerHTML = `
                <p class="text-lg font-medium mb-2 italic">"${currentMedia.caption}"</p>
                <p class="text-sm text-gray-300">${new Date(currentMedia.uploadDate).toLocaleString()}</p>
            `;
        } else {
            imageInfo.textContent = new Date(currentMedia.uploadDate).toLocaleString();
        }
    }
    if (imageCounterElement) imageCounterElement.textContent = `${currentImageIndex + 1} of ${uploadedImages.length}`;
    
    // Update navigation button visibility
    if (prevImage) prevImage.style.display = currentImageIndex > 0 ? 'block' : 'none';
    if (nextImage) nextImage.style.display = currentImageIndex < uploadedImages.length - 1 ? 'block' : 'none';
}

function showPreviousImage() {
    if (currentImageIndex > 0) {
        currentImageIndex--;
        showCurrentImage();
        updateThumbnailHighlight();
    }
}

function showNextImage() {
    if (currentImageIndex < uploadedImages.length - 1) {
        currentImageIndex++;
        showCurrentImage();
        updateThumbnailHighlight();
    }
}

function setupTouchNavigation() {
    let startX = 0;
    let startY = 0;
    let endX = 0;
    let endY = 0;
    
    mediaViewer.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });
    
    mediaViewer.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        endY = e.changedTouches[0].clientY;
        
        const diffX = startX - endX;
        const diffY = startY - endY;
        
        // Only trigger if horizontal swipe is dominant
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            if (diffX > 0) {
                // Swiped left - show next image
                showNextImage();
            } else {
                // Swiped right - show previous image
                showPreviousImage();
            }
        }
    });
}

function handleKeyboard(event) {
    if (!mediaViewer.classList.contains('hidden')) {
        switch(event.key) {
            case 'Escape':
                closeMediaViewer();
                break;
            case 'ArrowLeft':
                showPreviousImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    }
}

function showLoadingState() {
    uploadBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Uploading...
    `;
    uploadBtn.disabled = true;
}

function hideLoadingState() {
    uploadBtn.innerHTML = 'Choose Media';
    uploadBtn.disabled = false;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    const bgColor = type === 'error' ? 'bg-red-500' : type === 'success' ? 'bg-green-500' : 'bg-blue-500';
    
    notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 4000);
} 