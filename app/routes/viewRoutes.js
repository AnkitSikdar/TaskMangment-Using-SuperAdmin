import { Router } from 'express';
import ViewController from '../controllers/ViewController.js';
import auth from '../middlewares/auth.js';

const router = Router();

// ---------- Public ----------
router.get('/', ViewController.home);
router.get('/login', ViewController.loginPage);
router.post('/login', ViewController.loginForm);

// ---------- Dashboards ----------
router.get('/dashboard', auth, ViewController.dashboard);
router.get('/dashboard/superadmin', auth, ViewController.superadminDashboard);
router.get('/dashboard/admin', auth, ViewController.adminDashboard);
router.get('/dashboard/manager', auth, ViewController.managerDashboard);
router.get('/dashboard/employee', auth, ViewController.employeeDashboard);

// ---------- Users (EJS Views only) ----------
router.get('/users', auth, ViewController.usersPage);
router.get('/users/create', auth, ViewController.createUserPage);

// ---------- Tasks (EJS Views only) ----------
router.get('/tasks', auth, ViewController.tasksPage);
router.get('/tasks/create', auth, ViewController.createTaskPage);
router.get('/tasks/:id', auth, ViewController.taskDetailPage); 

export default router;
