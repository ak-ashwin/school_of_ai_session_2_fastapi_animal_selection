// DOM elements
const animalForm = document.getElementById('animalForm');
const fileForm = document.getElementById('fileForm');
const animalCheckboxes = document.querySelectorAll('.animal-checkbox');
const fileInput = document.getElementById('fileInput');
const fileLabel = document.querySelector('.file-label');
const animalMessage = document.getElementById('animalMessage');
const fileMessage = document.getElementById('fileMessage');
const animalImage = document.getElementById('animalImage');
const fileInfo = document.getElementById('fileInfo');

// Animal selection functionality
animalCheckboxes.forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        // Only allow one checkbox to be selected at a time
        if (this.checked) {
            animalCheckboxes.forEach(cb => {
                if (cb !== this) {
                    cb.checked = false;
                    cb.parentElement.classList.remove('selected');
                }
            });
            this.parentElement.classList.add('selected');
        } else {
            this.parentElement.classList.remove('selected');
        }
    });
});

// Handle animal form submission
animalForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const selectedAnimal = document.querySelector('.animal-checkbox:checked');
    if (!selectedAnimal) {
        showMessage(animalMessage, 'Please select an animal first!', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('animal', selectedAnimal.value);

    try {
        showMessage(animalMessage, 'Loading...', 'info');
        
        const response = await fetch('/select-animal', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showMessage(animalMessage, result.message, 'success');
            showAnimalImage(result.image_path, result.animal);
        } else {
            showMessage(animalMessage, result.message, 'error');
            hideAnimalImage();
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(animalMessage, 'An error occurred while selecting the animal.', 'error');
        hideAnimalImage();
    }
});

// File drag and drop functionality
fileLabel.addEventListener('dragover', function(e) {
    e.preventDefault();
    this.classList.add('drag-over');
});

fileLabel.addEventListener('dragleave', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
});

fileLabel.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        fileInput.files = files;
        updateFileLabel(files[0].name);
    }
});

// Update file label when file is selected
fileInput.addEventListener('change', function(e) {
    if (e.target.files.length > 0) {
        updateFileLabel(e.target.files[0].name);
    }
});

// Handle file form submission
fileForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    if (!fileInput.files.length) {
        showMessage(fileMessage, 'Please select a file first!', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('file', fileInput.files[0]);

    try {
        showMessage(fileMessage, 'Uploading...', 'info');
        
        const response = await fetch('/upload-file', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            showMessage(fileMessage, result.message, 'success');
            showFileInfo(result);
        } else {
            showMessage(fileMessage, result.message, 'error');
            hideFileInfo();
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage(fileMessage, 'An error occurred while uploading the file.', 'error');
        hideFileInfo();
    }
});

// Utility functions
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';
}

function showAnimalImage(imagePath, animalName) {
    animalImage.src = imagePath;
    animalImage.alt = `${animalName} image`;
    animalImage.style.display = 'block';
    
    // Handle image load error
    animalImage.onerror = function() {
        showMessage(animalMessage, `Image for ${animalName} not found. Please add ${animalName}.jpg to the images folder.`, 'error');
        this.style.display = 'none';
    };
}

function hideAnimalImage() {
    animalImage.style.display = 'none';
    animalImage.src = '';
}

function showFileInfo(fileData) {
    const fileSizeFormatted = formatFileSize(fileData.file_size);
    
    fileInfo.innerHTML = `
        <h3>📄 File Information</h3>
        <p><strong>Name:</strong> ${fileData.filename}</p>
        <p><strong>Size:</strong> ${fileSizeFormatted}</p>
        <p><strong>Type:</strong> ${fileData.file_type || 'Unknown'}</p>
    `;
    fileInfo.style.display = 'block';
}

function hideFileInfo() {
    fileInfo.style.display = 'none';
    fileInfo.innerHTML = '';
}

function updateFileLabel(filename) {
    const fileText = document.querySelector('.file-text');
    fileText.textContent = `Selected: ${filename}`;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Animal Selector & File Upload App initialized');
});
