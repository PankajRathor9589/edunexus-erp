import mongoose from 'mongoose';
import School from '../models/School.js';

export const createSchool = async (req, res) => {
  const school = await School.create(req.body);
  res.status(201).json({ school });
};

export const getSchools = async (req, res) => {
  const schools = await School.find();
  res.json({ schools });
};

export const getSchoolById = async (req, res) => {
  const school = await School.findById(req.params.id);
  if (!school) return res.status(404).json({ message: 'School not found' });
  res.json({ school });
};

export const updateSchool = async (req, res) => {
  const school = await School.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!school) return res.status(404).json({ message: 'School not found' });
  res.json({ school });
};
