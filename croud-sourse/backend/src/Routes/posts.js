import express from 'express';
import { User, Post } from '../Models/models.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Create a new post
router.post('/', authenticateToken, async (req, res) => {
    try {
        console.log('Post creation request received');
        console.log('User from token:', req.user);
        
        const { image, details } = req.body;
        const user = await User.findById(req.user.userId);

        if (!user) {
            console.log('User not found for ID:', req.user.userId);
            return res.status(404).json({ message: 'User not found' });
        }

        console.log('User found:', user.name, 'Pincode:', user.pincode);

        const newPost = new Post({
            image,
            details,
            pincode: user.pincode, // Include pincode from user profile
            userId: req.user.userId,
            userName: user.name
        });

        await newPost.save();
        console.log('Post created successfully:', newPost._id);
        res.status(201).json({
            message: 'Post created successfully',
            post: newPost
        });
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get all posts (for users - no pincode filtering)
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get posts by pincode (for admin filtering)
router.get('/pincode/:pincode', async (req, res) => {
    try {
        const { pincode } = req.params;
        const posts = await Post.find({ pincode })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get posts by user (MUST come before /:postId)
router.get('/user/:userId', async (req, res) => {
    try {
        const posts = await Post.find({ userId: req.params.userId })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get single post (MUST come after more specific routes)
router.get('/:postId', async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId)
            .populate('userId', 'name email');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Update post
router.put('/:postId', authenticateToken, async (req, res) => {
    try {
        const { image, details } = req.body;
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user owns the post
        if (post.userId.toString() !== req.user.userId) {
            return res.status(403).json({ message: 'Not authorized to update this post' });
        }

        const updatedPost = await Post.findByIdAndUpdate(
            req.params.postId,
            { image, details },
            { new: true, runValidators: true }
        );

        res.json({
            message: 'Post updated successfully',
            post: updatedPost
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Delete post
router.delete('/:postId', authenticateToken, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Check if user owns the post or is admin
        if (post.userId.toString() !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this post' });
        }

        await Post.findByIdAndDelete(req.params.postId);
        res.json({ message: 'Post deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Like/Unlike post
router.post('/:postId/like', authenticateToken, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Toggle like (increment/decrement)
        const action = req.body.action; // 'like' or 'unlike'
        const updateValue = action === 'like' ? 1 : -1;

        const updatedPost = await Post.findByIdAndUpdate(
            req.params.postId,
            { $inc: { likes: updateValue } },
            { new: true }
        );

        res.json({
            message: `Post ${action}d successfully`,
            likes: updatedPost.likes
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Add comment to post
router.post('/:postId/comments', authenticateToken, async (req, res) => {
    try {
        const { text } = req.body;
        const user = await User.findById(req.user.userId);
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const newComment = {
            text,
            userId: req.user.userId,
            userName: user.name,
            createdAt: new Date()
        };

        post.comments.push(newComment);
        await post.save();

        res.status(201).json({
            message: 'Comment added successfully',
            comment: newComment
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Add reply to post
router.post('/:postId/replies', authenticateToken, async (req, res) => {
    try {
        const { text } = req.body;
        const user = await User.findById(req.user.userId);
        const post = await Post.findById(req.params.postId);

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const newReply = {
            text,
            userId: req.user.userId,
            userName: user.name,
            createdAt: new Date()
        };

        post.replies.push(newReply);
        await post.save();

        res.status(201).json({
            message: 'Reply added successfully',
            reply: newReply
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
