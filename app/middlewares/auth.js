import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export default async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    // Also allow via cookie for EJS flow
    const cookieToken = req.cookies?.accessToken;

    const useToken = token || cookieToken;
    if (!useToken) return res.status(401).json({ message: 'No token' });

    const decoded = jwt.verify(useToken, process.env.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decoded.sub).populate('role');
    if (!user || !user.isActive) return res.status(401).json({ message: 'Unauthorized' });

    req.user = { id: user._id.toString(), role: user.role?.name, roleId: user.role?._id };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid/expired token' });
  }
}
