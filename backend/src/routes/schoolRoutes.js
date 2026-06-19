import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import { createSchool, getSchools, getSchoolById, updateSchool } from '../controllers/schoolController.js';

const router = express.Router();

router.use(authenticate);
router.post('/', authorize('SuperAdmin'), createSchool);
router.get('/', authorize('SuperAdmin', 'SchoolOwner'), getSchools);
router.get('/:id', authorize('SuperAdmin', 'SchoolOwner'), getSchoolById);
router.patch('/:id', authorize('SuperAdmin', 'SchoolOwner'), updateSchool);

export default router;
