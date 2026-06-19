from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_bcrypt import Bcrypt 
import jwt 
from datetime import datetime, date, timedelta, timezone
import os
from functools import wraps 
import math 

# --- 1. App Configuration ---
app = Flask(__name__)
CORS(app) 

# Database Configuration (SQLite)
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'greatman_school.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'YOUR_VERY_SECRET_KEY_HERE' 

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

print("Greatman International School Management Backend Initializing...")

# --- 2. SQLAlchemy Models Definition (UPDATED) ---

# Role: 'student', 'staff' (for HOD/Mentor/Poen)
class User(db.Model):
    __tablename__ = 'users'
    user_id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(128), nullable=False)
    role = db.Column(db.String(20), nullable=False)  
    related_id = db.Column(db.Integer, nullable=True) # student_id or staff_id

    def set_password(self, password):
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        return bcrypt.check_password_hash(self.password_hash, password)

    def generate_auth_token(self):
        """Generates a JWT token for authentication."""
        try:
            expiration_time = datetime.now(timezone.utc) + timedelta(hours=24) 
            payload = {
                'exp': expiration_time,
                'iat': datetime.now(timezone.utc),
                'sub': self.user_id,
                'role': self.role,
                'related_id': self.related_id
            }
            return jwt.encode(payload, app.config['SECRET_KEY'], algorithm='HS256')
        except Exception as e:
            return str(e)

    @staticmethod
    def decode_auth_token(token):
        """Decodes the auth token to get payload."""
        try:
            payload = jwt.decode(token, app.config['SECRET_KEY'], algorithms=['HS256'])
            return payload
        except jwt.ExpiredSignatureError:
            return 'Signature expired. Please log in again.'
        except jwt.InvalidTokenError:
            return 'Invalid token. Please log in again.'

# Department Model
class Department(db.Model):
    __tablename__ = 'departments'
    dept_id = db.Column(db.Integer, primary_key=True)
    dept_name = db.Column(db.String(100), unique=True, nullable=False)
    hod_id = db.Column(db.Integer, db.ForeignKey('staff.staff_id'), nullable=True) # Head of Department

    staff = db.relationship('Staff', backref='department_info', foreign_keys='Staff.dept_id', lazy=True)
    classes = db.relationship('Class', backref='department', lazy=True)


# Staff Model 
class Staff(db.Model):
    __tablename__ = 'staff'
    staff_id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    role_title = db.Column(db.String(50), nullable=False)  # HOD, Mentor, Poen
    dept_id = db.Column(db.Integer, db.ForeignKey('departments.dept_id'), nullable=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    subject_specialty = db.Column(db.String(100), nullable=False)
    hire_date = db.Column(db.Date, default=datetime.utcnow)
    
    homeroom_classes = db.relationship('Class', backref='homeroom_staff', lazy=True)
    reported_behaviors = db.relationship('Behavior', backref='teacher_info', lazy=True)
    
class Class(db.Model):
    __tablename__ = 'classes'
    class_id = db.Column(db.Integer, primary_key=True)
    class_name = db.Column(db.String(50), nullable=False)
    subject_name = db.Column(db.String(100), nullable=False)
    
    homeroom_staff_id = db.Column(db.Integer, db.ForeignKey('staff.staff_id'), nullable=True)
    
    dept_id = db.Column(db.Integer, db.ForeignKey('departments.dept_id'), nullable=False) 
    
    students = db.relationship('Student', backref='class_info', lazy=True)
    marks = db.relationship('Mark', backref='mark_class', lazy=True)
    
class Student(db.Model):
    __tablename__ = 'students'
    student_id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    enrollment_date = db.Column(db.Date, default=datetime.utcnow)
    date_of_birth = db.Column(db.Date)
    contact_phone = db.Column(db.String(15))
    status = db.Column(db.String(10), default='Active')

    class_id = db.Column(db.Integer, db.ForeignKey('classes.class_id'), nullable=False)
    marks = db.relationship('Mark', backref='student_info', lazy=True, cascade="all, delete-orphan")
    attendance = db.relationship('AttendanceRecord', backref='student_info', lazy=True, cascade="all, delete-orphan")
    behaviors = db.relationship('Behavior', backref='student_info', lazy=True, cascade="all, delete-orphan")
    biometrics = db.relationship('StudentBiometrics', backref='student_info', uselist=False, cascade="all, delete-orphan") 
    
    
class Mark(db.Model):
    __tablename__ = 'marks'
    mark_id = db.Column(db.Integer, primary_key=True)
    
    student_id = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    class_id = db.Column(db.Integer, db.ForeignKey('classes.class_id'), nullable=False)
    
    exam_type = db.Column(db.String(50), nullable=False)
    marks_obtained = db.Column(db.Integer, nullable=False)
    total_marks = db.Column(db.Integer, nullable=False)
    date_recorded = db.Column(db.Date, default=datetime.utcnow)
    grade = db.Column(db.String(5))


class AttendanceRecord(db.Model):
    __tablename__ = 'attendance'
    attendance_id = db.Column(db.Integer, primary_key=True)

    student_id = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    class_id = db.Column(db.Integer, db.ForeignKey('classes.class_id'), nullable=False)
    
    recorded_by_staff_id = db.Column(db.Integer, db.ForeignKey('staff.staff_id'), nullable=False) 

    attendance_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.String(10), nullable=False)  # P, A, L


class Behavior(db.Model):
    __tablename__ = 'behaviors'
    behavior_id = db.Column(db.Integer, primary_key=True)
    
    student_id = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    
    staff_id = db.Column(db.Integer, db.ForeignKey('staff.staff_id'), nullable=False) 
    
    score = db.Column(db.Integer, nullable=False) # 1 to 10
    comment = db.Column(db.String(500))
    date_recorded = db.Column(db.Date, default=datetime.utcnow)
    
    
# Biometrics Model for Face Capture Foundation
class StudentBiometrics(db.Model):
    __tablename__ = 'student_biometrics'
    biometric_id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.student_id'), unique=True, nullable=False)
    face_template_path = db.Column(db.String(255), nullable=False) 
    date_enrolled = db.Column(db.DateTime, default=datetime.utcnow)


# --- 3. Progress Index Calculation (SPI) ---

def calculate_spi(student_id):
    """Calculates Student Progress Index (SPI) and other metrics."""
    marks = Mark.query.filter_by(student_id=student_id).all()
    attendance = AttendanceRecord.query.filter_by(student_id=student_id).all()
    behaviors = Behavior.query.filter_by(student_id=student_id).all()

    # 1. Marks Calculation
    total_obtained = sum(m.marks_obtained for m in marks)
    total_possible = sum(m.total_marks for m in marks)
    avg_marks_percent = (total_obtained / total_possible * 100) if total_possible else 0
    
    # 2. Attendance Calculation
    total_days = len(attendance)
    present_days = len([a for a in attendance if a.status == 'P'])
    attendance_percent = (present_days / total_days * 100) if total_days else 0

    # 3. Behavior Calculation (Normalized to 100)
    total_behavior_score = sum(b.score for b in behaviors)
    max_possible_behavior_score = len(behaviors) * 10
    normalized_behavior_percent = (total_behavior_score / max_possible_behavior_score * 100) if max_possible_behavior_score else 100
    
    # Simple SPI formula (adjust weights as needed)
    spi_score = (avg_marks_percent * 0.5) + (attendance_percent * 0.3) + (normalized_behavior_percent * 0.2)
    
    return {
        'spi_score': round(spi_score, 2),
        'avg_marks_percent': round(avg_marks_percent, 2),
        'attendance_percent': round(attendance_percent, 2),
        'normalized_behavior_percent': round(normalized_behavior_percent, 2)
    }


# --- 4. Helper Function to Serialize Data (UPDATED for Staff) ---

def serialize_student(student):
    """Converts a Student object and related data into a serializable dictionary."""
    spi_data = calculate_spi(student.student_id)
    marks_records = Mark.query.filter_by(student_id=student.student_id).all()
    attendance_records = AttendanceRecord.query.filter_by(student_id=student.student_id).all()
    behavior_records = Behavior.query.filter_by(student_id=student.student_id).all()
    class_info = Class.query.get(student.class_id)
    
    return {
        'student_id': student.student_id,
        'name': f"{student.first_name} {student.last_name}",
        'class_name': class_info.class_name if class_info else 'N/A',
        'status': student.status,
        
        'progress_data': {
            'spi_score': spi_data['spi_score'], 
            'attendance_percent': spi_data['attendance_percent'],
            'average_score': spi_data['avg_marks_percent'],
            'avg_behavior_score': spi_data['normalized_behavior_percent']
        },

        'marks_history': [{
            'exam_type': m.exam_type, 'marks_obtained': m.marks_obtained,
            'total_marks': m.total_marks, 'grade': m.grade
        } for m in marks_records],
        
        'attendance_history': [{
            'date': a.attendance_date.isoformat() if a.attendance_date else None,
            'status': a.status
        } for a in attendance_records],

        'behavior_history': [{
            'score': b.score, 'comment': b.comment,
            'staff_name': Staff.query.get(b.staff_id).first_name, 
            'date': b.date_recorded.isoformat()
        } for b in behavior_records],
        
        'biometric_status': 'Enrolled' if StudentBiometrics.query.filter_by(student_id=student.student_id).first() else 'Not Enrolled'
    }


# --- 5. JWT Authentication Decorator ---

def token_required(allowed_roles=None):
    """Decorator to check for a valid JWT token and specified roles."""
    if allowed_roles is None:
        allowed_roles = ['staff', 'student'] 
        
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            token = None
            if 'Authorization' in request.headers:
                token = request.headers['Authorization'].split(" ")[1]

            if not token:
                return jsonify({'message': 'Token is missing!'}), 401
            
            try:
                data = User.decode_auth_token(token)
                if isinstance(data, str):
                    return jsonify({'message': f'Token error: {data}'}), 401
                
                current_user = User.query.filter_by(user_id=data['sub']).first()
                if not current_user:
                    return jsonify({'message': 'User not found!'}), 401
                
                # Role Check
                if data['role'] not in allowed_roles:
                    return jsonify({'message': 'Access denied: Insufficient privileges.'}), 403
                        
            except Exception as e:
                return jsonify({'message': f'Token is invalid: {str(e)}'}), 401

            return f(data, *args, **kwargs)

        return decorated
    return decorator


# --- 6. API Routes Definition (Role-Based Access Control) ---

@app.route('/api/login', methods=['POST'])
def login():
    """Authenticates a user and returns a JWT token."""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')

    user = User.query.filter_by(username=username).first()

    if not user or not user.check_password(password):
        return jsonify({"message": "Invalid username or password"}), 401
    
    token = user.generate_auth_token()
    
    # Fetch additional role info for Staff users
    role_title = None
    if user.role == 'staff':
        staff = Staff.query.get(user.related_id)
        if staff:
            role_title = staff.role_title # HOD, Mentor, Poen

    return jsonify({
        "message": "Login successful",
        "token": token,
        "role": user.role,
        "role_title": role_title,  
        "related_id": user.related_id 
    }), 200


# Student's Private Profile (VIEW ONLY)
@app.route('/api/student/me', methods=['GET'])
@token_required(allowed_roles=['student'])
def get_my_profile(current_user_payload):
    """Fetches the profile of the currently logged-in user (Student only)."""
    student_id = current_user_payload.get('related_id')
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"message": "Student record not found."}), 404
        
    return jsonify(serialize_student(student))


# Admin/HOD/Mentor View APIs (VIEW ALL)
@app.route('/api/students', methods=['GET'])
@token_required(allowed_roles=['staff'])
def get_all_students_summary(current_user_payload):
    """Fetches summary data for all students (HOD/Mentor view)."""
    students = Student.query.all()
    summary = []
    for s in students:
        profile = serialize_student(s) 
        summary.append({
            'student_id': s.student_id,
            'name': profile['name'],
            'class': profile['class_name'],
            'status': profile['status'],
            'avg_score': profile['progress_data']['spi_score'],
            'attendance_percent': profile['progress_data']['attendance_percent'],
            'biometric_status': profile['biometric_status'] 
        })
    return jsonify(summary)


# NEW/UPDATED: Student Registration (CREATE)
@app.route('/api/students', methods=['POST'])
@token_required(allowed_roles=['staff'])
def add_new_student(current_user_payload):
    """Inserts a new student record and creates a default login user (HOD/Mentor permission)."""
    
    staff = Staff.query.get(current_user_payload.get('related_id'))
    if staff.role_title not in ['HOD', 'Mentor']:
        return jsonify({"message": "Access denied. Only HOD/Mentor can add new students."}), 403

    data = request.get_json()
    
    required_fields = ['first_name', 'last_name', 'class_id', 'date_of_birth', 'contact_phone']
    if not all(k in data for k in required_fields):
        return jsonify({"message": "Missing required fields for student registration."}), 400

    # --- 1. Student Registration ---
    try:
        # Convert date string to date object (Expecting YYYY-MM-DD format)
        dob = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()

        # Create new Student record
        new_student = Student(
            first_name=data['first_name'],
            last_name=data['last_name'],
            class_id=data['class_id'],
            date_of_birth=dob,
            contact_phone=data['contact_phone']
        )
        
        db.session.add(new_student)
        db.session.flush() # Forces the database to generate new_student.student_id immediately
        
        student_name = f"{new_student.first_name} {new_student.last_name}"

        # --- 2. Create Default User Account ---
        # Create a simple default username (e.g., firstname.l, if Rahul Sharma -> rahul.s)
        default_username = f"{new_student.first_name.lower()}.{new_student.last_name.lower()[0]}"
        default_password = 'student123' # **Set a default password**
        
        # Check if username already exists (basic check)
        if User.query.filter_by(username=default_username).first():
            # If username exists, append the student ID for uniqueness (e.g., rahul.s12)
            default_username = f"{default_username}{new_student.student_id}"

        new_user = User(
            username=default_username,
            role='student',
            related_id=new_student.student_id
        )
        new_user.set_password(default_password) # Hash the password
        
        db.session.add(new_user)
        db.session.commit()
        
        # Success response
        return jsonify({
            "message": "Student registered and account created successfully.", 
            "student_id": new_student.student_id,
            "name": student_name,
            "login_info": f"Username: {default_username}, Default Password: {default_password}"
        }), 201
    
    except ValueError:
        db.session.rollback()
        return jsonify({"message": "Invalid date format for DOB. Use YYYY-MM-DD."}), 400
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"An unexpected error occurred during student registration: {str(e)}"}), 500


# HOD/Mentor Mark Entry (INSERT/UPDATE)
@app.route('/api/marks', methods=['POST'])
@token_required(allowed_roles=['staff'])
def add_new_mark(current_user_payload):
    """Inserts a new mark record (Mentor/HOD can do this)."""
    # Check if the staff member is HOD/Mentor (Poen cannot add marks)
    staff = Staff.query.get(current_user_payload.get('related_id'))
    if staff.role_title not in ['HOD', 'Mentor']:
        return jsonify({"message": "Access denied. Only HOD/Mentor can add marks."}), 403
        
    data = request.get_json()
    required_fields = ['student_id', 'class_id', 'marks_obtained', 'total_marks', 'exam_type']
    if not all(k in data for k in required_fields):
        return jsonify({"message": "Missing required fields for Mark entry."}), 400
    
    try:
        new_mark = Mark(
            student_id=data['student_id'],  
            class_id=data['class_id'],
            marks_obtained=data['marks_obtained'],
            total_marks=data['total_marks'],
            exam_type=data['exam_type'],
            grade=data.get('grade')
        )
        
        db.session.add(new_mark)
        db.session.commit()
        return jsonify({"message": "Mark added successfully.", "mark_id": new_mark.mark_id}), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"An unexpected error occurred during Mark insertion: {str(e)}"}), 500


# HOD-specific API: Student Deletion (DELETE)
@app.route('/api/students/<int:student_id>', methods=['DELETE'])
@token_required(allowed_roles=['staff'])
def delete_student(current_user_payload, student_id):
    """Deletes a student record (HOD ONLY permission check)."""
    
    staff = Staff.query.get(current_user_payload.get('related_id'))
    # Enforce HOD role check
    if staff.role_title != 'HOD':
        return jsonify({"message": "Access denied. Only HOD can delete student records."}), 403
    
    student = Student.query.get_or_404(student_id)
    
    try:
        # Also attempt to delete the linked User account
        user_to_delete = User.query.filter_by(role='student', related_id=student_id).first()
        if user_to_delete:
            db.session.delete(user_to_delete)
            
        db.session.delete(student)
        db.session.commit()
        return jsonify({"message": f"Student ID {student_id} and all related records deleted successfully."}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Deletion failed: {str(e)}"}), 500


# API to enroll biometric data (Simulated)
@app.route('/api/biometrics/enroll/<int:student_id>', methods=['POST'])
@token_required(allowed_roles=['staff'])
def enroll_biometrics(current_user_payload, student_id):
    """Simulates enrolling biometric data (HOD/Mentor can do this)."""
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"message": "Student not found."}), 404
        
    staff = Staff.query.get(current_user_payload.get('related_id'))
    if staff.role_title not in ['HOD', 'Mentor']:
        return jsonify({"message": "Access denied. Only HOD/Mentor can enroll biometrics."}), 403

    if StudentBiometrics.query.filter_by(student_id=student_id).first():
         return jsonify({"message": f"Biometric data already enrolled for Student {student_id}."}), 200

    try:
        new_biometric = StudentBiometrics(
            student_id=student_id,
            face_template_path=f"/path/to/template/{student_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}.dat" 
        )
        db.session.add(new_biometric)
        db.session.commit()
        return jsonify({"message": f"Biometric data successfully enrolled for Student {student_id}."}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Enrollment failed: {str(e)}"}), 500

# --- 7. Database Initialization (Seeding) ---

def initialize_database():
    """Creates the database and seeds initial data (if empty)."""
    with app.app_context():
        db_path = os.path.join(basedir, 'greatman_school.db')
        if os.path.exists(db_path):
            os.remove(db_path)
            print("Old database file removed for clean schema update.")
            
        db.create_all()
        print("Database 'greatman_school.db' created successfully.")
        
        if Department.query.count() == 0:
            
            # 1. Departments
            d1 = Department(dept_name='Computer Science') # ID 1
            d2 = Department(dept_name='Physics') # ID 2
            db.session.add_all([d1, d2])
            db.session.commit()

            # 2. Staff (HOD, Mentor, Poen) 
            hod_cs = Staff(staff_id=1, first_name='Dr. Anjali', last_name='Verma', role_title='HOD', dept_id=d1.dept_id, email='anjali.h@greatman.edu', subject_specialty='Mathematics')
            mentor_cs = Staff(staff_id=2, first_name='Mr. Rajesh', last_name='Kumar', role_title='Mentor', dept_id=d1.dept_id, email='rajesh.m@greatman.edu', subject_specialty='Science')
            poen_admin = Staff(staff_id=3, first_name='Shyam', last_name='Lal', role_title='Poen', dept_id=d2.dept_id, email='shyam.p@greatman.edu', subject_specialty='Admin')
            
            db.session.add_all([hod_cs, mentor_cs, poen_admin])
            db.session.commit()
            
            # Update Department HOD ID
            d1.hod_id = hod_cs.staff_id
            db.session.commit()
            
            # 3. Classes
            c1 = Class(class_id=1, class_name='Grade 10', subject_name='Math', homeroom_staff_id=hod_cs.staff_id, dept_id=d1.dept_id)
            c2 = Class(class_id=2, class_name='Grade 9', subject_name='Science', homeroom_staff_id=mentor_cs.staff_id, dept_id=d2.dept_id)
            db.session.add_all([c1, c2])
            db.session.commit()

            # 4. Students
            s1 = Student(student_id=1, first_name='Rahul', last_name='Sharma', class_id=c1.class_id, date_of_birth=date(2008, 5, 1)) 
            s2 = Student(student_id=2, first_name='Priya', last_name='Singh', class_id=c1.class_id, date_of_birth=date(2008, 10, 20))
            s3 = Student(student_id=3, first_name='Vivek', last_name='Yadav', class_id=c2.class_id, date_of_birth=date(2009, 1, 5)) 
            s4 = Student(student_id=4, first_name='Ananya', last_name='Jain', class_id=c2.class_id, date_of_birth=date(2009, 3, 15)) 
            s5 = Student(student_id=5, first_name='Manoj', last_name='Patel', class_id=c1.class_id, date_of_birth=date(2008, 7, 25))
            db.session.add_all([s1, s2, s3, s4, s5])
            db.session.commit()
            
            # 5. Biometrics (Enroll one student)
            bmt1 = StudentBiometrics(student_id=s2.student_id, face_template_path=f"/path/to/template/{s2.student_id}_initial.dat")
            db.session.add(bmt1)
            db.session.commit()

            # 6. Marks 
            m1 = Mark(student_id=s1.student_id, class_id=c1.class_id, exam_type='Test 1', marks_obtained=90, total_marks=100, grade='A+')
            db.session.add(m1)
            
            # 7. Attendance
            today = date.today()
            a1 = AttendanceRecord(student_id=s1.student_id, class_id=c1.class_id, attendance_date=today, status='P', recorded_by_staff_id=hod_cs.staff_id)
            db.session.add(a1)
            
            # 8. Behavior 
            b1 = Behavior(student_id=s1.student_id, staff_id=hod_cs.staff_id, score=10, comment='Excellent leadership.', date_recorded=today)
            db.session.add(b1)

            # 9. Seed User Login Data (NEW ROLES)
            user_h = User(username='anjali.h', role='staff', related_id=hod_cs.staff_id)
            user_h.set_password('hod123') # HOD Login

            user_m = User(username='rajesh.m', role='staff', related_id=mentor_cs.staff_id)
            user_m.set_password('mentor123') # Mentor Login

            user_s1 = User(username='rahul.s', role='student', related_id=s1.student_id)
            user_s1.set_password('pass123') # Student Login

            db.session.add_all([user_h, user_m, user_s1])
            db.session.commit()
            
            print("Initial demo data seeded successfully with HOD/Mentor/Biometrics.")


# --- 8. Main Execution ---
if __name__ == '__main__':
    initialize_database() 
    print("Starting API server on http://127.0.0.1:5000...")
    app.run(debug=True, port=5000)