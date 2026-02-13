// DOM Elements
const fileInput = document.getElementById('fileInput');
const dropArea = document.getElementById('dropArea');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const resultContainer = document.getElementById('resultContainer');
const resultEmoji = document.getElementById('resultEmoji');
const resultText = document.getElementById('resultText');
const resetButton = document.getElementById('resetButton');

// Threshold for brightness (0–255 scale)
const BRIGHTNESS_THRESHOLD = 128;

// Event Listeners
fileInput.addEventListener('change', handleFile);
dropArea.addEventListener('dragover', preventDefault);
dropArea.addEventListener('dragenter', highlightDropArea);
dropArea.addEventListener('dragleave', unhighlightDropArea);
dropArea.addEventListener('drop', handleDrop);
resetButton.addEventListener('click', resetApp);

// Prevent default drag behaviors
function preventDefault(e) {
  e.preventDefault();
  e.stopPropagation();
}

// Highlight drop area on drag enter
function highlightDropArea() {
  dropArea.style.borderColor = '#d4af37';
  dropArea.style.backgroundColor = 'rgba(212, 175, 55, 0.1)';
}

// Remove highlight on drag leave
function unhighlightDropArea() {
  dropArea.style.borderColor = 'rgba(212, 175, 55, 0.4)';
  dropArea.style.backgroundColor = 'transparent';
}

// Handle file input change
function handleFile() {
  const file = fileInput.files[0];
  if (file) {
    processImage(file);
  }
}

// Handle drag-and-drop
function handleDrop(e) {
  preventDefault(e);
  unhighlightDropArea();
  
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    processImage(files[0]);
  }
}

// Process the selected image
function processImage(file) {
  // Check if file is an image
  if (!file.type.startsWith('image/')) {
    alert('Please upload an image file (jpg, png, etc.)');
    return;
  }

  // Hide the upload area immediately after selection
  dropArea.classList.add('hidden');

  // Show preview
  const reader = new FileReader();
  reader.onload = function(e) {
    previewImage.src = e.target.result;
    previewContainer.classList.remove('hidden');
    
    // Analyze brightness after image loads
    previewImage.onload = analyzeBrightness;
  };
  reader.readAsDataURL(file);
}

// Analyze image brightness using Canvas API
function analyzeBrightness() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Set canvas size to image size
  canvas.width = previewImage.naturalWidth;
  canvas.height = previewImage.naturalHeight;
  
  // Draw image on canvas
  ctx.drawImage(previewImage, 0, 0);
  
  // Get pixel data
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  let totalBrightness = 0;
  const pixelCount = data.length / 4; // 4 values per pixel (R, G, B, A)
  
  // Calculate average brightness
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Perceived brightness formula (luminance)
    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    totalBrightness += brightness;
  }
  
  const avgBrightness = totalBrightness / pixelCount;

  // Determine if image is light or dark
  if (avgBrightness < BRIGHTNESS_THRESHOLD) {
    showResult('🌙', 'Dark Image', 'dark');
  } else {
    showResult('☀️', 'Light Image', 'light');
  }
  
  // Show result and reset button
  resultContainer.classList.remove('hidden');
  resetButton.classList.remove('hidden');
}

// Display result with animation
function showResult(emoji, text, type) {
  resultEmoji.textContent = emoji;
  resultText.textContent = text;
  
  // Reset animation state
  resultEmoji.classList.remove('show');
  
  // Trigger animation
  setTimeout(() => {
    resultEmoji.classList.add('show');
  }, 100);
}

// Reset the application
function resetApp() {
  // Clear file input
  fileInput.value = '';
  
  // Show the upload area again
  dropArea.classList.remove('hidden');
  
  // Hide preview, results, and reset button
  previewContainer.classList.add('hidden');
  resultContainer.classList.add('hidden');
  resetButton.classList.add('hidden');
  
  // Reset image source
  previewImage.src = '';
}

// Initialize - ensure reset button is hidden initially
resetButton.classList.add('hidden');
