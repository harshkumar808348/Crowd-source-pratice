# CrowdSource Backend

A clean, organized Node.js/Express backend with MongoDB for the CrowdSource application.

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection configuration
│   ├── middleware/
│   │   └── auth.js              # Authentication middleware
│   ├── Models/
│   │   └── models.js            # MongoDB schemas and models
│   ├── routes/
│   │   ├── index.js             # Main routes aggregator
│   │   ├── auth.js              # Authentication routes
│   │   ├── user.js              # User management routes
│   │   ├── posts.js             # Post management routes
│   │   ├── admin.js             # Admin management routes
│   │   └── utility.js           # Utility routes (health check)
│   └── index.js                 # Main application entry point
├── .env                         # Environment variables
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## 🚀 Features

### Authentication
- User registration and login
- Admin login with special credentials
- JWT token-based authentication
- Password hashing with bcrypt

### User Management
- User profile management
- User listing (admin only)
- Role-based access control

### Post Management
- Create, read, update, delete posts
- Like/unlike posts
- Add comments and replies
- User-specific post filtering

### Admin Features
- Admin response management
- Dashboard statistics
- User management
- Post moderation

## 📋 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /admin-login` - Admin login

### User Management (`/api/user`)
- `GET /profile` - Get user profile (authenticated)
- `PUT /profile` - Update user profile (authenticated)
- `GET /` - Get all users (admin only)

### Posts (`/api/posts`)
- `GET /` - Get all posts
- `POST /` - Create new post (authenticated)
- `GET /:postId` - Get single post
- `PUT /:postId` - Update post (owner only)
- `DELETE /:postId` - Delete post (owner or admin)
- `POST /:postId/like` - Like/unlike post (authenticated)
- `POST /:postId/comments` - Add comment (authenticated)
- `POST /:postId/replies` - Add reply (authenticated)
- `GET /user/:userId` - Get posts by user

### Admin (`/api/admin`)
- `GET /responses` - Get all admin responses (admin only)
- `POST /responses` - Create admin response (admin only)
- `PUT /responses/:responseId` - Update admin response (admin only)
- `DELETE /responses/:responseId` - Delete admin response (admin only)
- `GET /dashboard` - Get dashboard stats (admin only)

### Utility (`/api`)
- `GET /health` - Health check endpoint

## 🔧 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crowdsource-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:5173
```

### 3. Start MongoDB
Make sure MongoDB is running on your system.

### 4. Start the Server
```bash
# Development
npm start

# Or directly
node src/index.js
```

## 🛠️ Development

### Adding New Routes
1. Create a new route file in `src/routes/`
2. Export the router from the file
3. Import and mount it in `src/routes/index.js`

### Adding New Middleware
1. Create middleware functions in `src/middleware/`
2. Export them for use in route files

### Database Models
- All models are defined in `src/Models/models.js`
- Use Mongoose schemas for data validation
- Include proper indexing for performance

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation with Mongoose schemas
- CORS configuration
- Environment variable protection

## 📊 Database Models

### User
- Profile information (name, email, phone, address)
- Authentication (password, role)
- Timestamps (createdAt, updatedAt)

### AdminLogin
- Admin-specific login credentials
- Email, password, and pincode

### UserPage (Posts)
- Post content (image, details)
- User association
- Likes, comments, and replies
- Timestamps

### AdminPage (Admin Responses)
- Admin responses to posts
- Status tracking (pending, approved, rejected)
- User and post associations

## 🚀 Deployment

1. Set up environment variables for production
2. Use a process manager like PM2
3. Set up MongoDB Atlas or production MongoDB
4. Configure CORS for production domain
5. Use HTTPS in production

## 📝 Notes

- All routes are prefixed with `/api`
- Authentication is handled via JWT tokens
- Admin routes require admin role verification
- Error handling is consistent across all endpoints
- Database indexes are optimized for common queries
