import { Router } from 'express';
import AuthController from '../controllers/AuthController.js';
import auth from '../middlewares/auth.js';
import requireRole from '../middlewares/requireRole.js';

const router = Router();

// API
router.post('/login', AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

// Super Admin only can register users
router.post('/register', auth, requireRole('Super Admin'), AuthController.register);

export default router;
