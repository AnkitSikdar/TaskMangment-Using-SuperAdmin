import User from '../models/User.js';
import Role from '../models/Role.js';

class UserController {
  // GET /users
  static async list(req, res, next) {
    try {
      const users = await User.find().populate('role').sort({ createdAt: -1 });
      return res.json({ users });
    } catch (err) { next(err); }
  }

  // PATCH /users/:id/role
  static async changeRole(req, res, next) {
    try {
      const { id } = req.params;
      const { roleName } = req.body;
      const role = await Role.findOne({ name: roleName });
      if (!role) return res.status(400).json({ message: 'Role not found' });

      const user = await User.findByIdAndUpdate(id, { role: role._id }, { new: true }).populate('role');
      if (!user) return res.status(404).json({ message: 'User not found' });

      return res.json({ message: 'Role updated', user });
    } catch (err) { next(err); }
  }

  // PATCH /users/:id/status
  static async changeStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      const user = await User.findByIdAndUpdate(id, { isActive }, { new: true }).populate('role');
      if (!user) return res.status(404).json({ message: 'User not found' });

      return res.json({ message: 'Status updated', user });
    } catch (err) { next(err); }
  }
}

export default UserController;
