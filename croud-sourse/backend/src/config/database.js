import mongoose from 'mongoose';

// MongoDB Connection
export const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/crowdsource';
        console.log(`🔌 Attempting to connect to MongoDB: ${mongoUri}`);
        
        const conn = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000, // Reduce timeout for faster failure
            socketTimeoutMS: 45000,
            connectTimeoutMS: 10000,
            family: 4 // Use IPv4
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        console.log('\n💡 To fix this issue:');
        console.log('1. Install MongoDB Community Server from: https://www.mongodb.com/try/download/community');
        console.log('2. Start MongoDB service');
        console.log('3. Or use MongoDB Atlas (cloud):');
        console.log('   - Go to https://www.mongodb.com/atlas');
        console.log('   - Create free cluster');
        console.log('   - Get connection string and set MONGODB_URI in .env file');
        console.log('\n🔧 For now, the server will exit. Please set up MongoDB and restart.');
        process.exit(1);
    }
};
