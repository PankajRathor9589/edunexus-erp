import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import { getAllUsers, getUserById, updateUser, deleteUser } from '../controllers/userController.js';

const router = express.Router();

router.use(authenticate);
router.get('/', authorize('SuperAdmin', 'SchoolOwner', 'HRManager'), getAllUsers);
router.get('/:id', authorize('SuperAdmin', 'SchoolOwner', 'HRManager'), getUserById);
router.patch('/:id', authorize('SuperAdmin', 'SchoolOwner', 'HRManager'), updateUser);
router.delete('/:id', authorize('SuperAdmin'), deleteUser);

export default router;
