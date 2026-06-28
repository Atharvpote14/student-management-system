/**
 * Students JavaScript - Student Management System
 * Handles students.html, addstudent.html, and student-details.html
 */

// DOM Elements - Students Page
let studentsBody = null;
let studentsTable = null;
let noStudentsMessage = null;
let searchInput = null;
let courseFilter = null;
let yearFilter = null;
let pagination = null;
let paginationContainer = null;

// DOM Elements - Add Student Page
let studentForm = null;

// DOM Elements - Student Details Page
let notFoundMessage = null;

// State
let allStudents = [];
let filteredStudents = [];
let currentPage = 1;
const studentsPerPage = 10;

// Initialize based on current page
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    console.log('Current path:', window.location.pathname);
    
    // Initialize DOM elements based on current page
    studentsBody = document.getElementById('studentsBody');
    studentsTable = document.getElementById('studentsTable');
    noStudentsMessage = document.getElementById('noStudentsMessage');
    searchInput = document.getElementById('searchInput');
    courseFilter = document.getElementById('courseFilter');
    yearFilter = document.getElementById('yearFilter');
    pagination = document.getElementById('pagination');
    paginationContainer = document.getElementById('paginationContainer');
    studentForm = document.getElementById('studentForm');
    notFoundMessage = document.getElementById('notFoundMessage');
    
    // Check for page-specific elements
    const hasStudentsTable = document.getElementById('studentsTable');
    const hasStudentForm = document.getElementById('studentForm');
    const hasNotFoundMessage = document.getElementById('notFoundMessage');
    
    console.log('Has students table:', !!hasStudentsTable);
    console.log('Has student form:', !!hasStudentForm);
    console.log('Has not found message:', !!hasNotFoundMessage);
    
    const path = window.location.pathname;
    const isStudentsPage = path.includes('students.html');
    const isAddStudentPage = path.includes('addstudent.html');
    const isDetailsPage = path.includes('student-details.html');
    
    console.log('Path checks - students:', isStudentsPage, 'add:', isAddStudentPage, 'details:', isDetailsPage);
    
    if (hasStudentForm) {
        console.log('Initializing Add Student Page');
        initAddStudentPage();
    } else if (hasNotFoundMessage) {
        console.log('Initializing Student Details Page');
        initStudentDetailsPage();
    } else if (hasStudentsTable) {
        console.log('Initializing Students List Page');
        initStudentsPage();
    }
});

/**
 * Initialize Students List Page
 */
function initStudentsPage() {
    console.log('initStudentsPage called');
    loadStudents();
    setupEventListeners();
    
    // Load courses for filter
    loadCourseFilter();
    console.log('Students page initialized');
}

/**
 * Load all students and render table
 */
function loadStudents() {
    console.log('loadStudents called');
    allStudents = getStudents();
    console.log('All students loaded:', allStudents.length, allStudents);
    applyFilters();
}

/**
 * Load courses into filter dropdown
 */
function loadCourseFilter() {
    if (!courseFilter) return;
    
    const courses = [...new Set(allStudents.map(s => s.course).filter(Boolean))];
    courseFilter.innerHTML = '<option value="">All Courses</option>' +
        courses.map(course => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join('');
}

/**
 * Apply search and filters
 */
function applyFilters() {
    const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
    const course = courseFilter ? courseFilter.value : '';
    const year = yearFilter ? yearFilter.value : '';
    
    filteredStudents = allStudents.filter(student => {
        const matchesSearch = !searchTerm || 
            student.name.toLowerCase().includes(searchTerm) ||
            student.rollNumber.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm);
        const matchesCourse = !course || student.course === course;
        const matchesYear = !year || student.year === year;
        return matchesSearch && matchesCourse && matchesYear;
    });
    
    currentPage = 1;
    renderStudentsTable();
    renderPagination();
}

/**
 * Render students table
 */
function renderStudentsTable() {
    console.log('renderStudentsTable called, filteredStudents:', filteredStudents.length);
    
    if (!studentsBody || !studentsTable || !noStudentsMessage || !paginationContainer) {
        console.error('Required DOM elements not found');
        return;
    }
    
    if (filteredStudents.length === 0) {
        console.log('No filtered students, showing no students message');
        studentsTable.classList.add('d-none');
        noStudentsMessage.classList.remove('d-none');
        paginationContainer.classList.add('d-none');
        return;
    }
    
    console.log('Rendering students table with', filteredStudents.length, 'students');
    studentsTable.classList.remove('d-none');
    noStudentsMessage.classList.add('d-none');
    paginationContainer.classList.remove('d-none');
    
    const start = (currentPage - 1) * studentsPerPage;
    const end = start + studentsPerPage;
    const pageStudents = filteredStudents.slice(start, end);
    
    console.log('Page students to render:', pageStudents.length);
    
    studentsBody.innerHTML = pageStudents.map((student, index) => {
        const gender = student.gender || 'Other';
        const genderLower = gender.toLowerCase();
        const genderIcon = genderLower === 'male' ? 'male' : genderLower === 'female' ? 'female' : 'ambiguous';
        
        return `
        <tr>
            <td>${start + index + 1}</td>
            <td class="fw-medium">${escapeHtml(student.rollNumber)}</td>
            <td>${escapeHtml(student.name)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td class="text-center">${escapeHtml(student.year)}</td>
            <td class="text-center">
                <span class="gender-badge ${genderLower}">
                    <i class="bi bi-gender-${genderIcon} me-1"></i>
                    ${escapeHtml(gender)}
                </span>
            </td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.phone)}</td>
            <td>
                <div class="table-actions">
                    <a href="student-details.html?id=${student.id}" class="btn btn-sm btn-outline-primary" title="View Details">
                        <i class="bi bi-eye-fill"></i>
                    </a>
                    <a href="addstudent.html?edit=${student.id}" class="btn btn-sm btn-outline-secondary" title="Edit">
                        <i class="bi bi-pencil-fill"></i>
                    </a>
                    <button type="button" class="btn btn-sm btn-outline-danger" onclick="handleDeleteStudent('${student.id}')" title="Delete">
                        <i class="bi bi-trash-fill"></i>
                    </button>
                </div>
            </td>
        </tr>
    `;
    }).join('');
    
    console.log('Students table rendered');
}

/**
 * Render pagination controls
 */
function renderPagination() {
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHtml = '';
    
    // Previous button
    paginationHtml += `
        <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;" aria-label="Previous">
                <i class="bi bi-chevron-left"></i>
            </a>
        </li>
    `;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        paginationHtml += `<li class="page-item"><a class="page-link" href="#" onclick="changePage(1); return false;">1</a></li>`;
        if (startPage > 2) {
            paginationHtml += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHtml += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
            </li>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHtml += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
        paginationHtml += `<li class="page-item"><a class="page-link" href="#" onclick="changePage(${totalPages}); return false;">${totalPages}</a></li>`;
    }
    
    // Next button
    paginationHtml += `
        <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;" aria-label="Next">
                <i class="bi bi-chevron-right"></i>
            </a>
        </li>
    `;
    
    pagination.innerHTML = paginationHtml;
}

/**
 * Change page
 * @param {number} page - Page number
 */
function changePage(page) {
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderStudentsTable();
    renderPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Setup event listeners for students page
 */
function setupEventListeners() {
    // Search input with debounce
    if (searchInput) {
        searchInput.addEventListener('input', debounce(applyFilters, 300));
    }
    
    // Filter changes
    if (courseFilter) {
        courseFilter.addEventListener('change', applyFilters);
    }
    if (yearFilter) {
        yearFilter.addEventListener('change', applyFilters);
    }
}

/**
 * Delete student with confirmation
 * @param {string} studentId - Student ID to delete
 */
function handleDeleteStudent(studentId) {
    const student = getStudentById(studentId);
    if (!student) return;
    
    if (confirm(`Are you sure you want to delete ${student.name} (${student.rollNumber})? This action cannot be undone.`)) {
        if (deleteStudent(studentId)) {
            alert('Student deleted successfully');
            loadStudents();
        } else {
            alert('Failed to delete student');
        }
    }
}

/**
 * Initialize Add/Edit Student Page
 */
function initAddStudentPage() {
    console.log('Initializing Add Student Page...');
    
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    
    // Set max date for DOB (18 years ago)
    const maxDob = new Date();
    maxDob.setFullYear(maxDob.getFullYear() - 15);
    document.getElementById('dateOfBirth').max = maxDob.toISOString().split('T')[0];
    
    if (editId) {
        console.log('Edit mode for student ID:', editId);
        loadStudentForEdit(editId);
        document.querySelector('#studentForm button[type="submit"]').innerHTML = '<i class="bi bi-save-fill me-2"></i>Update Student';
        document.querySelector('#form-heading').textContent = 'Edit Student Information';
    }
    
    if (studentForm) {
        console.log('Adding submit event listener to form');
        studentForm.addEventListener('submit', handleFormSubmit);
        
        // Form validation
        const inputs = studentForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearValidation);
        });
    } else {
        console.error('Student form not found!');
    }
}

/**
 * Load student data for editing
 * @param {string} studentId - Student ID to edit
 */
function loadStudentForEdit(studentId) {
    const student = getStudentById(studentId);
    if (!student) {
        alert('Student not found');
        window.location.href = 'students.html';
        return;
    }
    
    // Fill form fields
    Object.keys(student).forEach(key => {
        const field = document.getElementById(key);
        if (field) {
            if (field.type === 'checkbox') {
                field.checked = student[key];
            } else if (field.type === 'radio') {
                const radio = document.querySelector(`input[name="${key}"][value="${student[key]}"]`);
                if (radio) radio.checked = true;
            } else {
                field.value = student[key];
            }
        }
    });
    
    // Store edit ID in form
    studentForm.dataset.editId = studentId;
}

/**
 * Handle form submission
 * @param {Event} event - Submit event
 */
function handleFormSubmit(event) {
    console.log('Form submitted!');
    event.preventDefault();
    
    // Validate all required fields
    const requiredFields = studentForm.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        console.log('Form validation failed');
        // Focus first invalid field
        const firstInvalid = studentForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
    }
    
    // Collect form data
    const formData = new FormData(studentForm);
    const studentData = {};
    
    formData.forEach((value, key) => {
        if (key !== 'photo') {
            studentData[key] = value;
        }
    });
    
    console.log('Student data collected:', studentData);
    
    // Handle edit vs new
    const editId = studentForm.dataset.editId;
    
    if (editId) {
        console.log('Updating student:', editId);
        if (updateStudent(editId, studentData)) {
            alert('Student Updated Successfully');
            window.location.href = 'student-details.html?id=' + editId;
        } else {
            alert('Failed to update student');
        }
    } else {
        console.log('Adding new student');
        const newStudent = addStudent(studentData);
        console.log('New student added:', newStudent);
        if (newStudent) {
            alert('Student Successfully Added');
            studentForm.reset();
            // Clear validation states
            studentForm.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
                el.classList.remove('is-valid', 'is-invalid');
            });
        } else {
            alert('Failed to add student');
        }
    }
}

/**
 * Validate a single field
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
    } else if (field.type === 'number' && value) {
        const min = parseInt(field.min);
        const max = parseInt(field.max);
        const num = parseInt(value);
        if (isNaN(num) || (min && num < min) || (max && num > max)) {
            isValid = false;
        }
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
 * Clear validation state on input
 * @param {Event} event - Input event
 */
function clearValidation(event) {
    const field = event.target;
    field.classList.remove('is-invalid', 'is-valid');
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Initialize Student Details Page
 */
function initStudentDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const studentId = urlParams.get('id');
    
    if (!studentId) {
        showNotFound();
        return;
    }
    
    loadStudentDetails(studentId);
    
    // Setup edit/delete buttons
    document.getElementById('editBtn').addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = `addstudent.html?edit=${studentId}`;
    });
    
    document.getElementById('deleteBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
            if (deleteStudent(studentId)) {
                alert('Student deleted successfully');
                window.location.href = 'students.html';
            } else {
                alert('Failed to delete student');
            }
        }
    });
}

/**
 * Load and display student details
 * @param {string} studentId - Student ID
 */
function loadStudentDetails(studentId) {
    const student = getStudentById(studentId);
    
    if (!student) {
        showNotFound();
        return;
    }
    
    // Calculate attendance percentage
    const attendanceRecords = getAttendance();
    let presentDays = 0;
    let totalDays = 0;
    
    attendanceRecords.forEach(record => {
        const studentRecord = record.records.find(r => r.studentId === studentId);
        if (studentRecord) {
            totalDays++;
            if (studentRecord.status === 'Present') presentDays++;
        }
    });
    
    const attendancePercent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;
    
    // Update page title
    document.getElementById('studentNameHeading').textContent = `${student.name} (${student.rollNumber})`;
    document.title = `${student.name} - Student Details`;
    
    // Update profile card
    document.getElementById('detailName').textContent = student.name;
    document.getElementById('detailRollNumber').textContent = student.rollNumber;
    
    const gender = student.gender || 'Other';
    const genderLower = gender.toLowerCase();
    const genderIcon = genderLower === 'male' ? 'male' : genderLower === 'female' ? 'female' : 'ambiguous';
    const genderBadgeColor = gender === 'Male' ? 'primary' : gender === 'Female' ? 'danger' : 'secondary';
    
    document.getElementById('genderBadge').innerHTML = `<i class="bi bi-gender-${genderIcon}"></i> ${gender}`;
    document.getElementById('genderBadge').className = `position-absolute bottom-0 end-0 badge bg-${genderBadgeColor} p-2`;
    
    // Update info fields
    document.getElementById('infoName').textContent = student.name;
    document.getElementById('infoRollNumber').textContent = student.rollNumber;
    document.getElementById('infoAge').textContent = student.age;
    document.getElementById('infoGender').textContent = student.gender;
    document.getElementById('infoDob').textContent = formatDate(student.dateOfBirth);
    document.getElementById('infoCourse').textContent = student.course;
    document.getElementById('infoYear').textContent = `Year ${student.year}`;
    document.getElementById('infoEmail').textContent = student.email;
    document.getElementById('infoEmail').href = `mailto:${student.email}`;
    document.getElementById('infoPhone').textContent = student.phone;
    document.getElementById('infoPhone').href = `tel:${student.phone}`;
    document.getElementById('infoAddress').textContent = student.address;
    document.getElementById('infoGuardianName').textContent = student.guardianName;
    document.getElementById('infoGuardianPhone').textContent = student.guardianPhone;
    document.getElementById('infoGuardianPhone').href = `tel:${student.guardianPhone}`;
    document.getElementById('attendanceBadge').textContent = `${attendancePercent}%`;
    
    const attendanceBadgeClass = attendancePercent >= 75 ? 'bg-success' : attendancePercent >= 50 ? 'bg-warning' : 'bg-danger';
    document.getElementById('attendanceBadge').className = `badge ${attendanceBadgeClass}`;
    
    // Update edit/delete buttons
    document.getElementById('editBtn').href = `addstudent.html?edit=${studentId}`;
    document.getElementById('deleteBtn').onclick = () => {
        if (confirm(`Are you sure you want to delete ${student.name} (${student.rollNumber})? This action cannot be undone.`)) {
            if (deleteStudent(studentId)) {
                alert('Student deleted successfully');
                window.location.href = 'students.html';
            } else {
                alert('Failed to delete student');
            }
        }
    };
}

/**
 * Show not found message
 */
function showNotFound() {
    document.getElementById('profileCard').style.display = 'none';
    document.querySelector('.col-lg-8').style.display = 'none';
    notFoundMessage.classList.remove('d-none');
}

/**
 * Format date for display
 * @param {string} dateStr - Date string
 * @returns {string} Formatted date
 */
function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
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

// Make functions globally accessible for inline handlers
window.changePage = changePage;
window.handleDeleteStudent = handleDeleteStudent;