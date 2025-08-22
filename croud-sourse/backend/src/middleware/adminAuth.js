import jwt from 'jsonwebtoken';
import Admin from '../Models/Admin.js';

// Get JWT_SECRET from environment variables with fallback
const getJwtSecret = () => {
    return process.env.JWT_SECRET || 'your-secret-key';
};

const adminAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      throw new Error('Authentication required');
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const admin = await Admin.findOne({ _id: decoded._id });

    if (!admin) {
      throw new Error('Admin not found');
    }

    req.token = token;
    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Please authenticate as admin' });
  }
};

export default adminAuth;