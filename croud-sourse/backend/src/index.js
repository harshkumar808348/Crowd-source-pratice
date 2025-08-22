import dotenv from 'dotenv';

// Load environment variables first (optional)
dotenv.config();

console.log('Environment variables loaded:', {
    PORT: process.env.PORT || 3001,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/crowdsource',
    JWT_SECRET: process.env.JWT_SECRET ? '(set)' : '(using default)',
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173'
});

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database.js';
import routes from './routes/index.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// Configure CORS
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

// Enable CORS with options
app.use(cors(corsOptions));

// Enable pre-flight requests for all routes
app.options('*', cors(corsOptions));

// Connect to MongoDB
connectDB();

// Mount API routes
app.use('/api', routes);

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error(error.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log('🚀 Server started successfully!');
    console.log(`📍 Backend URL: http://localhost:${PORT}`);
    console.log(`📍 Frontend URL: http://localhost:5173`);
    console.log(`📍 Health Check: http://localhost:${PORT}/api/health`);
    console.log('✨ Ready to handle requests!');
});