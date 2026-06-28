/**
 * Storage Utility Functions
 * Handles all localStorage operations for the Student Management System
 */

// Key names for localStorage
const STORAGE_KEYS = {
    STUDENTS: 'sms_students',
    ATTENDANCE: 'sms_attendance',
    SETTINGS: 'sms_settings'
};

/**
 * Get all students from localStorage
 * @returns {Array} Array of student objects
 */
function getStudents() {
    const studentsData = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const students = studentsData ? JSON.parse(studentsData) : [];
    console.log('getStudents returned', students.length, 'students');
    return students;
}

/**
 * Save students array to localStorage
 * @param {Array} students - Array of student objects
 */
function saveStudents(students) {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
}

/**
 * Add a new student to localStorage
 * @param {Object} student - Student object to add
 * @returns {Object} The added student with generated ID
 */
function addStudent(student) {
    console.log('addStudent called with:', student);
    const students = getStudents();
    console.log('Current students count:', students.length);
    const newStudent = {
        id: Date.now().toString(), // Simple unique ID
        ...student,
        createdAt: new Date().toISOString()
    };
    students.push(newStudent);
    saveStudents(students);
    console.log('Student saved. New total:', students.length);
    console.log('New student:', newStudent);
    return newStudent;
}

/**
 * Update an existing student
 * @param {string} id - Student ID
 * @param {Object} updatedData - Updated student data
 * @returns {Object|null} Updated student or null if not found
 */
function updateStudent(id, updatedData) {
    const students = getStudents();
    const index = students.findIndex(student => student.id === id);
    if (index !== -1) {
        students[index] = { ...students[index], ...updatedData };
        saveStudents(students);
        return students[index];
    }
    return null;
}

/**
 * Delete a student by ID
 * @param {string} id - Student ID to delete
 * @returns {boolean} True if deleted, false if not found
 */
function deleteStudent(id) {
    const students = getStudents();
    const filteredStudents = students.filter(student => student.id !== id);
    if (filteredStudents.length !== students.length) {
        saveStudents(filteredStudents);
        return true;
    }
    return false;
}

/**
 * Get a single student by ID
 * @param {string} id - Student ID
 * @returns {Object|null} Student object or null if not found
 */
function getStudentById(id) {
    const students = getStudents();
    return students.find(student => student.id === id) || null;
}

/**
 * Get attendance records from localStorage
 * @returns {Array} Array of attendance objects
 */
function getAttendance() {
    const attendanceData = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
    return attendanceData ? JSON.parse(attendanceData) : [];
}

/**
 * Save attendance records to localStorage
 * @param {Array} attendance - Array of attendance objects
 */
function saveAttendance(attendance) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(attendance));
}

/**
 * Save attendance for a specific date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @param {Array} records - Array of attendance records for that date
 */
function saveAttendanceForDate(date, records) {
    const attendance = getAttendance();
    const existingIndex = attendance.findIndex(record => record.date === date);
    const newRecord = { date, records, savedAt: new Date().toISOString() };
    
    if (existingIndex !== -1) {
        attendance[existingIndex] = newRecord;
    } else {
        attendance.push(newRecord);
    }
    saveAttendance(attendance);
}

/**
 * Get attendance for a specific date
 * @param {string} date - Date string (YYYY-MM-DD)
 * @returns {Array|null} Attendance records for that date or null
 */
function getAttendanceForDate(date) {
    const attendance = getAttendance();
    const record = attendance.find(record => record.date === date);
    return record ? record.records : null;
}

/**
 * Get settings from localStorage
 * @returns {Object} Settings object
 */
function getSettings() {
    const settingsData = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return settingsData ? JSON.parse(settingsData) : { darkMode: false };
}

/**
 * Save settings to localStorage
 * @param {Object} settings - Settings object
 */
function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

/**
 * Clear all data from localStorage
 */
function clearAllData() {
    localStorage.removeItem(STORAGE_KEYS.STUDENTS);
    localStorage.removeItem(STORAGE_KEYS.ATTENDANCE);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
}

/**
 * Generate sample students for testing
 */
function generateSampleStudents() {
    const sampleStudents = [
        {
            name: "John Smith",
            rollNumber: "CS2024001",
            age: "20",
            gender: "Male",
            dateOfBirth: "2004-05-15",
            course: "Computer Science",
            year: "2",
            email: "john.smith@university.edu",
            phone: "555-0101",
            address: "123 Main St, City",
            guardianName: "Robert Smith",
            guardianPhone: "555-0102"
        },
        {
            name: "Emily Johnson",
            rollNumber: "CS2024002",
            age: "19",
            gender: "Female",
            dateOfBirth: "2005-08-22",
            course: "Computer Science",
            year: "1",
            email: "emily.j@university.edu",
            phone: "555-0103",
            address: "456 Oak Ave, City",
            guardianName: "Michael Johnson",
            guardianPhone: "555-0104"
        },
        {
            name: "Michael Brown",
            rollNumber: "EE2024001",
            age: "21",
            gender: "Male",
            dateOfBirth: "2003-11-30",
            course: "Electrical Engineering",
            year: "3",
            email: "michael.b@university.edu",
            phone: "555-0105",
            address: "789 Pine Rd, City",
            guardianName: "David Brown",
            guardianPhone: "555-0106"
        },
        {
            name: "Sarah Davis",
            rollNumber: "ME2024001",
            age: "20",
            gender: "Female",
            dateOfBirth: "2004-03-18",
            course: "Mechanical Engineering",
            year: "2",
            email: "sarah.d@university.edu",
            phone: "555-0107",
            address: "321 Elm St, City",
            guardianName: "James Davis",
            guardianPhone: "555-0108"
        },
        {
            name: "Chris Wilson",
            rollNumber: "CS2024003",
            age: "22",
            gender: "Male",
            dateOfBirth: "2002-09-12",
            course: "Computer Science",
            year: "4",
            email: "chris.w@university.edu",
            phone: "555-0109",
            address: "654 Maple Dr, City",
            guardianName: "Thomas Wilson",
            guardianPhone: "555-0110"
        }
    ];

    const existingStudents = getStudents();
    if (existingStudents.length === 0) {
        sampleStudents.forEach(student => addStudent(student));
    }
}

// Commented out auto-generation - users will add their own students
// generateSampleStudents();