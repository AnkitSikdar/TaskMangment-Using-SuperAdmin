import Role from '../models/Role.js';
import User from '../models/User.js';
import Task from '../models/Task.js';

class ViewController {
  // ---------- PUBLIC ----------
  static async home(req, res) {
    return res.redirect('/login');
  }

  static async loginPage(req, res) {
    res.render('login', { error: null });
  }

  static async loginForm(req, res) {
    // The login form usually calls /auth/login (API) via fetch from EJS.
    // If someone submits directly, just push them to dashboard.
    res.redirect('/dashboard');
  }

  // ---------- DASHBOARD ----------
  static async dashboard(req, res) {
    const role = req.user?.role;
    if (!role) return res.redirect('/login');

    switch (role) {
      case 'Super Admin':
        return res.redirect('/dashboard/superadmin');
      case 'Admin':
        return res.redirect('/dashboard/admin');
      case 'Manager':
        return res.redirect('/dashboard/manager');
      case 'Employee':
        return res.redirect('/dashboard/employee');
      default:
        return res.redirect('/login');
    }
  }

  static async superadminDashboard(req, res) {
    const stats = {
      users: await User.countDocuments(),
      tasks: await Task.countDocuments()
    };
    res.render('dashboard-superadmin', { stats });
  }

  static async adminDashboard(req, res) {
    const stats = {
      users: await User.countDocuments(),
      tasks: await Task.countDocuments()
    };
    res.render('dashboard-admin', { stats });
  }

  static async managerDashboard(req, res) {
    const myTasks = await Task.find({ assignedBy: req.user.id })
      .populate('assignedTo', 'name email');
    res.render('dashboard-manager', { myTasks });
  }

  static async employeeDashboard(req, res) {
    const myTasks = await Task.find({ assignedTo: req.user.id })
      .populate('assignedBy', 'name email');
    res.render('dashboard-employee', { myTasks });
  }

  // ---------- USERS ----------
  static async usersPage(req, res) {
    const users = await User.find()
      .populate('role')
      .sort({ createdAt: -1 });
    const roles = await Role.find().sort({ name: 1 });
    res.render('users', { users, roles });
  }

  static async createUserPage(req, res) {
    const roles = await Role.find().sort({ name: 1 });
    res.render('create-user', { roles });
  }

  // ---------- TASKS ----------
  static async tasksPage(req, res) {
    const { role, id: uid } = req.user;
    let filter = {};

    if (role === 'Manager') {
      filter = { assignedBy: uid };
    } else if (role === 'Employee') {
      filter = { assignedTo: uid };
    }

    const tasks = await Task.find(filter)
      .populate('assignedBy assignedTo', 'name email');
    res.render('tasks', { tasks });
  }

  static async createTaskPage(req, res) {
    const role = req.user.role;
    let listFilter = {};

    if (role === 'Manager') {
      const employeesRole = await Role.findOne({ name: 'Employee' });
      if (employeesRole) listFilter = { role: employeesRole._id, isActive: true };
    } else if (role === 'Admin') {
      const managerRole = await Role.findOne({ name: 'Manager' });
      if (managerRole) listFilter = { role: managerRole._id, isActive: true };
    }
    // Super Admin -> no filter (all active users)
    if (role === 'Super Admin') {
      listFilter = { isActive: true };
    }

    const users = await User.find(listFilter).populate('role');
    res.render('create-task', { users });
  }

  static async taskDetailPage(req, res) {
    const task = await Task.findById(req.params.id)
      .populate('assignedBy assignedTo', 'name email');
    if (!task) return res.status(404).render('404', { message: 'Task not found' });
    res.render('task-detail', { task });
  }
}

export default ViewController;
