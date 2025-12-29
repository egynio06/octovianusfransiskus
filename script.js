// ===== MEDICINE REMINDER APPLICATION =====

// ===== AUTO REDIRECT JIKA SUDAH LOGIN =====
if (localStorage.getItem('isLoggedIn') === 'true') {
    window.location.href = 'index.html';
}

// ===== LOGIN GUARD (INDEX) =====
if (localStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}

if (localStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}
function logout() {
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'login.html';
}


// Data Storage
let medicines = JSON.parse(localStorage.getItem('medicines')) || [];
let history = JSON.parse(localStorage.getItem('medicineHistory')) || [];
let streak = parseInt(localStorage.getItem('streak')) || 0;
let lastCompletedDate = localStorage.getItem('lastCompletedDate') || '';

// DOM Elements
const medicineForm = document.getElementById('medicineForm');
const notificationSound = document.getElementById('notificationSound');
const alertModal = document.getElementById('alertModal');

// ===== INITIALIZE APP =====
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    renderMedicines();
    updateStats();
    renderHistory();
    checkReminders();
    setInterval(checkReminders, 60000); // Check every minute
    setupFilterButtons();
    resetDailyStatus();
});

// ===== DATE TIME DISPLAY =====
function updateDateTime() {
    const now = new Date();
    
    // Time
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('id-ID', timeOptions);
    
    // Date
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('id-ID', dateOptions);
}

// ===== FORM HANDLING =====
medicineForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const medicine = {
        id: Date.now(),
        name: document.getElementById('medicineName').value,
        dose: document.getElementById('medicineDose').value,
        time: document.getElementById('medicineTime').value,
        category: document.getElementById('medicineCategory').value,
        notes: document.getElementById('medicineNotes').value,
        takenToday: false,
        alertedToday: false,
        createdAt: new Date().toISOString()
    };
    
    medicines.push(medicine);
    saveMedicines();
    renderMedicines();
    updateStats();
    medicineForm.reset();
    
    showToast('✅ Obat berhasil ditambahkan!');
});

// ===== SAVE TO LOCAL STORAGE =====
function saveMedicines() {
    localStorage.setItem('medicines', JSON.stringify(medicines));
}

function saveHistory() {
    localStorage.setItem('medicineHistory', JSON.stringify(history));
}

function saveStreak() {
    localStorage.setItem('streak', streak.toString());
    localStorage.setItem('lastCompletedDate', lastCompletedDate);
}

// ===== RENDER MEDICINES =====
function renderMedicines(filter = 'all') {
    const categories = ['pagi', 'siang', 'sore', 'malam'];
    
    categories.forEach(category => {
        const listElement = document.getElementById(`${category}List`);
        listElement.innerHTML = '';
        
        let filteredMedicines = medicines.filter(med => med.category === category);
        
        if (filter === 'pending') {
            filteredMedicines = filteredMedicines.filter(med => !med.takenToday);
        } else if (filter === 'completed') {
            filteredMedicines = filteredMedicines.filter(med => med.takenToday);
        }
        
        filteredMedicines.forEach(medicine => {
            const card = createMedicineCard(medicine);
            listElement.appendChild(card);
        });
    });
    
    // Show/Hide empty state
    const totalVisible = medicines.length;
    const emptyState = document.getElementById('emptyState');
    const timeCategories = document.querySelector('.time-categories');
    
    if (totalVisible === 0) {
        emptyState.classList.add('show');
        timeCategories.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        timeCategories.style.display = 'flex';
    }
}

// ===== CREATE MEDICINE CARD =====
function createMedicineCard(medicine) {
    const card = document.createElement('div');
    card.className = `medicine-card ${medicine.completedToday ? 'completed' : ''}`;
    card.dataset.id = medicine.id;
    
    card.innerHTML = `
        <div class="medicine-checkbox ${medicine.completedToday ? 'checked' : ''}" 
             onclick="toggleComplete(${medicine.id})">
            ${medicine.completedToday ? '<i class="fas fa-check"></i>' : ''}
        </div>
        <div class="medicine-info">
            <div class="medicine-name">${medicine.name}</div>
            <div class="medicine-details">
                <span><i class="fas fa-pills"></i> ${medicine.dose}</span>
                <span><i class="fas fa-clock"></i> ${formatTime(medicine.time)}</span>
            </div>
            ${medicine.notes ? `<div class="medicine-notes">📝 ${medicine.notes}</div>` : ''}
        </div>
        <div class="medicine-actions">
            <button class="btn-action btn-edit" onclick="editMedicine(${medicine.id})" title="Edit">
                <i class="fas fa-edit"></i>
            </button>
            <button class="btn-action btn-delete" onclick="deleteMedicine(${medicine.id})" title="Hapus">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    return card;
}

// ===== FORMAT TIME =====
function formatTime(time) {
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
}

// ===== TOGGLE COMPLETE =====
function toggleComplete(id) {
    const medicine = medicines.find(med => med.id === id);
    if (medicine) {
        medicine.completedToday = !medicine.completedToday;
        
        if (medicine.completedToday) {
            // Add to history
            const historyItem = {
                id: Date.now(),
                name: medicine.name,
                dose: medicine.dose,
                completedAt: new Date().toISOString()
            };
            history.unshift(historyItem);
            saveHistory();
            renderHistory();
            
            showToast(`✅ ${medicine.name} sudah diminum!`);
        }
        
        saveMedicines();
        renderMedicines();
        updateStats();
        checkStreak();
    }
}

// ===== DELETE MEDICINE =====
function deleteMedicine(id) {
    if (confirm('Apakah Anda yakin ingin menghapus obat ini?')) {
        medicines = medicines.filter(med => med.id !== id);
        saveMedicines();
        renderMedicines();
        updateStats();
        showToast('🗑️ Obat berhasil dihapus!');
    }
}

// ===== EDIT MEDICINE =====
function editMedicine(id) {
    const medicine = medicines.find(med => med.id === id);
    if (medicine) {
        document.getElementById('medicineName').value = medicine.name;
        document.getElementById('medicineDose').value = medicine.dose;
        document.getElementById('medicineTime').value = medicine.time;
        document.getElementById('medicineCategory').value = medicine.category;
        document.getElementById('medicineNotes').value = medicine.notes || '';
        
        deleteMedicine(id);
        scrollToForm();
    }
}

// ===== UPDATE STATS =====
function updateStats() {
    const total = medicines.length;
    const completed = medicines.filter(med => med.takenToday).length;
    const pending = total - completed;
    
    document.getElementById('totalMedicines').textContent = total;
    document.getElementById('pendingMedicines').textContent = pending;
    document.getElementById('completedMedicines').textContent = completed;
    document.getElementById('streakDays').textContent = streak;
}

// ===== CHECK REMINDERS =====
function checkReminders() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const dueMedicines = medicines.filter(med => {
        return med.time === currentTime && !med.takenToday;
    });
    
    if (dueMedicines.length > 0) {
        showAlert(dueMedicines);
    }
}

// ===== SHOW ALERT =====
function showAlert(dueMedicines) {
    const alertList = document.getElementById('alertMedicineList');
    alertList.innerHTML = '';
    
    dueMedicines.forEach(med => {
        alertList.innerHTML += `
            <div class="alert-medicine-item">
                <i class="fas fa-pills"></i>
                <span>${med.name} - ${med.dose}</span>
            </div>
        `;
    });
    
    alertModal.classList.add('show');
    playNotificationSound();
}

// ===== CLOSE ALERT =====
function closeAlert() {
    alertModal.classList.remove('show');
}

// ===== PLAY NOTIFICATION SOUND =====
function playNotificationSound() {
    notificationSound.currentTime = 0;
    notificationSound.play().catch(err => console.log('Audio play failed:', err));
}

// ===== RENDER HISTORY =====
function renderHistory() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    if (history.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: var(--text-light); padding: 20px;">Belum ada riwayat minum obat</p>';
        return;
    }
    
    const recentHistory = history.slice(0, 20); // Show last 20 items
    
    recentHistory.forEach(item => {
        const date = new Date(item.completedAt);
        const formattedDate = date.toLocaleDateString('id-ID', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        });

        historyList.innerHTML += `
            <div class="history-item">
                <div class="history-icon">
                    <i class="fas fa-check"></i>
                </div>
                <div class="history-info">
                    <div class="history-medicine">${item.name} - ${item.dose}</div>
                    <div class="history-time">${formattedDate}</div>
                </div>
            </div>
        `;
    });
}

// ===== CLEAR HISTORY =====
function clearHistory() {
    if (confirm('Apakah Anda yakin ingin menghapus semua riwayat?')) {
        history = [];
        saveHistory();
        renderHistory();
        showToast('🗑️ Riwayat berhasil dihapus!');
    }
}

// ===== FILTER BUTTONS =====
function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderMedicines(btn.dataset.filter);
        });
    });
}

// ===== CHECK STREAK =====
function checkStreak() {
    const today = new Date().toDateString();
    const allCompleted = medicines.length > 0 && medicines.every(med => med.takenToday);
    
    if (allCompleted) {
        if (lastCompletedDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastCompletedDate === yesterday.toDateString()) {
                streak++;
            } else if (lastCompletedDate !== today) {
                streak = 1;
            }
            
            lastCompletedDate = today;
            saveStreak();
            updateStats();
            
            if (streak > 1) {
                showToast(`🔥 Luar biasa! ${streak} hari berturut-turut!`);
            }
        }
    }
}

// ===== RESET DAILY STATUS =====
function resetDailyStatus() {
    const today = new Date().toDateString();
    const lastReset = localStorage.getItem('lastResetDate');
    
    if (lastReset !== today) {
        medicines.forEach(med => {
            med.takenToday = false;
        });
        saveMedicines();
        localStorage.setItem('lastResetDate', today);
        renderMedicines();
        updateStats();
    }
}

// ===== SCROLL TO FORM =====
function scrollToForm() {
    document.querySelector('.add-medicine-section').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// ===== TOAST NOTIFICATION =====
function showToast(message) {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create new toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #1E293B, #334155);
        color: white;
        padding: 16px 32px;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 500;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 1001;
        animation: toastIn 0.4s ease;
    `;
    
    document.body.appendChild(toast);
    
    // Add animation keyframes
    if (!document.getElementById('toastStyles')) {
        const style = document.createElement('style');
        style.id = 'toastStyles';
        style.textContent = `
            @keyframes toastIn {
                from {
                    opacity: 0;
                    transform: translateX(-50%) translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
            }
            @keyframes toastOut {
                from {
                    opacity: 1;
                    transform: translateX(-50%) translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(-50%) translateY(30px);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'toastOut 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ===== REQUEST NOTIFICATION PERMISSION =====
if ('Notification' in window) {
    Notification.requestPermission();
}

// ===== SEND BROWSER NOTIFICATION =====
function sendBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: '💊',
            badge: '💊'
        });
    }
}

// ===== SERVICE WORKER FOR PWA (Optional) =====
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // You can add service worker registration here for PWA functionality
    });
}

console.log('💊 Pengingat Obat Harian - Ready!');
console.log('🔔 Aplikasi akan mengingatkan Anda saat waktunya minum obat.');