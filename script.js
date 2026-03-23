let devices = [];
const resultsSection = document.getElementById('resultsSection');
const searchInput = document.getElementById('searchInput');
const scanBtn = document.getElementById('scanBtn');
const scannerContainer = document.getElementById('scannerContainer');
const closeScanner = document.getElementById('closeScanner');
const deviceModal = document.getElementById('deviceModal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.querySelector('.close-modal');

// Load Data
async function loadData() {
    try {
        const response = await fetch('data/devices.json');
        const jsonDevices = await response.json();
        
        // جلب الأجهزة المضافة يدوياً من localStorage
        const localDevices = JSON.parse(localStorage.getItem('addedDevices') || '[]');
        
        // دمج البيانات
        devices = [...localDevices, ...jsonDevices];
        
        displayDevices(devices);
    } catch (error) {
        console.error('Error loading devices:', error);
        resultsSection.innerHTML = '<div class="error">فشل تحميل البيانات. يرجى التأكد من وجود ملف devices.json</div>';
    }
}

// Display Devices
function displayDevices(data) {
    resultsSection.innerHTML = '';
    if (data.length === 0) {
        resultsSection.innerHTML = '<div class="no-results">لم يتم العثور على أجهزة تطابق بحثك.</div>';
        return;
    }

    data.forEach(device => {
        const card = document.createElement('div');
        card.className = 'device-card animate__animated animate__fadeIn';
        card.innerHTML = `
            <h3>${device.category}</h3>
            <div class="device-info-row">
                <i class="fas fa-tag"></i>
                <span>${device.brand} - ${device.model}</span>
            </div>
            <div class="device-info-row">
                <i class="fas fa-barcode"></i>
                <span class="serial-badge">${device.serial}</span>
            </div>
            <div class="device-info-row">
                <i class="fas fa-map-marker-alt"></i>
                <span class="location-badge">${device.location}</span>
            </div>
        `;
        card.onclick = () => showDetails(device);
        resultsSection.appendChild(card);
    });
}

// Show Details Modal
function showDetails(device) {
    modalBody.innerHTML = `
        <img src="${device.image}" alt="${device.category}" class="device-detail-img">
        <h2 style="color: var(--primary-color); margin-bottom: 15px;">${device.category}</h2>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
            <p><strong>الماركة:</strong> ${device.brand}</p>
            <p><strong>الموديل:</strong> ${device.model}</p>
            <p><strong>الرقم المسلسل:</strong> <span class="serial-badge">${device.serial}</span></p>
            <p><strong>الموقع:</strong> <span class="location-badge">${device.location}</span></p>
        </div>
        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border-right: 4px solid var(--accent-color);">
            <p><strong>نبذة عن الجهاز:</strong></p>
            <p>${device.description}</p>
        </div>
        ${device.notes ? `<p style="margin-top: 15px; color: #666;"><strong>ملاحظات:</strong> ${device.notes}</p>` : ''}
    `;
    deviceModal.classList.remove('hidden');
}

// Search Functionality
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = devices.filter(d => 
        d.category.toLowerCase().includes(term) || 
        d.brand.toLowerCase().includes(term) || 
        d.model.toLowerCase().includes(term) || 
        d.serial.toLowerCase().includes(term) ||
        d.location.toLowerCase().includes(term)
    );
    displayDevices(filtered);
});

// Barcode Scanning
let codeReader = null;

scanBtn.onclick = () => {
    scannerContainer.classList.remove('hidden');
    codeReader = new ZXing.BrowserMultiFormatReader();
    codeReader.decodeFromVideoDevice(null, 'video', (result, err) => {
        if (result) {
            searchInput.value = result.text;
            searchInput.dispatchEvent(new Event('input'));
            stopScanner();
        }
    });
};

function stopScanner() {
    if (codeReader) {
        codeReader.reset();
        codeReader = null;
    }
    scannerContainer.classList.add('hidden');
}

closeScanner.onclick = stopScanner;

// Modal Close
closeModal.onclick = () => deviceModal.classList.add('hidden');
window.onclick = (e) => {
    if (e.target === deviceModal) deviceModal.classList.add('hidden');
};

// Admin Shortcut (Ctrl + F1)
window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'F1') {
        e.preventDefault();
        window.location.href = 'admin.html';
    }
});

// Initial Load
loadData();
