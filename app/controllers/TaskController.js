import Task from '../models/Task.js';
import User from '../models/User.js';

function is(role) { return (r) => r === role; }

class TaskController {
  // POST /tasks
  static async create(req, res, next) {
    try {
      const { title, description, priority, status, assignedTo, dueDate } = req.body;
      const actorRole = req.user.role;

      // Admin can create tasks but must assign through managers (interpretation: Admin sets assignedTo to a manager; the manager will reassign to employees)
      // To keep simple: Admin creates tasks but cannot assign directly to employees.
      if (is('Admin')(actorRole)) {
        const assignee = await User.findById(assignedTo).populate('role');
        if (!assignee || assignee.role.name !== 'Manager') {
          return res.status(403).json({ message: 'Admin can assign only to Managers' });
        }
      }

      // Manager can assign to employees only and must be the assignedBy
      if (is('Manager')(actorRole)) {
        const assignee = await User.findById(assignedTo).populate('role');
        if (!assignee || assignee.role.name !== 'Employee') {
          return res.status(403).json({ message: 'Manager can assign only to Employees' });
        }
      }

      // Super Admin has full access
      const created = await Task.create({
        title,
        description,
        priority,
        status: status || 'Pending',
        assignedBy: req.user.id,
        assignedTo,
        dueDate
      });

      const task = await Task.findById(created._id)
        .populate('assignedBy', 'name email')
        .populate('assignedTo', 'name email');

      return res.status(201).json({ message: 'Task created', task });
    } catch (err) { next(err); }
  }

  // GET /tasks
  static async list(req, res, next) {
    try {
      const role = req.user.role;
      const userId = req.user.id;
      let filter = {};

      if (role === 'Super Admin' || role === 'Admin') {
        // all tasks
      } else if (role === 'Manager') {
        filter = { assignedBy: userId };
      } else if (role === 'Employee') {
        filter = { assignedTo: userId };
      }

      const tasks = await Task.find(filter)
        .sort({ createdAt: -1 })
        .populate('assignedBy', 'name email')
        .populate('assignedTo', 'name email');

      return res.json({ tasks });
    } catch (err) { next(err); }
  }

  // GET /tasks/:id
  static async getOne(req, res, next) {
    try {
      const task = await Task.findById(req.params.id)
        .populate('assignedBy', 'name email')
        .populate('assignedTo', 'name email');
      if (!task) return res.status(404).json({ message: 'Task not found' });

      const role = req.user.role;
      const uid = req.user.id;

      if (role === 'Manager' && task.assignedBy.toString() !== uid) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      if (role === 'Employee' && task.assignedTo.toString() !== uid) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      return res.json({ task });
    } catch (err) { next(err); }
  }

  // PATCH /tasks/:id
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const role = req.user.role;
      const uid = req.user.id;

      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ message: 'Task not found' });

      if (role === 'Manager') {
        if (task.assignedBy.toString() !== uid) return res.status(403).json({ message: 'Forbidden' });
        // Manager can update any fields of tasks they created
      } else if (role === 'Employee') {
        if (task.assignedTo.toString() !== uid) return res.status(403).json({ message: 'Forbidden' });
        // Employee can update only status
        const allowed = ['status'];
        Object.keys(updates).forEach(k => { if (!allowed.includes(k)) delete updates[k]; });
      } else if (role === 'Admin' || role === 'Super Admin') {
        // full access
      }

      const updated = await Task.findByIdAndUpdate(id, updates, { new: true })
        .populate('assignedBy', 'name email')
        .populate('assignedTo', 'name email');

      return res.json({ message: 'Task updated', task: updated });
    } catch (err) { next(err); }
  }

  // DELETE /tasks/:id
  static async remove(req, res, next) {
    try {
      const { id } = req.params;
      const role = req.user.role;
      const uid = req.user.id;

      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ message: 'Task not found' });

      if (role === 'Manager' && task.assignedBy.toString() !== uid) {
        return res.status(403).json({ message: 'Managers can delete only their own tasks' });
      }
      // Admin & Super Admin: allowed

      await Task.findByIdAndDelete(id);
      return res.json({ message: 'Task deleted' });
    } catch (err) { next(err); }
  }
}

export default TaskController;
