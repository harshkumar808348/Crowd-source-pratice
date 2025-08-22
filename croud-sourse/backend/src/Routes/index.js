import express from 'express';
import authRoutes from './auth.js';
import userRoutes from './user.js';
import postRoutes from './posts.js';
import adminRoutes from './admin.js';
import utilityRoutes from './utility.js';

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/posts', postRoutes);
// Admin routes are mounted at /api/admin
router.use('/admin', adminRoutes);
router.use('/', utilityRoutes);

export default router;
