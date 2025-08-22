import jwt from 'jsonwebtoken';

// Get JWT_SECRET from environment variables with fallback
export const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET || 'your-secret-key';
    return secret;
};

// Middleware to verify JWT token
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('Auth middleware - Authorization header:', authHeader);
    console.log('Auth middleware - Token extracted:', token ? 'Token exists' : 'No token');

    if (!token) {
        console.log('Auth middleware - No token provided');
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, getJwtSecret(), (err, user) => {
        if (err) {
            console.log('Auth middleware - Token verification failed:', err.message);
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        console.log('Auth middleware - Token verified successfully, user:', user);
        req.user = user;
        next();
    });
};

// Middleware to check if user is admin
export const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
    }
    next();
};
