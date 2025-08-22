import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../Models/models.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// User Registration
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, address, city, state, country, pincode } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ 
            $or: [{ email }, { phone }] 
        });

        if (existingUser) {
            return res.status(400).json({ 
                message: 'User already exists with this email or phone' 
            });
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            phone,
            address,
            city,
            state,
            country,
            pincode,
            role: 'user' // Default role
        });

        await newUser.save();

        // Generate JWT token
        const token = jwt.sign(
            { userId: newUser._id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                pincode: newUser.pincode
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// User Login
router.post('/login', async (req, res) => {
    try {
        console.log('Login attempt received:', req.body);
        const { email, password } = req.body;

        if (!email || !password) {
            console.log('Missing email or password in request');
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user
        console.log('Searching for user with email:', email);
        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found with email:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        console.log('User found:', user._id);

        // Check password
        console.log('Verifying password...');
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            console.log('Invalid password for user:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        console.log('Password verified successfully');

        // Generate JWT token
        console.log('Generating JWT token...');
        const token = jwt.sign(
            { userId: user._id, email: user.email, role: user.role, pincode: user.pincode },
            JWT_SECRET,
            { expiresIn: '24h' }
        );
        console.log('JWT token generated successfully');

        console.log('Login successful for user:', email);
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                pincode: user.pincode
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
