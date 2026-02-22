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
        
        console.log('=== Client Upload Debug ===');
        console.log('selectedFile:', selectedFile);
        console.log('caption:', captionInput.value.trim());
        console.log('FormData entries:');
        for (let [key, value] of formData.entries()) {
            console.log(key, value);
        }
        
        // Upload to backend
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        if (response.ok) {
            const data = await response.json();
            console.log('Success response:', data);
            showNotification(data.message, 'success');
            
            // Clear the form
            clearFileSelection();
            
            // Reload media from server
            await loadExistingImages();
        } else {
            const errorText = await response.text();
            console.log('Error response text:', errorText);
            
            try {
                const error = JSON.parse(errorText);
                console.log('Error response JSON:', error);
                showNotification(error.error || 'Upload failed', 'error');
            } catch (e) {
                console.log('Failed to parse error response as JSON:', e);
                showNotification(`Upload failed: ${errorText}`, 'error');
            }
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
        const response = await fetch('/api/images');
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
    const mediaElement = isVideo ? 
        `<video src="${mediaData.path}" class="w-full h-64 object-cover" muted>
            <source src="${mediaData.path}" type="video/mp4">
            Your browser does not support the video tag.
        </video>` :
        `<img src="${mediaData.path}" alt="${mediaData.originalName}" class="w-full h-64 object-cover">`;
    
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

// Image deletion functions removed - users cannot delete images

// Media Viewer Functions
function openMediaViewer(index) {
    currentImageIndex = index;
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

function showCurrentImage() {
    if (uploadedImages.length === 0) return;
    
    const currentMedia = uploadedImages[currentImageIndex];
    const isVideo = currentMedia.type === 'video';
    
    // Get the media container (parent of viewerImage)
    const mediaContainer = document.querySelector('#mediaViewer .max-w-4xl.max-h-full.mx-auto.p-8');
    
    if (isVideo) {
        // Create video element
        const videoElement = document.createElement('video');
        videoElement.src = currentMedia.path;
        videoElement.controls = true;
        videoElement.autoplay = true;
        videoElement.className = 'max-w-full max-h-full object-contain rounded-lg shadow-2xl';
        videoElement.id = 'viewerImage';
        
        // Replace the existing content
        mediaContainer.innerHTML = '';
        mediaContainer.appendChild(videoElement);
    } else {
        // Update existing image element or create new one
        let imageElement = document.getElementById('viewerImage');
        if (!imageElement || imageElement.tagName !== 'IMG') {
            // Create new image element if it doesn't exist or is not an img
            imageElement = document.createElement('img');
            imageElement.id = 'viewerImage';
            imageElement.className = 'max-w-full max-h-full object-contain rounded-lg shadow-2xl';
            mediaContainer.innerHTML = '';
            mediaContainer.appendChild(imageElement);
        }
        
        // Update image properties
        imageElement.src = currentMedia.path;
        imageElement.alt = currentMedia.originalName;
    }
    
    // Display caption and date
    if (currentMedia.caption) {
        imageInfo.innerHTML = `
            <p class="text-lg font-medium mb-2 italic">"${currentMedia.caption}"</p>
            <p class="text-sm text-gray-300">${new Date(currentMedia.uploadDate).toLocaleString()}</p>
        `;
    } else {
        imageInfo.textContent = new Date(currentMedia.uploadDate).toLocaleString();
    }
    imageCounterElement.textContent = `${currentImageIndex + 1} of ${uploadedImages.length}`;
    
    // Update navigation button visibility
    prevImage.style.display = currentImageIndex > 0 ? 'block' : 'none';
    nextImage.style.display = currentImageIndex < uploadedImages.length - 1 ? 'block' : 'none';
}

function showPreviousImage() {
    if (currentImageIndex > 0) {
        currentImageIndex--;
        showCurrentImage();
    }
}

function showNextImage() {
    if (currentImageIndex < uploadedImages.length - 1) {
        currentImageIndex++;
        showCurrentImage();
    }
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