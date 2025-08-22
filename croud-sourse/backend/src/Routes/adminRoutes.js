import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Admin from '../Models/Admin.js';
import Post from '../Models/Post.js';
import User from '../Models/User.js';
import adminAuth from '../middleware/adminAuth.js';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Admin signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, pincode } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = new Admin({ email, password: hashedPassword, pincode });
    await admin.save();
    res.status(201).json({ message: 'Admin created successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) {
      throw new Error('Invalid login credentials');
    }
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      throw new Error('Invalid login credentials');
    }
    const token = jwt.sign({ _id: admin._id }, JWT_SECRET);
    res.json({ admin, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get posts by pincode
router.get('/posts', adminAuth, async (req, res) => {
  try {
    const posts = await Post.find({ pincode: req.admin.pincode })
      .populate('author')
      .populate('replies.author');
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete post
router.delete('/posts/:id', adminAuth, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.id, pincode: req.admin.pincode });
    if (!post) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }
    await post.remove();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete reply
router.delete('/posts/:postId/replies/:replyId', adminAuth, async (req, res) => {
  try {
    const post = await Post.findOne({ _id: req.params.postId, pincode: req.admin.pincode });
    if (!post) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }
    post.replies = post.replies.filter(reply => reply._id.toString() !== req.params.replyId);
    await post.save();
    res.json({ message: 'Reply deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user account
router.delete('/users/:id', adminAuth, async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, pincode: req.admin.pincode });
    if (!user) {
      return res.status(404).json({ error: 'User not found or unauthorized' });
    }
    await Post.deleteMany({ author: user._id });
    await user.remove();
    res.json({ message: 'User account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;