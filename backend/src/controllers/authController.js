import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (payload, secret, expiresIn) => jwt.sign(payload, secret, { expiresIn });

export const register = async (req, res) => {
  const { firstName, lastName, email, password, role, school, branch } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already registered' });

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ firstName, lastName, email, password: hashedPassword, role, school, branch });

  const accessToken = signToken({ userId: user._id, role: user.role, school: user.school }, process.env.JWT_SECRET, '15m');
  const refreshToken = signToken({ userId: user._id }, process.env.REFRESH_TOKEN_SECRET, '7d');

  res.status(201).json({ user: user.toJSON(), accessToken, refreshToken });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  user.audit.lastLogin = new Date();
  user.audit.loginHistory.push({ ip: req.ip, userAgent: req.headers['user-agent'], timestamp: new Date() });
  await user.save();

  const accessToken = signToken({ userId: user._id, role: user.role, school: user.school }, process.env.JWT_SECRET, '15m');
  const refreshToken = signToken({ userId: user._id }, process.env.REFRESH_TOKEN_SECRET, '7d');

  res.json({ user: user.toJSON(), accessToken, refreshToken });
};

export const refreshToken = async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: 'Refresh token required' });

  const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
  const user = await User.findById(payload.userId);
  if (!user) return res.status(401).json({ message: 'Invalid refresh token' });

  const accessToken = signToken({ userId: user._id, role: user.role, school: user.school }, process.env.JWT_SECRET, '15m');
  res.json({ accessToken });
};
