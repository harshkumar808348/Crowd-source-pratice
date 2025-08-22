import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, DollarSign, Target, ChevronRight, Star, Globe, Shield, Zap, Eye, EyeOff, ArrowLeft, Mail, Lock, User, Phone, Building, CheckCircle, AlertCircle, Plus, Image as ImageIcon } from 'lucide-react';

const Main = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [activeTab, setActiveTab] = useState('overview');
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [userType, setUserType] = useState('user'); // 'user' or 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [showPostForm, setShowPostForm] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    organization: '',
    adminCode: ''
  });
  
  const [postFormData, setPostFormData] = useState({
    image: '',
    details: ''
  });
  
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('userToken') || localStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
      const user = JSON.parse(localStorage.getItem('userData') || '{}');
      setUserData(user);
      if (user.role === 'admin') {
        setCurrentView('admin-dashboard');
      } else {
        setCurrentView('user-dashboard');
        fetchPosts();
      }
    }
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/posts');
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handlePostInputChange = (e) => {
    const { name, value } = e.target;
    setPostFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    if (authMode === 'signup') {
      if (!formData.firstName) newErrors.firstName = 'First name is required';
      if (!formData.lastName) newErrors.lastName = 'Last name is required';
      if (!formData.phone) newErrors.phone = 'Phone number is required';
      if (!formData.address) newErrors.address = 'Address is required';
      if (!formData.city) newErrors.city = 'City is required';
      if (!formData.state) newErrors.state = 'State is required';
      if (!formData.pincode) {
        newErrors.pincode = 'Pincode is required';
      } else if (!/^\d{6}$/.test(formData.pincode)) {
        newErrors.pincode = 'Pincode must be 6 digits';
      }
      if (userType === 'admin' && !formData.adminCode) {
        newErrors.adminCode = 'Admin code is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const endpoint = userType === 'admin' ? 'http://localhost:3001/api/admin/signup' : 'http://localhost:3001/api/auth/register';
      const body = userType === 'admin' 
        ? { email: formData.email, password: formData.password, pincode: formData.pincode }
        : {
            name: `${formData.firstName} ${formData.lastName}`,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            country: formData.country,
            pincode: formData.pincode
          };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Registration failed');
      }

      if (userType === 'admin') {
        // Redirect to admin login after successful signup
        setUserType('admin');
        setAuthMode('login');
        setFormData({ email: '', password: '', confirmPassword: '', firstName: '', lastName: '', phone: '', address: '', city: '', state: '', country: 'India', pincode: '', organization: '', adminCode: '' });
        setErrors({});
      } else {
        // Auto-login user after successful registration
        await handleLogin();
      }
    } catch (error) {
      setErrors({ general: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      const endpoint = userType === 'admin' ? 'http://localhost:3001/api/admin/login' : 'http://localhost:3001/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Login failed');
      }

      // Store authentication data
      const token = data.token;
      const user = userType === 'admin' ? data.admin : data.user;
      
      localStorage.setItem(userType === 'admin' ? 'adminToken' : 'userToken', token);
      localStorage.setItem('userData', JSON.stringify(user));
      
      setIsAuthenticated(true);
      setUserData(user);
      
      if (userType === 'admin') {
        setCurrentView('admin-dashboard');
      } else {
        setCurrentView('user-dashboard');
        fetchPosts();
      }
    } catch (error) {
      setErrors({ general: error.message });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrors({ general: 'Email and password are required' });
      return;
    }
    
    setIsLoading(true);
    await handleLogin();
    setIsLoading(false);
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postFormData.image || !postFormData.details) {
      setErrors({ general: 'Image and details are required' });
      return;
    }

    try {
      const token = localStorage.getItem('userToken');
      const response = await fetch('http://localhost:3001/api/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(postFormData)
      });

      if (response.ok) {
        setPostFormData({ image: '', details: '' });
        setShowPostForm(false);
        fetchPosts();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create post');
      }
    } catch (error) {
      setErrors({ general: error.message });
    }
  };

  const handleAuthSwitch = (type) => {
    setUserType(type);
    setCurrentView('auth');
    setAuthMode('login');
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      organization: '',
      adminCode: ''
    });
    setErrors({});
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('userData');
    setIsAuthenticated(false);
    setUserData(null);
    setCurrentView('dashboard');
  };

  // Auth Component
  const AuthComponent = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Back Button */}
        <button
          onClick={() => setCurrentView('dashboard')}
          className="flex items-center space-x-2 text-purple-200 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Auth Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              {userType === 'admin' ? <Shield className="w-8 h-8 text-white" /> : <Users className="w-8 h-8 text-white" />}
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {userType === 'admin' ? 'Admin' : 'User'} {authMode === 'login' ? 'Login' : 'Sign Up'}
            </h2>
            <p className="text-purple-200">
              {authMode === 'login' ? 'Welcome back! Please sign in to continue.' : 'Create your account to get started.'}
            </p>
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-3 rounded mb-6">
              {errors.general}
            </div>
          )}

          {/* Auth Toggle */}
          <div className="flex bg-white/10 rounded-lg p-1 mb-6">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-200 ${
                authMode === 'login'
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-200 ${
                authMode === 'signup'
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={authMode === 'login' ? handleLoginSubmit : handleSubmit} className="space-y-4">
            {authMode === 'signup' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">First Name</label>
                  <div className="relative">
                    <User className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="John"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Last Name</label>
                  <div className="relative">
                    <User className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Doe"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-purple-200 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="john@example.com"
                  disabled={isLoading}
                />
              </div>
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
            </div>

            {authMode === 'signup' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="1234567890"
                      pattern="[0-9]{10}"
                      disabled={isLoading}
                    />
                  </div>
                  {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="123 Main Street"
                    disabled={isLoading}
                  />
                  {errors.address && <p className="text-red-400 text-xs mt-1">{errors.address}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-200 mb-2">City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Mumbai"
                      disabled={isLoading}
                    />
                    {errors.city && <p className="text-red-400 text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-purple-200 mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="Maharashtra"
                      disabled={isLoading}
                    />
                    {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Pincode</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="400001"
                    pattern="[0-9]{6}"
                    title="Please enter a valid 6-digit pincode"
                    disabled={isLoading}
                  />
                  {errors.pincode && <p className="text-red-400 text-xs mt-1">{errors.pincode}</p>}
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-purple-200 mb-2">Password</label>
              <div className="relative">
                <Lock className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-12 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-purple-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            </div>

            {authMode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-12 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-purple-400 hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            )}

            {authMode === 'signup' && userType === 'admin' && (
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Admin Access Code</label>
                <div className="relative">
                  <Shield className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    name="adminCode"
                    value={formData.adminCode}
                    onChange={handleInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="Enter admin code"
                    disabled={isLoading}
                  />
                </div>
                {errors.adminCode && <p className="text-red-400 text-xs mt-1">{errors.adminCode}</p>}
              </div>
            )}

            {authMode === 'login' && (
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="w-4 h-4 text-purple-500 bg-white/10 border-white/20 rounded focus:ring-purple-500 focus:ring-2" />
                  <span className="text-sm text-purple-200">Remember me</span>
                </label>
                <button type="button" className="text-sm text-purple-400 hover:text-white transition-colors">
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium transition-all duration-200 ${
                userType === 'admin'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                  : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
              } text-white shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Please wait...</span>
                </div>
              ) : (
                `${authMode === 'login' ? 'Sign In' : 'Create Account'}`
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-purple-200 text-sm">
              {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="ml-1 text-purple-400 hover:text-white transition-colors font-medium"
              >
                {authMode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // User Dashboard Component
  const UserDashboardComponent = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">crowdSource</h1>
                <p className="text-purple-200 text-sm">Welcome, {userData?.name}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowPostForm(!showPostForm)}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Create Post
              </button>
              <button 
                onClick={handleLogout}
                className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transform hover:scale-105 transition-all duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Create Post Form */}
        {showPostForm && (
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8">
            <h3 className="text-xl font-bold text-white mb-4">Create New Post</h3>
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Image URL</label>
                <div className="relative">
                  <ImageIcon className="w-5 h-5 text-purple-400 absolute left-3 top-3" />
                  <input
                    type="url"
                    name="image"
                    value={postFormData.image}
                    onChange={handlePostInputChange}
                    className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                    placeholder="https://example.com/image.jpg"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Details</label>
                <textarea
                  name="details"
                  value={postFormData.details}
                  onChange={handlePostInputChange}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Describe your post..."
                  rows="4"
                  required
                />
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all duration-200"
                >
                  Create Post
                </button>
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium transform hover:scale-105 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Posts Display */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-white">All Posts</h3>
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-purple-200">No posts yet. Create the first one!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post._id} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="w-full h-48 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-4 flex items-center justify-center">
                    {post.image ? (
                      <img src={post.image} alt="Post" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-white" />
                    )}
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">{post.details.substring(0, 50)}...</h4>
                  <p className="text-purple-200 text-sm mb-4">By: {post.userName || 'Unknown'}</p>
                  <div className="flex justify-between items-center text-sm text-purple-300">
                    <span>Pincode: {post.pincode}</span>
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );

  // Dashboard Component (Previous code)
  const DashboardComponent = () => (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">crowdSource</h1>
                <p className="text-purple-200 text-sm">Empowering Communities</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => handleAuthSwitch('user')}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
              >
                User Login
              </button>
              <button 
                onClick={() => handleAuthSwitch('admin')}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-cyan-600 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-blue-500/25"
              >
                Admin Login
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Welcome to crowdSource
          </h2>
          <p className="text-xl text-purple-200 mb-8 max-w-3xl mx-auto">
            Connect, collaborate, and create impact through the power of community-driven initiatives and crowdsourced solutions.
          </p>
          <div className="flex justify-center space-x-4 mb-8">
            <div className="flex items-center space-x-2 text-purple-200">
              <Globe className="w-5 h-5" />
              <span>Global Reach</span>
            </div>
            <div className="flex items-center space-x-2 text-purple-200">
              <Shield className="w-5 h-5" />
              <span>Secure Platform</span>
            </div>
            <div className="flex items-center space-x-2 text-purple-200">
              <Zap className="w-5 h-5" />
              <span>Real-time Updates</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-green-400 text-sm font-medium">+12%</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">24,567</h3>
            <p className="text-purple-200">Active Contributors</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-green-400 text-sm font-medium">+8%</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">1,234</h3>
            <p className="text-purple-200">Active Projects</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-green-400 text-sm font-medium">+15%</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">$2.4M</h3>
            <p className="text-purple-200">Funds Raised</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-pink-400" />
              </div>
              <span className="text-green-400 text-sm font-medium">+22%</span>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">89%</h3>
            <p className="text-purple-200">Success Rate</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-8 bg-white/10 backdrop-blur-lg rounded-xl p-1 border border-white/20">
          {['overview', 'projects', 'contributors', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 capitalize ${
                activeTab === tab
                  ? 'bg-white/20 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-white/20">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white mb-6">Platform Overview</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xl font-semibold text-white">Recent Activities</h4>
                  <div className="space-y-3">
                    {[
                      { title: 'Clean Water Initiative', status: 'Funded', amount: '$25,000' },
                      { title: 'Educational Resources Project', status: 'In Progress', amount: '$12,500' },
                      { title: 'Community Garden Setup', status: 'Completed', amount: '$8,000' }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                        <div>
                          <p className="text-white font-medium">{item.title}</p>
                          <p className="text-purple-200 text-sm">{item.status}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-green-400 font-semibold">{item.amount}</p>
                          <ChevronRight className="w-4 h-4 text-purple-400 ml-auto" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xl font-semibold text-white">Top Contributors</h4>
                  <div className="space-y-3">
                    {[
                      { name: 'Sarah Johnson', contributions: 23, rating: 4.9 },
                      { name: 'Michael Chen', contributions: 18, rating: 4.8 },
                      { name: 'Emma Williams', contributions: 15, rating: 4.7 }
                    ].map((contributor, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                            {contributor.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="text-white font-medium">{contributor.name}</p>
                            <p className="text-purple-200 text-sm">{contributor.contributions} contributions</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-white font-medium">{contributor.rating}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white mb-6">Featured Projects</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((project) => (
                  <div key={project} className="bg-white/5 rounded-lg border border-white/10 p-6 hover:bg-white/10 transition-all duration-300">
                    <div className="w-full h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-4 flex items-center justify-center">
                      <Target className="w-8 h-8 text-white" />
                    </div>
                    <h4 className="text-lg font-semibold text-white mb-2">Project {project}</h4>
                    <p className="text-purple-200 text-sm mb-4">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                    <div className="flex justify-between items-center">
                      <span className="text-green-400 font-semibold">$5,000 raised</span>
                      <button className="text-purple-400 hover:text-white transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contributors' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white mb-6">Community Contributors</h3>
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                <p className="text-purple-200">Contributors section coming soon...</p>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-white mb-6">Platform Analytics</h3>
              <div className="text-center py-12">
                <TrendingUp className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                <p className="text-purple-200">Analytics dashboard coming soon...</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );

  // Main render
  return (
    <div>
      {currentView === 'dashboard' && <DashboardComponent />}
      {currentView === 'auth' && <AuthComponent />}
      {currentView === 'user-dashboard' && <UserDashboardComponent />}
    </div>
  );
};

export default Main;