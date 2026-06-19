import mongoose from 'mongoose';

const ROLE_ENUM = [
  'SuperAdmin',
  'SchoolOwner',
  'Principal',
  'VicePrincipal',
  'Teacher',
  'ClassTeacher',
  'Student',
  'Parent',
  'Accountant',
  'Receptionist',
  'Librarian',
  'HostelManager',
  'TransportManager',
  'HRManager',
  'ExamController',
  'InventoryManager'
];

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ROLE_ENUM, default: 'Student' },
  phone: { type: String },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  avatar: { type: String },
  status: { type: String, enum: ['active', 'inactive', 'pending'], default: 'active' },
  audit: {
    lastLogin: Date,
    loginHistory: [{ ip: String, userAgent: String, timestamp: Date }]
  }
}, { timestamps: true });

userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model('User', userSchema);
export default User;
