// Static version for hosting without backend
const imageContainer = document.getElementById('imageContainer');
const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const uploadButton = document.getElementById('uploadButton');
const errorMessage = document.getElementById('errorMessage');
const successMessage = document.getElementById('successMessage');

// Media viewer elements
const mediaViewer = document.getElementById('mediaViewer');
const mediaViewerContent = document.getElementById('mediaViewerContent');
const mediaViewerCounter = document.getElementById('mediaViewerCounter');
const mediaViewerDate = document.getElementById('mediaViewerDate');
const prevMediaBtn = document.getElementById('prevMedia');
const nextMediaBtn = document.getElementById('nextMedia');
const closeMediaBtn = document.getElementById('closeMedia');

let currentMediaIndex = 0;
let mediaList = [];

// Load media from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
    loadMediaFromStorage();
});

// File input change event
fileInput.addEventListener('change', function(e) {
    handleFiles(e.target.files);
});

// Form submit event
uploadForm.addEventListener('submit', function(e) {
    e.preventDefault();
    if (fileInput.files.length > 0) {
        handleFiles(fileInput.files);
    }
});

// Drag and drop functionality
dropZone.addEventListener('dragover', function(e) {
    e.preventDefault();
    dropZone.classList.add('border-blue-400', 'bg-blue-50');
});

dropZone.addEventListener('dragleave', function(e) {
    e.preventDefault();
    dropZone.classList.remove('border-blue-400', 'bg-blue-50');
});

dropZone.addEventListener('drop', function(e) {
    e.preventDefault();
    dropZone.classList.remove('border-blue-400', 'bg-blue-50');
    handleFiles(e.dataTransfer.files);
});

// Handle file uploads
function handleFiles(files) {
    const fileArray = Array.from(files);
    
    if (fileArray.length === 0) {
        showError('Please select at least one file');
        return;
    }

    // Validate files
    const validFiles = [];
    for (const file of fileArray) {
        if (validateFile(file)) {
            validFiles.push(file);
        }
    }

    if (validFiles.length === 0) {
        showError('No valid files selected');
        return;
    }

    // Process files
    processFiles(validFiles);
}

// Validate file type and size
function validateFile(file) {
    const allowedTypes = [
        'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
        'video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'
    ];
    
    const maxSize = 20 * 1024 * 1024; // 20MB

    if (!allowedTypes.includes(file.type)) {
        showError(`Invalid file type: ${file.name}. Only images and videos are allowed.`);
        return false;
    }

    if (file.size > maxSize) {
        showError(`File too large: ${file.name}. Maximum size is 20MB.`);
        return false;
    }

    return true;
}

// Process and store files
function processFiles(files) {
    const existingMedia = JSON.parse(localStorage.getItem('galleryMedia') || '[]');
    
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const mediaData = {
                id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                filename: file.name,
                originalName: file.name,
                data: e.target.result, // Base64 data
                size: file.size,
                uploadDate: new Date().toISOString(),
                type: file.type.startsWith('video/') ? 'video' : 'image'
            };
            
            existingMedia.push(mediaData);
            localStorage.setItem('galleryMedia', JSON.stringify(existingMedia));
            
            // Add to gallery
            addMediaToGallery(mediaData);
            
            showSuccess(`${file.name} uploaded successfully!`);
        };
        reader.readAsDataURL(file);
    });

    // Clear file input
    fileInput.value = '';
}

// Load media from localStorage
function loadMediaFromStorage() {
    const savedMedia = JSON.parse(localStorage.getItem('galleryMedia') || '[]');
    mediaList = savedMedia;
    
    savedMedia.forEach(media => {
        addMediaToGallery(media);
    });
}

// Add media to gallery
function addMediaToGallery(mediaData) {
    const mediaElement = document.createElement('div');
    mediaElement.className = 'media-item relative group cursor-pointer transform hover:scale-105 transition-transform duration-300';
    
    const isVideo = mediaData.type === 'video';
    
    if (isVideo) {
        mediaElement.innerHTML = `
            <div class="relative">
                <video class="w-full h-48 object-cover rounded-lg shadow-md" preload="metadata">
                    <source src="${mediaData.data}" type="${mediaData.type}">
                </video>
                <div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div class="text-white text-center">
                        <svg class="w-12 h-12 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 5v10l8-5-8-5z"/>
                        </svg>
                        <span class="text-sm font-medium">VIDEO</span>
                    </div>
                </div>
            </div>
            <p class="text-xs text-blue-600 mt-2 font-medium">${mediaData.originalName}</p>
            <p class="text-xs text-blue-400">${new Date(mediaData.uploadDate).toLocaleDateString()}</p>
        `;
    } else {
        mediaElement.innerHTML = `
            <img src="${mediaData.data}" alt="${mediaData.originalName}" class="w-full h-48 object-cover rounded-lg shadow-md">
            <p class="text-xs text-blue-600 mt-2 font-medium">${mediaData.originalName}</p>
            <p class="text-xs text-blue-400">${new Date(mediaData.uploadDate).toLocaleDateString()}</p>
        `;
    }
    
    // Add click event to open media viewer
    mediaElement.addEventListener('click', () => {
        currentMediaIndex = mediaList.findIndex(m => m.id === mediaData.id);
        openMediaViewer();
    });
    
    imageContainer.appendChild(mediaElement);
}

// Media viewer functionality
function openMediaViewer() {
    if (mediaList.length === 0) return;
    
    mediaViewer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    showMediaAtIndex(currentMediaIndex);
}

function closeMediaViewer() {
    mediaViewer.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

function showMediaAtIndex(index) {
    if (index < 0 || index >= mediaList.length) return;
    
    const media = mediaList[index];
    const isVideo = media.type === 'video';
    
    if (isVideo) {
        mediaViewerContent.innerHTML = `
            <video controls class="max-w-full max-h-full object-contain">
                <source src="${media.data}" type="${media.type}">
                Your browser does not support the video tag.
            </video>
        `;
    } else {
        mediaViewerContent.innerHTML = `
            <img src="${media.data}" alt="${media.originalName}" class="max-w-full max-h-full object-contain">
        `;
    }
    
    mediaViewerCounter.textContent = `${index + 1} / ${mediaList.length}`;
    mediaViewerDate.textContent = new Date(media.uploadDate).toLocaleDateString();
    
    currentMediaIndex = index;
}

function showNextMedia() {
    if (currentMediaIndex < mediaList.length - 1) {
        currentMediaIndex++;
        showMediaAtIndex(currentMediaIndex);
    }
}

function showPrevMedia() {
    if (currentMediaIndex > 0) {
        currentMediaIndex--;
        showMediaAtIndex(currentMediaIndex);
    }
}

// Event listeners for media viewer
closeMediaBtn.addEventListener('click', closeMediaViewer);
nextMediaBtn.addEventListener('click', showNextMedia);
prevMediaBtn.addEventListener('click', showPrevMedia);

// Keyboard navigation
document.addEventListener('keydown', function(e) {
    if (!mediaViewer.classList.contains('hidden')) {
        if (e.key === 'Escape') {
            closeMediaViewer();
        } else if (e.key === 'ArrowRight') {
            showNextMedia();
        } else if (e.key === 'ArrowLeft') {
            showPrevMedia();
        }
    }
});

// Close viewer when clicking outside content
mediaViewer.addEventListener('click', function(e) {
    if (e.target === mediaViewer) {
        closeMediaViewer();
    }
});

// Utility functions
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    successMessage.classList.add('hidden');
    
    setTimeout(() => {
        errorMessage.classList.add('hidden');
    }, 5000);
}

function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    
    setTimeout(() => {
        successMessage.classList.add('hidden');
    }, 3000);
} 