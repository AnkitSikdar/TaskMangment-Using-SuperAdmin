import { Router } from 'express';
import TaskController from '../controllers/TaskController.js';
import auth from '../middlewares/auth.js';
import requireRole from '../middlewares/requireRole.js';

const router = Router();

// Create task: Super Admin/Admin/Manager
router.post('/', auth, requireRole('Super Admin', 'Admin', 'Manager'), TaskController.create);

// Read tasks: role-based filter inside controller
router.get('/', auth, TaskController.list);
router.get('/:id', auth, TaskController.getOne);

// Update task: Manager (their own tasks), Employee (own status), Admin, Super Admin
router.patch('/:id', auth, requireRole('Super Admin', 'Admin', 'Manager', 'Employee'), TaskController.update);

// Delete task: Manager (own), Admin, Super Admin
router.delete('/:id', auth, requireRole('Super Admin', 'Admin', 'Manager'), TaskController.remove);

export default router;
