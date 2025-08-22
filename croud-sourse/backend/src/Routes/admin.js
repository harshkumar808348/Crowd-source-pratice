import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, AdminPage, Post } from '../Models/models.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import Admin from '../Models/Admin.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Admin signup
router.post('/signup', async (req, res) => {
  try {
    const { email, password, pincode } = req.body;
    
    // Validate pincode format
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ error: 'Invalid pincode format. Must be 6 digits.' });
    }
    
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
      return res.status(400).json({ error: 'Invalid login credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid login credentials' });
    }
    
    const token = jwt.sign(
      { 
        userId: admin._id, 
        email: admin.email, 
        role: 'admin',
        pincode: admin.pincode 
      }, 
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ 
      message: 'Admin login successful',
      admin: {
        id: admin._id,
        email: admin.email,
        pincode: admin.pincode,
        role: 'admin'
      }, 
      token 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get posts by admin's pincode
router.get('/posts', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get admin's pincode from token
    const adminPincode = req.user.pincode;
    
    if (!adminPincode) {
      return res.status(400).json({ error: 'Admin pincode not found' });
    }
    
    const posts = await Post.find({ pincode: adminPincode })
      .populate('userId', 'name email')
      .populate('replies.userId', 'name')
      .sort({ createdAt: -1 });
      
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete post (only from admin's pincode area)
router.delete('/posts/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const adminPincode = req.user.pincode;
    
    if (!adminPincode) {
      return res.status(400).json({ error: 'Admin pincode not found' });
    }
    
    const post = await Post.findOne({ _id: req.params.id, pincode: adminPincode });
    if (!post) {
      return res.status(404).json({ error: 'Post not found or unauthorized' });
    }
    
    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete reply from post (only from admin's pincode area)
router.delete('/posts/:postId/replies/:replyId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const adminPincode = req.user.pincode;
    
    if (!adminPincode) {
      return res.status(400).json({ error: 'Admin pincode not found' });
    }
    
    const post = await Post.findOne({ _id: req.params.postId, pincode: adminPincode });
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

// Delete user account (only from admin's pincode area)
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const adminPincode = req.user.pincode;
    
    if (!adminPincode) {
      return res.status(400).json({ error: 'Admin pincode not found' });
    }
    
    const user = await User.findOne({ _id: req.params.id, pincode: adminPincode });
    if (!user) {
      return res.status(404).json({ error: 'User not found or unauthorized' });
    }
    
    // Delete all posts by this user in the admin's pincode area
    await Post.deleteMany({ author: user._id, pincode: adminPincode });
    await user.deleteOne();
    res.json({ message: 'User account deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all admin responses
router.get('/responses', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const adminPincode = req.user.pincode;
        
        if (!adminPincode) {
          return res.status(400).json({ error: 'Admin pincode not found' });
        }
        
        // Only get responses for posts in admin's pincode area
        const responses = await AdminPage.find()
            .populate({
                path: 'postId',
                match: { pincode: adminPincode }
            })
            .populate('userId', 'name email')
            .populate('adminId', 'name email')
            .sort({ createdAt: -1 });
            
        // Filter out responses where post doesn't exist or is from different pincode
        const filteredResponses = responses.filter(response => response.postId);
        
        res.json(filteredResponses);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Create admin response
router.post('/responses', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { reply, userId, postId, status } = req.body;
        const adminPincode = req.user.pincode;
        
        if (!adminPincode) {
          return res.status(400).json({ error: 'Admin pincode not found' });
        }
        
        // Verify the post is in admin's pincode area
        const post = await Post.findOne({ _id: postId, pincode: adminPincode });
        if (!post) {
          return res.status(404).json({ error: 'Post not found or unauthorized' });
        }

        const newResponse = new AdminPage({
            reply,
            userId,
            postId,
            adminId: req.user.userId,
            status: status || 'pending'
        });

        await newResponse.save();
        res.status(201).json({
            message: 'Admin response created successfully',
            response: newResponse
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Update admin response
router.put('/responses/:responseId', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { reply, status } = req.body;
        
        const updatedResponse = await AdminPage.findByIdAndUpdate(
            req.params.responseId,
            { reply, status },
            { new: true, runValidators: true }
        );

        if (!updatedResponse) {
            return res.status(404).json({ message: 'Response not found' });
        }

        res.json({
            message: 'Admin response updated successfully',
            response: updatedResponse
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Delete admin response
router.delete('/responses/:responseId', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const response = await AdminPage.findByIdAndDelete(req.params.responseId);
        
        if (!response) {
            return res.status(404).json({ message: 'Response not found' });
        }

        res.json({ message: 'Admin response deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get dashboard stats (Admin only) - filtered by pincode
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const adminPincode = req.user.pincode;
        
        if (!adminPincode) {
          return res.status(400).json({ error: 'Admin pincode not found' });
        }
        
        const totalUsers = await User.countDocuments({ pincode: adminPincode });
        const totalPosts = await Post.countDocuments({ pincode: adminPincode });
        const totalReplies = await Post.aggregate([
            { $match: { pincode: adminPincode } },
            { $project: { replyCount: { $size: '$replies' } } },
            { $group: { _id: null, total: { $sum: '$replyCount' } } }
        ]);

        res.json({
            totalUsers,
            totalPosts,
            totalReplies: totalReplies[0]?.total || 0,
            adminPincode
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get admin profile
router.get('/profile', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.userId).select('-password');
    if (!admin) {
      return res.status(404).json({ error: 'Admin not found' });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
