// User Schema (Consolidated Registration and Login)
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    profile: {
        avatar: {
            type: String,
            default: null,
        }
    },
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        unique: true,
        trim: true,
        match: [
            /^\d{10}$/,
            'Please provide a valid 10-digit phone number'
        ]
    },
    address: {
        type: String,
        required: [true, 'Address is required'],
        trim: true,
    },
    city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
    },
    state: {
        type: String,
        required: [true, 'State is required'],
        trim: true,
    },
    country: {
        type: String,
        required: [true, 'Country is required'],
        trim: true,
        default: 'India'
    },
    pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        trim: true,
        match: [
            /^\d{6}$/,
            'Please provide a valid 6-digit pincode'
        ]
    },
    role: {
        type: String,
        required: true,
        enum: {
            values: ['user', 'admin'],
            message: 'Role must be either user or admin'
        },
        default: 'user',
    },
    status: {
        type: String,
        required: true,
        enum: {
            values: ['active', 'inactive'],
            message: 'Status must be either active or inactive'
        },
        default: 'active',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Pre-save middleware to update updatedAt
userSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Create indexes for better query performance
userSchema.index({ role: 1 });

const User = mongoose.model('User', userSchema);

// Admin Login Schema (Separate for admin-specific login)
const adminLoginSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },
    pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        trim: true,
        match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode'],
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

adminLoginSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const AdminLogin = mongoose.model("AdminLogin", adminLoginSchema);

// User Page Schema (Posts/Content) - Updated to include pincode
const userPageSchema = new mongoose.Schema({
    image: {
        type: String,
        required: [true, 'Image is required'],
        trim: true,
    },
    details: {
        type: String,
        required: [true, 'Details are required'],
        trim: true,
        maxlength: [1000, 'Details cannot exceed 1000 characters']
    },
    pincode: {
        type: String,
        required: [true, 'Pincode is required'],
        trim: true,
        match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode']
    },
    likes: {
        type: Number,
        default: 0,
        min: 0
    },
    comments: [{
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: [500, 'Comment cannot exceed 500 characters']
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        userName: {
            type: String,
            required: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        }
    }],
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required'],
    },
    userName: {
        type: String,
        required: [true, 'Username is required'],
    },
    replies: [{
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: [500, 'Reply cannot exceed 500 characters']
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        userName: {
            type: String,
            required: true,
        },
        createdAt: {
            type: Date,
            default: Date.now,
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

userPageSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Create indexes
userPageSchema.index({ userId: 1 });
userPageSchema.index({ pincode: 1 });
userPageSchema.index({ createdAt: -1 });

const Post = mongoose.model("Post", userPageSchema);

// Admin Page Schema (Admin responses/management)
const adminPageSchema = new mongoose.Schema({
    reply: {
        type: String,
        required: [true, 'Reply is required'],
        trim: true,
        maxlength: [1000, 'Reply cannot exceed 1000 characters']
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required'],
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: [true, 'Post ID is required'],
    },
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Admin ID is required'],
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'approved', 'rejected'],
            message: 'Status must be pending, approved, or rejected'
        },
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

adminPageSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Create indexes
adminPageSchema.index({ userId: 1 });
adminPageSchema.index({ postId: 1 });
adminPageSchema.index({ adminId: 1 });

const AdminPage = mongoose.model("AdminPage", adminPageSchema);

// Export all models
export { User, AdminLogin, Post, AdminPage };