const welcomePage = document.getElementById('welcomePage');
const uploadPage = document.getElementById('uploadPage');
const nextBtn = document.getElementById('nextBtn');
const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const selectBtn = document.getElementById('selectBtn');
const previewContainer = document.getElementById('previewContainer');
const convertBtn = document.getElementById('convertBtn');
const loader = document.getElementById('loader');
const pdfNameSection = document.getElementById('pdfNameSection');
const pdfNameInput = document.getElementById('pdfName');
const successPopup = document.getElementById('successPopup');
const closePopup = document.getElementById('closePopup');

let uploadedImages = [];

// Navigate to upload page
nextBtn.addEventListener('click', () => {
    welcomePage.classList.remove('active');
    uploadPage.classList.add('active');
});

// Select images button
selectBtn.addEventListener('click', () => {
    fileInput.click();
});

// File input change
fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

// Drag and drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
});

// Handle uploaded files
function handleFiles(files) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    Array.from(files).forEach(file => {
        if (validTypes.includes(file.type)) {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                uploadedImages.push({
                    name: file.name,
                    data: e.target.result
                });
                renderPreviews();
            };
            
            reader.readAsDataURL(file);
        }
    });
}

// Render image previews
function renderPreviews() {
    previewContainer.innerHTML = '';
    
    uploadedImages.forEach((image, index) => {
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.innerHTML = `
            <img src="${image.data}" alt="${image.name}">
            <div class="filename" title="${image.name}">${image.name}</div>
            <button class="remove-btn" onclick="removeImage(${index})">Remove</button>
        `;
        previewContainer.appendChild(previewItem);
    });
    
    convertBtn.style.display = uploadedImages.length > 0 ? 'block' : 'none';
    pdfNameSection.style.display = uploadedImages.length > 0 ? 'flex' : 'none';
}

// Remove image
function removeImage(index) {
    uploadedImages.splice(index, 1);
    renderPreviews();
}

// Convert to PDF
convertBtn.addEventListener('click', async () => {
    if (uploadedImages.length === 0) return;
    
    convertBtn.style.display = 'none';
    loader.style.display = 'block';
    
    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF();
        
        for (let i = 0; i < uploadedImages.length; i++) {
            const image = uploadedImages[i];
            
            if (i > 0) {
                pdf.addPage();
            }
            
            const img = new Image();
            img.src = image.data;
            
            await new Promise((resolve) => {
                img.onload = () => {
                    const pageWidth = pdf.internal.pageSize.getWidth();
                    const pageHeight = pdf.internal.pageSize.getHeight();
                    
                    const imgWidth = img.width;
                    const imgHeight = img.height;
                    const ratio = imgWidth / imgHeight;
                    
                    let width = pageWidth - 20;
                    let height = width / ratio;
                    
                    if (height > pageHeight - 20) {
                        height = pageHeight - 20;
                        width = height * ratio;
                    }
                    
                    const x = (pageWidth - width) / 2;
                    const y = (pageHeight - height) / 2;
                    
                    pdf.addImage(image.data, 'JPEG', x, y, width, height);
                    resolve();
                };
            });
        }
        
        const filename = pdfNameInput.value.trim() || 'images-to-pdf';
        pdf.save(`${filename}.pdf`);
        
        loader.style.display = 'none';
        convertBtn.style.display = 'block';
        successPopup.style.display = 'flex';
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
        loader.style.display = 'none';
        convertBtn.style.display = 'block';
    }
});


// Close popup
closePopup.addEventListener('click', () => {
    successPopup.style.display = 'none';
});

// Close popup when clicking outside
successPopup.addEventListener('click', (e) => {
    if (e.target === successPopup) {
        successPopup.style.display = 'none';
    }
});
