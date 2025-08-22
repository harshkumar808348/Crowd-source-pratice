# CrowdSource Application

A full-stack web application for community-driven initiatives and crowdsourced solutions.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd croud-sourse
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up Environment Variables**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=3001
   MONGODB_URI=mongodb://localhost:27017/crowdsource-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start MongoDB**
   
   Make sure MongoDB is running on your system. If using MongoDB Atlas, update the `MONGODB_URI` in the `.env` file.

### Running the Application

#### Option 1: Using the provided scripts (Recommended)

**Windows:**
```bash
start-servers.bat
```

**PowerShell:**
```powershell
.\start-servers.ps1
```

#### Option 2: Manual start

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/api/health

## 🏗️ Project Structure

```
croud-sourse/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # MongoDB connection
│   │   ├── middleware/
│   │   │   ├── auth.js              # User authentication
│   │   │   └── adminAuth.js         # Admin authentication
│   │   ├── Models/
│   │   │   ├── models.js            # User, Post, AdminPage schemas
│   │   │   ├── Admin.js             # Admin schema
│   │   │   ├── Post.js              # Post schema
│   │   │   └── User.js              # User schema
│   │   ├── Routes/
│   │   │   ├── index.js             # Route aggregator
│   │   │   ├── auth.js              # Authentication routes
│   │   │   ├── user.js              # User management routes
│   │   │   ├── posts.js             # Post management routes
│   │   │   ├── admin.js             # Admin management routes
│   │   │   └── utility.js           # Health check routes
│   │   └── index.js                 # Main server file
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx   # Admin dashboard
│   │   │   ├── AdminLogin.jsx       # Admin login
│   │   │   ├── AdminSignup.jsx      # Admin signup
│   │   │   ├── UserDashboard.jsx    # User dashboard
│   │   │   ├── LandingPage.jsx      # Landing page
│   │   │   └── AdminNavbar.jsx      # Admin navigation
│   │   ├── Dashboard/
│   │   │   └── Main.jsx             # Main dashboard component
│   │   ├── App.jsx                  # Main app component
│   │   └── main.jsx                 # App entry point
│   ├── package.json
│   └── vite.config.js
├── start-servers.bat                # Windows batch script
├── start-servers.ps1                # PowerShell script
└── README.md                        # This file
```

## 🔧 Features

### User Features
- **Registration & Login:** Secure user authentication with JWT
- **Profile Management:** Update personal information
- **Post Creation:** Create posts with images and details
- **View Posts:** Browse all posts from the community
- **Pincode-based Content:** Posts are associated with user's pincode

### Admin Features
- **Admin Registration & Login:** Separate admin authentication
- **Area Management:** Admins manage content in their pincode area
- **Post Moderation:** View and delete posts in their area
- **User Management:** View and manage users in their area
- **Dashboard Statistics:** View area-specific statistics

### Technical Features
- **JWT Authentication:** Secure token-based authentication
- **Password Hashing:** bcrypt for password security
- **CORS Configuration:** Proper cross-origin resource sharing
- **Error Handling:** Comprehensive error handling
- **Input Validation:** Server-side validation with Mongoose schemas

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/admin/signup` - Admin registration
- `POST /api/admin/login` - Admin login

### User Management
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile
- `GET /api/user/` - Get all users (admin only)

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `GET /api/posts/:postId` - Get single post
- `PUT /api/posts/:postId` - Update post
- `DELETE /api/posts/:postId` - Delete post
- `POST /api/posts/:postId/like` - Like/unlike post
- `POST /api/posts/:postId/comments` - Add comment
- `POST /api/posts/:postId/replies` - Add reply

### Admin Management
- `GET /api/admin/posts` - Get posts in admin's area
- `DELETE /api/admin/posts/:id` - Delete post in admin's area
- `GET /api/admin/dashboard` - Get admin dashboard stats
- `GET /api/admin/profile` - Get admin profile

### Utility
- `GET /api/health` - Health check endpoint

## 🔒 Security Features

- **JWT Tokens:** Secure authentication with expiration
- **Password Hashing:** bcrypt with salt rounds
- **Input Validation:** Mongoose schema validation
- **CORS Protection:** Configured for specific origins
- **Role-based Access:** Admin and user role separation
- **Pincode-based Authorization:** Area-specific content management

## 🐛 Troubleshooting

### Common Issues

1. **Backend Connection Failed**
   - Ensure MongoDB is running
   - Check if port 3001 is available
   - Verify `.env` file configuration

2. **Frontend Can't Connect to Backend**
   - Ensure backend is running on port 3001
   - Check CORS configuration
   - Verify API endpoints in frontend code

3. **MongoDB Connection Issues**
   - Install MongoDB Community Server
   - Or use MongoDB Atlas (cloud)
   - Update `MONGODB_URI` in `.env` file

4. **Port Already in Use**
   - Change port in `.env` file
   - Kill processes using the port
   - Use different ports for backend/frontend

### MongoDB Setup

**Local Installation:**
1. Download MongoDB Community Server
2. Install and start MongoDB service
3. Create database: `crowdsource-app`

**MongoDB Atlas (Cloud):**
1. Create account at mongodb.com/atlas
2. Create free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### Development Tips

1. **Check Logs:** Monitor console output for errors
2. **Health Check:** Visit http://localhost:3001/api/health
3. **Browser DevTools:** Check Network tab for API calls
4. **Database:** Use MongoDB Compass for database inspection

## 📝 Environment Variables

Create a `.env` file in the `backend` directory:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/crowdsource-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:5173
```

## 🚀 Deployment

### Backend Deployment
1. Set production environment variables
2. Use PM2 or similar process manager
3. Set up MongoDB Atlas for production
4. Configure CORS for production domain

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or similar
3. Update API endpoints for production
4. Configure environment variables

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Check console logs for errors
- Ensure all dependencies are installed
