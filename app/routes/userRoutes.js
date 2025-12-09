import { Router } from 'express';
import UserController from '../controllers/UserController.js';
import auth from '../middlewares/auth.js';
import requireRole from '../middlewares/requireRole.js';

const router = Router();

// Super Admin + Admin can manage users
router.get('/', auth, requireRole('Super Admin', 'Admin'), UserController.list);
router.patch('/:id/role', auth, requireRole('Super Admin'), UserController.changeRole);
router.patch('/:id/status', auth, requireRole('Super Admin', 'Admin'), UserController.changeStatus);

export default router;
