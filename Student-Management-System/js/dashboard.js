/**
 * Dashboard JavaScript - Student Management System
 * Handles dashboard statistics, recent students, and quick actions
 */

// DOM Elements
const statsContainer = document.getElementById('statsContainer');
const actionsContainer = document.getElementById('actionsContainer');
const recentStudentsBody = document.getElementById('recentStudentsBody');
const recentStudentsTable = document.getElementById('recentStudentsTable');
const noStudentsMessage = document.getElementById('noStudentsMessage');

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    console.log('Dashboard initializing...');
    loadDashboardStats();
    loadQuickActions();
    loadRecentStudents();
    console.log('Dashboard initialization complete');
});

/**
 * Load and display dashboard statistics
 */
function loadDashboardStats() {
    const students = getStudents();
    const totalStudents = students.length;
    const maleStudents = students.filter(s => s.gender === 'Male').length;
    const femaleStudents = students.filter(s => s.gender === 'Female').length;
    
    // Calculate today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = getAttendanceForDate(today) || [];
    const presentToday = todayAttendance.filter(a => a.status === 'Present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'Absent').length;
    const totalToday = presentToday + absentToday;
    const attendancePercent = totalToday > 0 ? Math.round((presentToday / totalToday) * 100) : 0;
    
    // Stats data
    const stats = [
        {
            icon: 'bi-people-fill',
            label: 'Total Students',
            value: totalStudents,
            color: 'primary',
            change: null
        },
        {
            icon: 'bi-gender-male',
            label: 'Male Students',
            value: maleStudents,
            color: 'info',
            change: null
        },
        {
            icon: 'bi-gender-female',
            label: 'Female Students',
            value: femaleStudents,
            color: 'danger',
            change: null
        },
        {
            icon: 'bi-calendar-check-fill',
            label: 'Today\'s Attendance %',
            value: attendancePercent + '%',
            color: 'success',
            change: null
        },
        {
            icon: 'bi-check-circle-fill',
            label: 'Students Present',
            value: presentToday,
            color: 'success',
            change: null
        },
        {
            icon: 'bi-x-circle-fill',
            label: 'Students Absent',
            value: absentToday,
            color: 'danger',
            change: null
        }
    ];
    
    // Render stats cards
    statsContainer.innerHTML = stats.map(stat => `
        <div class="col-xl-2 col-md-4 col-6">
            <div class="stat-card">
                <div class="stat-icon ${stat.color}">
                    <i class="bi ${stat.icon}"></i>
                </div>
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
            </div>
        </div>
    `).join('');
}

/**
 * Load and display quick action buttons
 */
function loadQuickActions() {
    const actions = [
        {
            icon: 'bi-person-plus-fill',
            label: 'Add Student',
            href: 'addstudent.html',
            color: 'primary'
        },
        {
            icon: 'bi-people-fill',
            label: 'View All Students',
            href: 'students.html',
            color: 'secondary'
        },
        {
            icon: 'bi-clipboard-check-fill',
            label: 'Mark Attendance',
            href: 'attendance.html',
            color: 'success'
        },
        {
            icon: 'bi-bar-chart-fill',
            label: 'View Reports',
            href: 'attendance-report.html',
            color: 'info'
        }
    ];
    
    actionsContainer.innerHTML = actions.map(action => `
        <div class="col-3">
            <a href="${action.href}" class="action-btn">
                <i class="bi ${action.icon}"></i>
                <span>${action.label}</span>
            </a>
        </div>
    `).join('');
}

/**
 * Load and display recent students (last 5)
 */
function loadRecentStudents() {
    console.log('loadRecentStudents called');
    const students = getStudents();
    console.log('Students loaded for dashboard:', students.length, students);
    
    if (students.length === 0) {
        console.log('No students found, showing no students message');
        recentStudentsTable.classList.add('d-none');
        noStudentsMessage.classList.remove('d-none');
        return;
    }
    
    // Sort by creation date (newest first) and take first 5
    const recentStudents = [...students]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
    
    console.log('Recent students to display:', recentStudents);
    
    recentStudentsBody.innerHTML = recentStudents.map((student, index) => `
        <tr>
            <td>${index + 1}</td>
            <td class="fw-medium">${escapeHtml(student.rollNumber)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td>${escapeHtml(student.year)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>
                <div class="table-actions">
                    <a href="student-details.html?id=${student.id}" class="btn btn-sm btn-outline-primary" title="View Details">
                        <i class="bi bi-eye-fill"></i>
                    </a>
                    <a href="addstudent.html?edit=${student.id}" class="btn btn-sm btn-outline-secondary" title="Edit">
                        <i class="bi bi-pencil-fill"></i>
                    </a>
                </div>
            </td>
        </tr>
    `).join('');
    
    recentStudentsTable.classList.remove('d-none');
    noStudentsMessage.classList.add('d-none');
    console.log('Recent students displayed');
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