import Joi from 'joi';

export const registerSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required(),
  lastName: Joi.string().trim().min(2).max(50).required(),
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(8).required(),
  role: Joi.string().valid(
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
  ).required(),
  school: Joi.string().optional().allow(null, ''),
  branch: Joi.string().optional().allow(null, '')
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().min(8).required()
});
