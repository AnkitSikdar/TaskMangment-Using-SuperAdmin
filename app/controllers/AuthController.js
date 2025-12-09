import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js';
import RefreshToken from '../models/RefreshToken.js';
import { signAccessToken, signRefreshToken, verifyRefresh } from '../utils/jwt.js';

class AuthController {
  // POST /auth/login
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).populate('role');
      if (!user || !user.isActive) return res.status(400).json({ message: 'Invalid credentials' });

      const match = await user.comparePassword(password);
      if (!match) return res.status(400).json({ message: 'Invalid credentials' });

      const payload = { sub: user._id.toString(), role: user.role?.name };
      const accessToken = signAccessToken(payload);
      const refreshToken = signRefreshToken(payload);

      // Persist refresh token
      await RefreshToken.create({
        user: user._id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });

      // Send in JSON for Postman + also set HttpOnly cookies for EJS flow
      res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
      res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });

      return res.json({
        message: 'Logged in',
        accessToken,
        refreshToken,
        user: { id: user._id, name: user.name, email: user.email, role: user.role?.name }
      });
    } catch (err) { next(err); }
  }

  // POST /auth/register  (Super Admin ONLY)
  static async register(req, res, next) {
    try {
      // role name must exist in roles collection (no enum)
      const { name, email, password, roleName } = req.body;

      const role = await Role.findOne({ name: roleName });
      if (!role) return res.status(400).json({ message: 'Role not found' });

      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already registered' });

      const user = await User.create({ name, email, password, role: role._id });

      return res.status(201).json({ message: 'User created', user: { id: user._id, name, email, role: role.name } });
    } catch (err) { next(err); }
  }

  // POST /auth/refresh
  static async refresh(req, res, next) {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      if (!token) return res.status(401).json({ message: 'No refresh token' });

      const found = await RefreshToken.findOne({ token, revoked: false });
      if (!found) return res.status(401).json({ message: 'Refresh token invalidated' });

      const decoded = verifyRefresh(token);
      const payload = { sub: decoded.sub, role: decoded.role };
      const accessToken = signAccessToken(payload);

      res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 15 * 60 * 1000 });
      return res.json({ message: 'Refreshed', accessToken });
    } catch (err) { next(err); }
  }

  // POST /auth/logout
  static async logout(req, res, next) {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      if (token) {
        await RefreshToken.findOneAndUpdate({ token }, { $set: { revoked: true } });
      }
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      return res.json({ message: 'Logged out' });
    } catch (err) { next(err); }
  }
}

export default AuthController;
