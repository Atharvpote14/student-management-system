/**
 * Attendance JavaScript - Student Management System
 * Handles attendance marking, reports, and settings
 */

// DOM Elements - Attendance Page
const attendanceDate = document.getElementById('attendanceDate');
const attendanceCourseFilter = document.getElementById('attendanceCourseFilter');
const attendanceYearFilter = document.getElementById('attendanceYearFilter');
const attendanceBody = document.getElementById('attendanceBody');
const attendanceTable = document.getElementById('attendanceTable');
const noStudentsAttendance = document.getElementById('noStudentsAttendance');
const saveAttendanceBtn = document.getElementById('saveAttendanceBtn');
const loadAttendanceBtn = document.getElementById('loadAttendanceBtn');
const markAllPresentBtn = document.getElementById('markAllPresentBtn');
const markAllAbsentBtn = document.getElementById('markAllAbsentBtn');
const selectAllPresent = document.getElementById('selectAllPresent');
const selectAllAbsent = document.getElementById('selectAllAbsent');
const attendanceStats = document.getElementById('attendanceStats');

// DOM Elements - Report Page
const reportSearch = document.getElementById('reportSearch');
const reportCourseFilter = document.getElementById('reportCourseFilter');
const reportYearFilter = document.getElementById('reportYearFilter');
const minAttendanceFilter = document.getElementById('minAttendanceFilter');
const reportBody = document.getElementById('reportBody');
const reportTable = document.getElementById('reportTable');
const noReportData = document.getElementById('noReportData');
const summaryCards = document.getElementById('summaryCards');
const exportReportBtn = document.getElementById('exportReportBtn');

// State
let currentAttendanceDate = '';
let attendanceData = [];

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Attendance JS loaded');
    const path = window.location.pathname;
    console.log('Current path:', path);
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    if (attendanceDate) {
        attendanceDate.value = today;
        console.log('Set attendance date to today:', today);
    }
    
    // Check for page-specific elements
    const hasAttendanceTable = document.getElementById('attendanceTable');
    const hasReportTable = document.getElementById('reportTable');
    
    console.log('Has attendance table:', !!hasAttendanceTable);
    console.log('Has report table:', !!hasReportTable);
    
    if (hasAttendanceTable) {
        console.log('Initializing Attendance Page');
        initAttendancePage();
    } else if (hasReportTable) {
        console.log('Initializing Attendance Report Page');
        initAttendanceReportPage();
    }
});

/**
 * Initialize Attendance Marking Page
 */
function initAttendancePage() {
    console.log('initAttendancePage called');
    loadCoursesForAttendanceFilter();
    loadAttendanceTable();
    
    // Event listeners
    if (attendanceDate) attendanceDate.addEventListener('change', loadAttendanceTable);
    if (attendanceCourseFilter) attendanceCourseFilter.addEventListener('change', loadAttendanceTable);
    if (attendanceYearFilter) attendanceYearFilter.addEventListener('change', loadAttendanceTable);
    if (saveAttendanceBtn) saveAttendanceBtn.addEventListener('click', saveAttendanceForm);
    if (loadAttendanceBtn) loadAttendanceBtn.addEventListener('click', loadSavedAttendance);
    if (markAllPresentBtn) markAllPresentBtn.addEventListener('click', () => markAll('Present'));
    if (markAllAbsentBtn) markAllAbsentBtn.addEventListener('click', () => markAll('Absent'));
    if (selectAllPresent) selectAllPresent.addEventListener('change', handleSelectAllPresent);
    if (selectAllAbsent) selectAllAbsent.addEventListener('change', handleSelectAllAbsent);
    console.log('Attendance page event listeners added');
}

/**
 * Initialize Attendance Report Page
 */
function initAttendanceReportPage() {
    console.log('initAttendanceReportPage called');
    loadCoursesForReportFilter();
    loadAttendanceReport();
    
    // Event listeners
    if (reportSearch) reportSearch.addEventListener('input', debounce(loadAttendanceReport, 300));
    if (reportCourseFilter) reportCourseFilter.addEventListener('change', loadAttendanceReport);
    if (reportYearFilter) reportYearFilter.addEventListener('change', loadAttendanceReport);
    if (minAttendanceFilter) minAttendanceFilter.addEventListener('change', loadAttendanceReport);
    if (exportReportBtn) exportReportBtn.addEventListener('click', exportReport);
    console.log('Attendance report page event listeners added');
}

/**
 * Load courses into attendance filter dropdown
 */
function loadCoursesForAttendanceFilter() {
    const students = getStudents();
    const courses = [...new Set(students.map(s => s.course).filter(Boolean))];
    
    attendanceCourseFilter.innerHTML = '<option value="">All Courses</option>' +
        courses.map(course => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join('');
}

/**
 * Load courses into report filter dropdown
 */
function loadCoursesForReportFilter() {
    const students = getStudents();
    const courses = [...new Set(students.map(s => s.course).filter(Boolean))];
    
    reportCourseFilter.innerHTML = '<option value="">All Courses</option>' +
        courses.map(course => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join('');
}

/**
 * Load attendance table for selected date and filters
 */
function loadAttendanceTable() {
    const date = attendanceDate.value;
    const course = attendanceCourseFilter.value;
    const year = attendanceYearFilter.value;
    
    currentAttendanceDate = date;
    
    // Get students based on filters
    const students = getStudents().filter(student => {
        const matchesCourse = !course || student.course === course;
        const matchesYear = !year || student.year === year;
        return matchesCourse && matchesYear;
    });
    
    if (students.length === 0) {
        attendanceTable.classList.add('d-none');
        noStudentsAttendance.classList.remove('d-none');
        saveAttendanceBtn.disabled = true;
        updateStats(0, 0);
        return;
    }
    
    // Get saved attendance for this date
    const savedAttendance = getAttendanceForDate(date) || [];
    const savedMap = new Map(savedAttendance.map(a => [a.studentId, a.status]));
    
    // Build attendance data
    attendanceData = students.map(student => ({
        studentId: student.id,
        rollNumber: student.rollNumber,
        name: student.name,
        course: student.course,
        year: student.year,
        status: savedMap.get(student.id) || 'Present' // Default to Present
    }));
    
    renderAttendanceTable();
    attendanceTable.classList.remove('d-none');
    noStudentsAttendance.classList.add('d-none');
    saveAttendanceBtn.disabled = false;
    
    // Update select all checkboxes
    updateSelectAllCheckboxes();
}

/**
 * Render attendance table
 */
function renderAttendanceTable() {
    attendanceBody.innerHTML = attendanceData.map((student, index) => `
        <tr class="attendance-row ${student.status.toLowerCase()}" data-student-id="${student.studentId}">
            <td>${index + 1}</td>
            <td class="fw-medium">${escapeHtml(student.rollNumber)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td class="text-center">${escapeHtml(student.year)}</td>
            <td class="text-center">
                <input type="checkbox" class="attendance-checkbox present-checkbox" 
                       ${student.status === 'Present' ? 'checked' : ''} 
                       data-student-id="${student.studentId}"
                       aria-label="Mark ${escapeHtml(student.name)} as present">
            </td>
            <td class="text-center">
                <input type="checkbox" class="attendance-checkbox absent-checkbox" 
                       ${student.status === 'Absent' ? 'checked' : ''} 
                       data-student-id="${student.studentId}"
                       aria-label="Mark ${escapeHtml(student.name)} as absent">
            </td>
        </tr>
    `).join('');
    
    // Add event listeners to checkboxes
    attendanceBody.querySelectorAll('.present-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            handleCheckboxChange(this, 'Present');
        });
    });
    
    attendanceBody.querySelectorAll('.absent-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            handleCheckboxChange(this, 'Absent');
        });
    });
    
    updateStats();
}

/**
 * Handle checkbox change - ensure mutual exclusivity
 */
function handleCheckboxChange(checkbox, status) {
    const studentId = checkbox.dataset.studentId;
    const row = checkbox.closest('tr');
    const otherCheckbox = row.querySelector(status === 'Present' ? '.absent-checkbox' : '.present-checkbox');
    
    if (checkbox.checked) {
        otherCheckbox.checked = false;
        row.className = `attendance-row ${status.toLowerCase()}`;
        
        // Update attendance data
        const studentData = attendanceData.find(s => s.studentId === studentId);
        if (studentData) {
            studentData.status = status;
        }
    } else {
        // If unchecking, default to the other status
        otherCheckbox.checked = true;
        row.className = `attendance-row ${otherCheckbox.classList.contains('present-checkbox') ? 'present' : 'absent'}`;
        
        const studentData = attendanceData.find(s => s.studentId === studentId);
        if (studentData) {
            studentData.status = otherCheckbox.classList.contains('present-checkbox') ? 'Present' : 'Absent';
        }
    }
    
    updateStats();
    updateSelectAllCheckboxes();
}

/**
 * Mark all students as present or absent
 */
function markAll(status) {
    attendanceData.forEach(student => {
        student.status = status;
    });
    
    renderAttendanceTable();
}

/**
 * Handle "Select All Present" checkbox
 */
function handleSelectAllPresent() {
    const isChecked = selectAllPresent.checked;
    selectAllAbsent.checked = false;
    
    attendanceBody.querySelectorAll('.present-checkbox').forEach(checkbox => {
        if (checkbox.checked !== isChecked) {
            checkbox.checked = isChecked;
            handleCheckboxChange(checkbox, 'Present');
        }
    });
}

/**
 * Handle "Select All Absent" checkbox
 */
function handleSelectAllAbsent() {
    const isChecked = selectAllAbsent.checked;
    selectAllPresent.checked = false;
    
    attendanceBody.querySelectorAll('.absent-checkbox').forEach(checkbox => {
        if (checkbox.checked !== isChecked) {
            checkbox.checked = isChecked;
            handleCheckboxChange(checkbox, 'Absent');
        }
    });
}

/**
 * Update select all checkboxes state
 */
function updateSelectAllCheckboxes() {
    const presentCheckboxes = attendanceBody.querySelectorAll('.present-checkbox');
    const absentCheckboxes = attendanceBody.querySelectorAll('.absent-checkbox');
    
    const allPresent = Array.from(presentCheckboxes).every(cb => cb.checked);
    const allAbsent = Array.from(absentCheckboxes).every(cb => cb.checked);
    
    selectAllPresent.checked = allPresent;
    selectAllAbsent.checked = allAbsent;
    
    selectAllPresent.indeterminate = !allPresent && Array.from(presentCheckboxes).some(cb => cb.checked);
    selectAllAbsent.indeterminate = !allAbsent && Array.from(absentCheckboxes).some(cb => cb.checked);
}

/**
 * Update attendance stats display
 */
function updateStats() {
    const presentCount = attendanceData.filter(s => s.status === 'Present').length;
    const absentCount = attendanceData.filter(s => s.status === 'Absent').length;
    
    if (attendanceStats) {
        attendanceStats.textContent = `Present: ${presentCount} | Absent: ${absentCount}`;
    }
}

/**
 * Save attendance to localStorage
 */
function saveAttendanceForm() {
    if (attendanceData.length === 0) {
        alert('No attendance data to save');
        return;
    }
    
    const records = attendanceData.map(student => ({
        studentId: student.studentId,
        status: student.status
    }));
    
    saveAttendanceForDate(currentAttendanceDate, records);
    alert('Attendance Saved Successfully');
}

/**
 * Load saved attendance for current date
 */
function loadSavedAttendance() {
    loadAttendanceTable();
    alert('Saved attendance loaded');
}

/**
 * Load and render attendance report
 */
function loadAttendanceReport() {
    const searchTerm = reportSearch.value.toLowerCase().trim();
    const course = reportCourseFilter.value;
    const year = reportYearFilter.value;
    const minAttendance = parseInt(minAttendanceFilter.value) || 0;
    
    const students = getStudents().filter(student => {
        const matchesSearch = !searchTerm || 
            student.name.toLowerCase().includes(searchTerm) ||
            student.rollNumber.toLowerCase().includes(searchTerm);
        const matchesCourse = !course || student.course === course;
        const matchesYear = !year || student.year === year;
        return matchesSearch && matchesCourse && matchesYear;
    });
    
    if (students.length === 0) {
        reportTable.classList.add('d-none');
        noReportData.classList.remove('d-none');
        summaryCards.innerHTML = '';
        return;
    }
    
    // Calculate attendance for each student
    const attendanceRecords = getAttendance();
    const reportData = students.map(student => {
        let presentDays = 0;
        let absentDays = 0;
        
        attendanceRecords.forEach(record => {
            const studentRecord = record.records.find(r => r.studentId === student.id);
            if (studentRecord) {
                if (studentRecord.status === 'Present') presentDays++;
                else absentDays++;
            }
        });
        
        const totalDays = presentDays + absentDays;
        const attendancePercent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
        
        return {
            ...student,
            presentDays,
            absentDays,
            totalDays,
            attendancePercent
        };
    }).filter(student => student.attendancePercent >= minAttendance);
    
    if (reportData.length === 0) {
        reportTable.classList.add('d-none');
        noReportData.classList.remove('d-none');
        summaryCards.innerHTML = '';
        return;
    }
    
    // Render summary cards
    const totalStudents = reportData.length;
    const avgAttendance = Math.round(reportData.reduce((sum, s) => sum + s.attendancePercent, 0) / totalStudents);
    const totalPresent = reportData.reduce((sum, s) => sum + s.presentDays, 0);
    const totalAbsent = reportData.reduce((sum, s) => sum + s.absentDays, 0);
    
    summaryCards.innerHTML = `
        <div class="col-md-3">
            <div class="summary-card">
                <div class="summary-icon primary"><i class="bi bi-people-fill"></i></div>
                <div class="summary-value">${totalStudents}</div>
                <div class="summary-label">Total Students</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="summary-card">
                <div class="summary-icon success"><i class="bi bi-check-circle-fill"></i></div>
                <div class="summary-value">${avgAttendance}%</div>
                <div class="summary-label">Avg Attendance</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="summary-card">
                <div class="summary-icon success"><i class="bi bi-check-circle-fill"></i></div>
                <div class="summary-value">${totalPresent}</div>
                <div class="summary-label">Total Present Days</div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="summary-card">
                <div class="summary-icon danger"><i class="bi bi-x-circle-fill"></i></div>
                <div class="summary-value">${totalAbsent}</div>
                <div class="summary-label">Total Absent Days</div>
            </div>
        </div>
    `;
    
    // Render report table
    reportBody.innerHTML = reportData.map((student, index) => {
        let percentageClass = 'poor';
        if (student.attendancePercent >= 75) percentageClass = 'excellent';
        else if (student.attendancePercent >= 50) percentageClass = 'good';
        else if (student.attendancePercent >= 25) percentageClass = 'fair';
        
        return `
            <tr>
                <td>${index + 1}</td>
                <td class="fw-medium">${escapeHtml(student.rollNumber)}</td>
                <td>${escapeHtml(student.name)}</td>
                <td>${escapeHtml(student.course)}</td>
                <td class="text-center">${escapeHtml(student.year)}</td>
                <td class="text-center fw-medium text-success">${student.presentDays}</td>
                <td class="text-center fw-medium text-danger">${student.absentDays}</td>
                <td class="text-center fw-medium">${student.totalDays}</td>
                <td class="text-center">
                    <span class="attendance-percentage ${percentageClass}">
                        ${student.attendancePercent}%
                    </span>
                </td>
            </tr>
        `;
    }).join('');
    
    reportTable.classList.remove('d-none');
    noReportData.classList.add('d-none');
}

/**
 * Export report as CSV
 */
function exportReport() {
    const rows = reportBody.querySelectorAll('tr');
    if (rows.length === 0) {
        alert('No data to export');
        return;
    }
    
    let csv = 'Roll Number,Name,Course,Year,Present Days,Absent Days,Total Days,Attendance %\n';
    
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const data = Array.from(cells).slice(1).map(cell => {
            // Get text content, handling the percentage badge
            const badge = cell.querySelector('.attendance-percentage');
            return badge ? badge.textContent.trim() : cell.textContent.trim();
        });
        csv += data.map(d => `"${d}"`).join(',') + '\n';
    });
    
    // Download CSV
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}