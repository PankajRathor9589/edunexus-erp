// app.js

const API_BASE_URL = 'http://127.0.0.1:5000/api';
let studentDataCache = {}; 

document.addEventListener('DOMContentLoaded', () => {
    // Check local storage for existing token on load
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('userRole');
    const roleTitle = localStorage.getItem('userRoleTitle');

    if (token && role) {
        showView(role, roleTitle);
        if (role === 'staff') {
            fetchStudentData(); 
            // Initialize all forms for staff
            submitMarkForm();
            submitBiometricsForm(); 
            submitRegistrationForm(); 
        } else if (role === 'student') {
            fetchMyProfile();
        }
    } else {
        showView('login');
    }

    // Event Listeners
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('logoutButton').addEventListener('click', handleLogout);
    
    // Setup modal functionality
    const modal = document.getElementById('studentDetailModal');
    const closeBtn = document.querySelector('.close-button');
    closeBtn.onclick = function() {
        modal.style.display = "none";
    }
    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
        }
    }
});


// --- VIEW MANAGEMENT ---

function showView(role, roleTitle = '') {
    // Hide all main sections
    document.getElementById('loginView').style.display = 'none';
    document.getElementById('staffDashboardView').style.display = 'none';
    document.getElementById('studentProfileView').style.display = 'none';
    document.getElementById('logoutButton').style.display = 'none';
    document.getElementById('welcomeMessage').textContent = '';
    document.getElementById('biometricsEnrollmentSection').style.display = 'none';

    if (role === 'staff') {
        document.getElementById('staffDashboardView').style.display = 'block';
        document.getElementById('logoutButton').style.display = 'block';
        document.getElementById('welcomeMessage').textContent = `Welcome, Staff User (${roleTitle})`;
        
        // Show Biometrics Section only for HOD/Mentor
        if (roleTitle === 'HOD' || roleTitle === 'Mentor') {
            document.getElementById('biometricsEnrollmentSection').style.display = 'block';
        }

    } else if (role === 'student') {
        document.getElementById('studentProfileView').style.display = 'block';
        document.getElementById('logoutButton').style.display = 'block';
        document.getElementById('welcomeMessage').textContent = `Welcome, Student.`;
        
    } else {
        // Default to login view
        document.getElementById('loginView').style.display = 'block';
    }
}


// --- AUTHENTICATION HANDLERS ---

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const messageDisplay = document.getElementById('loginMessage');

    messageDisplay.textContent = 'Logging in...';

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();

        if (response.ok) {
            // Save token and role to local storage
            localStorage.setItem('token', result.token);
            localStorage.setItem('userRole', result.role);
            localStorage.setItem('userRoleTitle', result.role_title || '');
            
            messageDisplay.textContent = 'Login successful!';
            
            // Navigate to the correct dashboard
            showView(result.role, result.role_title);

            if (result.role === 'staff') {
                fetchStudentData();
                submitMarkForm();
                submitBiometricsForm(); 
                submitRegistrationForm(); 
            } else if (result.role === 'student') {
                fetchMyProfile();
            }

        } else {
            messageDisplay.textContent = `Login Error: ${result.message}`;
        }
    } catch (error) {
        console.error('Login Error:', error);
        messageDisplay.textContent = 'Error during login. Check server status.';
    }
}

function handleLogout() {
    localStorage.clear();
    studentDataCache = {};
    showView('login');
    document.getElementById('loginMessage').textContent = 'Logged out successfully.';
}


// --- STAFF (HOD/MENTOR) DASHBOARD LOGIC ---

async function fetchStudentData() {
    const token = localStorage.getItem('token');
    if (!token) return;

    const tbody = document.getElementById('studentSummaryTableBody');
    tbody.innerHTML = '<tr><td colspan="7">Loading student data...</td></tr>';

    try {
        const response = await fetch(`${API_BASE_URL}/students`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            if(response.status === 401 || response.status === 403) {
                 handleLogout();
                 return;
            }
            throw new Error(`Failed to fetch student data: ${response.statusText}`);
        }

        const students = await response.json();
        tbody.innerHTML = '';
        studentDataCache = students; // Cache the summary data
        
        const userRoleTitle = localStorage.getItem('userRoleTitle');

        students.forEach(student => {
            const row = tbody.insertRow();
            row.insertCell().textContent = student.student_id;
            row.insertCell().textContent = student.name;
            row.insertCell().textContent = student.class;
            row.insertCell().textContent = student.avg_score + ' %';
            row.insertCell().textContent = student.attendance_percent + ' %';
            row.insertCell().textContent = student.biometric_status;

            const actionCell = row.insertCell();

            // Detail Button (View)
            const detailBtn = document.createElement('button');
            detailBtn.textContent = 'Details';
            detailBtn.className = 'detail-btn';
            detailBtn.addEventListener('click', () => showStudentDetails(student.student_id));
            actionCell.appendChild(detailBtn);
            
            // HOD: Delete Button
            if (userRoleTitle === 'HOD') {
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = 'Delete';
                deleteBtn.className = 'delete-btn';
                deleteBtn.addEventListener('click', () => deleteStudent(student.student_id));
                actionCell.appendChild(deleteBtn);
            }
        });

    } catch (error) {
        console.error('Fetch Student Data Error:', error);
        tbody.innerHTML = '<tr><td colspan="7" class="error">Error loading data. Check console.</td></tr>';
    }
}


function showStudentDetails(student_id) {
    const student = studentDataCache.find(s => s.student_id === student_id);
    if (!student) return;

    // We only display cached data for demo
    
    document.getElementById('modalStudentName').textContent = student.name;
    const detailsContent = document.getElementById('modalDetailsContent');
    
    detailsContent.innerHTML = `
        <p><strong>Class:</strong> ${student.class}</p>
        <p><strong>Status:</strong> ${student.status}</p>
        <hr>
        <h4>Summary:</h4>
        <p><strong>Overall SPI:</strong> ${student.avg_score}%</p>
        <p><strong>Attendance Rate:</strong> ${student.attendance_percent}%</p>
        <p><strong>Biometric Enrollment:</strong> ${student.biometric_status}</p>
        <p><em>(In a full system, detailed mark, attendance, and behavior history would load here.)</em></p>
    `;
    
    document.getElementById('studentDetailModal').style.display = 'block';
}


async function deleteStudent(student_id) {
    const confirmDelete = confirm(`Are you sure you want to permanently delete Student ID ${student_id} and all related data? This action is irreversible.`);
    if (!confirmDelete) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/students/${student_id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.status === 403) {
            alert('Deletion failed: Only HOD has permission to delete student records.');
            return;
        }

        const result = await response.json();

        if (response.ok) {
            alert(result.message);
            fetchStudentData(); // Refresh the table
        } else {
            alert(`Error deleting student: ${result.message}`);
        }
    } catch (error) {
        console.error('Delete Student Error:', error);
        alert('A network or system error occurred during deletion.');
    }
}


// --- NEW: STUDENT REGISTRATION LOGIC (HOD/MENTOR) ---

function submitRegistrationForm() {
    const form = document.getElementById('studentRegistrationForm');
    const messageDisplay = document.getElementById('registrationFormMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageDisplay.textContent = 'Registering student and creating account...';
        messageDisplay.className = 'form-message';
        const token = localStorage.getItem('token');
        if (!token) return;

        const formData = {
            first_name: document.getElementById('reg_first_name').value,
            last_name: document.getElementById('reg_last_name').value,
            class_id: parseInt(document.getElementById('reg_class_id').value),
            date_of_birth: document.getElementById('reg_dob').value, 
            contact_phone: document.getElementById('reg_phone').value
        };

        try {
            const response = await fetch(`${API_BASE_URL}/students`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();

            if (response.ok) {
                // *** UPDATED Success Message to show login info ***
                const loginInfo = result.login_info || 'Login info not provided.';
                
                messageDisplay.innerHTML = `
                    <strong>Success!</strong> ${result.name} (ID: ${result.student_id}) registered.<br>
                    <strong>Login:</strong> ${loginInfo}
                `;
                messageDisplay.classList.add('success');
                form.reset();
                setTimeout(fetchStudentData, 3000); // Refresh the list

            } else {
                messageDisplay.textContent = `Error: ${result.message}`;
                messageDisplay.classList.add('error');
            }

        } catch (error) {
            console.error('Registration Submission Error:', error);
            messageDisplay.textContent = 'Network or system error occurred during registration.';
            messageDisplay.classList.add('error');
        }
    });
}


// --- MARK ENTRY LOGIC (HOD/MENTOR) ---

function submitMarkForm() {
    const form = document.getElementById('markEntryForm');
    const messageDisplay = document.getElementById('markFormMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageDisplay.textContent = 'Submitting mark...';
        messageDisplay.className = 'form-message';
        const token = localStorage.getItem('token');
        if (!token) return;

        const formData = {
            student_id: parseInt(document.getElementById('mark_student_id').value),
            class_id: parseInt(document.getElementById('mark_class_id').value),
            exam_type: document.getElementById('exam_type').value,
            marks_obtained: parseInt(document.getElementById('marks_obtained').value),
            total_marks: parseInt(document.getElementById('total_marks').value),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/marks`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            
            const result = await response.json();

            if (response.ok) {
                messageDisplay.textContent = `Success! Mark added.`;
                messageDisplay.classList.add('success');
                form.reset();
                setTimeout(fetchStudentData, 2000); 

            } else {
                messageDisplay.textContent = `Error: ${result.message}`;
                messageDisplay.classList.add('error');
            }

        } catch (error) {
            console.error('Mark Submission Error:', error);
            messageDisplay.textContent = 'Network or system error occurred during submission.';
            messageDisplay.classList.add('error');
        }
    });
}


// --- BIOMETRICS ENROLLMENT LOGIC (HOD/MENTOR) ---

function submitBiometricsForm() {
    const form = document.getElementById('biometricsForm');
    const messageDisplay = document.getElementById('biometricsFormMessage');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageDisplay.textContent = 'Enrolling biometric data...';
        messageDisplay.className = 'form-message';
        const token = localStorage.getItem('token');
        if (!token) return;

        const student_id = parseInt(document.getElementById('bio_student_id').value);

        try {
            const response = await fetch(`${API_BASE_URL}/biometrics/enroll/${student_id}`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const result = await response.json();

            if (response.ok) {
                messageDisplay.textContent = `Success! ${result.message}`;
                messageDisplay.classList.add('success');
                form.reset();
                setTimeout(fetchStudentData, 2000); 
            } else {
                messageDisplay.textContent = `Error: ${result.message}`;
                messageDisplay.classList.add('error');
            }

        } catch (error) {
            console.error('Biometrics Submission Error:', error);
            messageDisplay.textContent = 'Network or system error occurred during enrollment.';
            messageDisplay.classList.add('error');
        }
    });
}


// --- STUDENT PROFILE LOGIC (VIEW ONLY) ---

async function fetchMyProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;

    const detailsDiv = document.getElementById('studentDetails');
    detailsDiv.innerHTML = '<p>Loading your profile...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/student/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            detailsDiv.innerHTML = '<p class="error">Failed to load profile. Please log in again.</p>';
            if(response.status === 401 || response.status === 403) {
                 handleLogout();
            }
            return;
        }

        const student = await response.json();
        
        // Render detailed student data
        detailsDiv.innerHTML = `
            <h3>Hello, ${student.name} (ID: ${student.student_id})</h3>
            <p><strong>Class:</strong> ${student.class_name}</p>
            <p><strong>Status:</strong> ${student.status}</p>
            <hr>
            <h4>Progress Summary:</h4>
            <ul>
                <li><strong>Overall SPI:</strong> <span class="badge">${student.progress_data.spi_score}%</span></li>
                <li><strong>Average Mark:</strong> ${student.progress_data.average_score}%</li>
                <li><strong>Attendance Rate:</strong> ${student.progress_data.attendance_percent}%</li>
                <li><strong>Average Behavior Score:</strong> ${student.progress_data.avg_behavior_score}%</li>
            </ul>
            
            <hr>
            <h4>Detailed History (View Only)</h4>
            <h5>Marks:</h5>
            ${student.marks_history.length ? 
                '<ul>' + student.marks_history.map(m => `<li>${m.exam_type}: ${m.marks_obtained}/${m.total_marks} (${m.grade})</li>`).join('') + '</ul>'
                : '<p>No marks recorded yet.</p>'}

            <h5>Attendance:</h5>
            ${student.attendance_history.length ? 
                '<ul>' + student.attendance_history.map(a => `<li>${a.date}: ${a.status}</li>`).join('') + '</ul>'
                : '<p>No attendance recorded yet.</p>'}

            <h5>Behavior:</h5>
            ${student.behavior_history.length ? 
                '<ul>' + student.behavior_history.map(b => `<li>${b.date} (By: ${b.staff_name}): Score ${b.score}/10 - "${b.comment}"</li>`).join('') + '</ul>'
                : '<p>No behavior records.</p>'}
        `;

    } catch (error) {
        console.error('Fetch Profile Error:', error);
        detailsDiv.innerHTML = '<p class="error">An error occurred while fetching your data.</p>';
    }
}