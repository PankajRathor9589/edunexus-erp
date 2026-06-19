import mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, unique: true, required: true },
  address: { type: String },
  website: { type: String },
  email: { type: String },
  phone: { type: String },
  logo: { type: String },
  branding: {
    primaryColor: { type: String, default: '#0f172a' },
    secondaryColor: { type: String, default: '#0ea5e9' },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' }
  },
  subscription: {
    plan: { type: String, default: 'starter' },
    status: { type: String, default: 'active' },
    expiresAt: Date
  }
}, { timestamps: true });

const School = mongoose.model('School', schoolSchema);
export default School;
