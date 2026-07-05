/**
 * Contact & Settings JavaScript - Student Management System
 * Handles contact-us.html, settings.html, and FAQ interactions
 */

// DOM Elements - Contact Page
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

// DOM Elements - Settings Page
const themeOptions = document.querySelectorAll('.theme-option');
const systemThemeToggle = document.getElementById('systemThemeToggle');
const exportAllBtn = document.getElementById('exportAllBtn');
const exportStudentsBtn = document.getElementById('exportStudentsBtn');
const exportAttendanceBtn = document.getElementById('exportAttendanceBtn');
const importFile = document.getElementById('importFile');
const importBtn = document.getElementById('importBtn');
const resetAttendanceBtn = document.getElementById('resetAttendanceBtn');
const resetAllDataBtn = document.getElementById('resetAllDataBtn') || document.getElementById('resetAllDataBtn');

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    const path = window.location.pathname;
    
    if (path.includes('contact-us.html')) {
        initContactPage();
    } else if (path.includes('settings.html')) {
        initSettingsPage();
    }
    
    // Initialize theme on all pages
    initTheme();
});

/**
 * Initialize Contact Page
 */
function initContactPage() {
    contactForm.addEventListener('submit', handleContactSubmit);
    
    // Form validation
    const inputs = contactForm.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearValidation);
    });
}

/**
 * Handle contact form submission
 */
function handleContactSubmit(event) {
    event.preventDefault();
    
    // Validate form
    let isValid = true;
    const requiredFields = contactForm.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        const firstInvalid = contactForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
    }
    
    // Simulate sending message
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    
    setTimeout(() => {
        // Show success alert as per requirements
        contactForm.reset();
        contactForm.classList.remove('was-validated');
        contactForm.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));
        
        alert('Message Sent Successfully');
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }, 1000);
}

/**
 * Initialize Settings Page
 */
function initSettingsPage() {
    loadStorageInfo();
    loadSystemInfo();
    
    // Theme selection
    themeOptions.forEach(option => {
        option.addEventListener('click', () => selectTheme(option.dataset.theme));
        option.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectTheme(option.dataset.theme);
            }
        });
    });
    
    // System theme toggle
    systemThemeToggle.addEventListener('change', handleSystemThemeToggle);
    
    // Export buttons
    exportAllBtn.addEventListener('click', () => exportData('all'));
    exportStudentsBtn.addEventListener('click', () => exportData('students'));
    exportAttendanceBtn.addEventListener('click', () => exportData('attendance'));
    
    // Import button
    importBtn.addEventListener('click', importData);
    
    // Reset buttons
    if (resetAttendanceBtn) {
        resetAttendanceBtn.addEventListener('click', resetAttendanceData);
    }
    if (resetAllDataBtn) {
        resetAllDataBtn.addEventListener('click', resetAllData);
    }
    
    // Load current theme
    loadCurrentTheme();
}

/**
 * Initialize theme on page load
 */
function initTheme() {
    const savedTheme = getSettings().darkMode ? 'dark' : 'light';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
    
    if (useDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        const settings = getSettings();
        if (settings.followSystem) {
            document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        }
    });
}

/**
 * Load current theme selection
 */
function loadCurrentTheme() {
    const settings = getSettings();
    const theme = settings.darkMode ? 'dark' : 'light';
    
    themeOptions.forEach(option => {
        option.classList.toggle('selected', option.dataset.theme === theme);
    });
    
    systemThemeToggle.checked = settings.followSystem || false;
}

/**
 * Select theme
 * @param {string} theme - Theme name ('light' or 'dark')
 */
function selectTheme(theme) {
    const settings = getSettings();
    settings.darkMode = theme === 'dark';
    settings.followSystem = false;
    saveSettings(settings);
    
    document.documentElement.setAttribute('data-theme', theme);
    
    themeOptions.forEach(option => {
        option.classList.toggle('selected', option.dataset.theme === theme);
    });
    
    systemThemeToggle.checked = false;
    
    // Show confirmation
    showToast(`Switched to ${theme} mode`);
}

/**
 * Handle system theme toggle
 */
function handleSystemThemeToggle() {
    const settings = getSettings();
    settings.followSystem = systemThemeToggle.checked;
    saveSettings(settings);
    
    if (settings.followSystem) {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        showToast('Now following system theme');
    }
}

/**
 * Load storage info for settings page
 */
function loadStorageInfo() {
    const students = getStudents();
    const attendance = getAttendance();
    
    // Count students
    const studentsCountEl = document.getElementById('studentsCount');
    if (studentsCountEl) studentsCountEl.textContent = students.length;
    
    // Count attendance records
    const totalAttendanceRecords = attendance.reduce((sum, record) => sum + record.records.length, 0);
    const attendanceCountEl = document.getElementById('attendanceCount');
    if (attendanceCountEl) attendanceCountEl.textContent = totalAttendanceRecords;
    
    // Calculate storage size
    const storageSize = calculateStorageSize();
    const storageSizeEl = document.getElementById('storageSize');
    if (storageSizeEl) storageSizeEl.textContent = formatBytes(storageSize);
}

/**
 * Load system info for settings page
 */
function loadSystemInfo() {
    const versionEl = document.getElementById('appVersion');
    if (versionEl) versionEl.textContent = '1.0.0';
    
    const browserEl = document.getElementById('browserInfo');
    if (browserEl) browserEl.textContent = getBrowserName();
    
    const storageEl = document.getElementById('storageSupport');
    if (storageEl) storageEl.textContent = typeof Storage !== 'undefined' ? 'Yes' : 'No';
    
    const updateEl = document.getElementById('lastUpdate');
    if (updateEl) {
        const students = getStudents();
        if (students.length > 0) {
            const latest = students.reduce((max, s) => 
                new Date(s.createdAt) > new Date(max.createdAt) ? s : max
            );
            updateEl.textContent = formatDateTime(latest.createdAt);
        } else {
            updateEl.textContent = 'Never';
        }
    }
}

/**
 * Export data as JSON
 * @param {string} type - Type of data to export ('all', 'students', 'attendance')
 */
function exportData(type) {
    let data = {};
    let filename = '';
    
    switch (type) {
        case 'all':
            data = {
                students: getStudents(),
                attendance: getAttendance(),
                settings: getSettings(),
                exportedAt: new Date().toISOString(),
                version: '1.0.0'
            };
            filename = `sms-backup-${new Date().toISOString().split('T')[0]}.json`;
            break;
        case 'students':
            data = {
                students: getStudents(),
                exportedAt: new Date().toISOString(),
                version: '1.0.0'
            };
            filename = `sms-students-${new Date().toISOString().split('T')[0]}.json`;
            break;
        case 'attendance':
            data = {
                attendance: getAttendance(),
                exportedAt: new Date().toISOString(),
                version: '1.0.0'
            };
            filename = `sms-attendance-${new Date().toISOString().split('T')[0]}.json`;
            break;
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} data exported successfully`);
}

/**
 * Import data from JSON file
 */
function importData() {
    const file = importFile.files[0];
    if (!file) {
        alert('Please select a JSON file to import');
        return;
    }
    
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        alert('Please select a valid JSON file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.students && Array.isArray(data.students)) {
                if (confirm(`Import ${data.students.length} students? This will overwrite existing student data.`)) {
                    saveStudents(data.students);
                    showToast('Students imported successfully');
                }
            }
            
            if (data.attendance && Array.isArray(data.attendance)) {
                if (confirm(`Import ${data.attendance.length} attendance records? This will overwrite existing attendance data.`)) {
                    saveAttendance(data.attendance);
                    showToast('Attendance imported successfully');
                }
            }
            
            if (data.settings) {
                if (confirm('Import settings? This will overwrite current settings.')) {
                    saveSettings(data.settings);
                    showToast('Settings imported successfully');
                    setTimeout(() => window.location.reload(), 1000);
                }
            }
            
            // Refresh page data
            loadStorageInfo();
            loadSystemInfo();
            
        } catch (error) {
            alert('Invalid JSON file: ' + error.message);
        }
    };
    reader.readAsText(file);
    
    // Clear file input
    importFile.value = '';
}

/**
 * Reset attendance data
 */
function resetAttendanceData() {
    if (confirm('Are you sure you want to delete all attendance records? This cannot be undone.')) {
        if (confirm('This will permanently delete ALL attendance data. Are you absolutely sure?')) {
            localStorage.removeItem('sms_attendance');
            showToast('All attendance data has been reset');
            loadStorageInfo();
            loadSystemInfo();
        }
    }
}

/**
 * Reset all data
 */
function resetAllData() {
    if (confirm('WARNING: This will delete ALL data including students, attendance records, and settings. This cannot be undone!')) {
        if (confirm('Are you absolutely sure? Type "DELETE" to confirm:')) {
            const input = prompt('Type DELETE to confirm:');
            if (input === 'DELETE') {
                clearAllData();
                showToast('All data has been reset');
                setTimeout(() => window.location.reload(), 1000);
            } else {
                alert('Reset cancelled - confirmation text did not match');
            }
        }
    }
}

/**
 * Calculate localStorage size
 * @returns {number} Size in bytes
 */
function calculateStorageSize() {
    let total = 0;
    for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
            total += localStorage[key].length + key.length;
        }
    }
    return total;
}

/**
 * Format bytes to human readable
 * @param {number} bytes - Bytes
 * @returns {string} Formatted string
 */
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Get browser name
 * @returns {string} Browser name
 */
function getBrowserName() {
    const ua = navigator.userAgent;
    if (ua.includes('Edg/')) return 'Edge';
    if (ua.includes('Chrome/')) return 'Chrome';
    if (ua.includes('Firefox/')) return 'Firefox';
    if (ua.includes('Safari/')) return 'Safari';
    if (ua.includes('Opera/') || ua.includes('OPR/')) return 'Opera';
    return 'Unknown';
}

/**
 * Format date time
 * @param {string} dateStr - ISO date string
 * @returns {string} Formatted date time
 */
function formatDateTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Validate a field
 * @param {HTMLElement} field - Field to validate
 * @returns {boolean} True if valid
 */
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    
    if (field.hasAttribute('required') && !value) {
        isValid = false;
    } else if (field.type === 'email' && value && !isValidEmail(value)) {
        isValid = false;
    }
    
    if (isValid) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
    } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
    }
    
    return isValid;
}

/**
 * Clear validation on input
 * @param {Event} event - Input event
 */
function clearValidation(event) {
    event.target.classList.remove('is-invalid', 'is-valid');
}

/**
 * Validate email
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Show toast notification
 * @param {string} message - Message to show
 */
function showToast(message) {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--dark-color);
        color: var(--white);
        padding: 12px 24px;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Escape HTML
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add toast animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100px); }
    }
`;
document.head.appendChild(style);