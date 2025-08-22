import React, { useState, useEffect } from 'react';
import { Users, Plus, Image as ImageIcon, LogOut } from 'lucide-react';
import { useAuth } from '../App';

const UserDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [postFormData, setPostFormData] = useState({
    image: '',
    details: ''
  });

  // Get user data and token from AuthContext
  const { user, token, logout } = useAuth();

  useEffect(() => {
    console.log('UserDashboard useEffect - User data:', user);
    console.log('UserDashboard useEffect - Token exists:', !!token);
    fetchPosts();
  }, [user, token]);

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

  const handlePostInputChange = (e) => {
    const { name, value } = e.target;
    setPostFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postFormData.image || !postFormData.details) {
      setErrors({ general: 'Image and details are required' });
      return;
    }

    setIsLoading(true);
    try {
      console.log('Token retrieved:', token ? 'Token exists' : 'No token found');
      
      if (!token) {
        throw new Error('No authentication token found. Please login again.');
      }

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
        setErrors({});
        fetchPosts();
      } else {
        const data = await response.json();
        console.error('Post creation failed:', data);
        throw new Error(data.message || 'Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      setErrors({ general: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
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
                <p className="text-purple-200 text-sm">Welcome, {user?.name}</p>
                <p className="text-purple-300 text-xs">Pincode: {user?.pincode}</p>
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
                <LogOut className="w-4 h-4 inline mr-2" />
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
            {errors.general && (
              <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-3 rounded mb-4">
                {errors.general}
              </div>
            )}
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
                    disabled={isLoading}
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
                  disabled={isLoading}
                />
              </div>
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className={`px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium hover:from-green-600 hover:to-emerald-600 transform hover:scale-105 transition-all duration-200 ${
                    isLoading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isLoading ? 'Creating...' : 'Create Post'}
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
          <h3 className="text-2xl font-bold text-white">All Posts (All Areas)</h3>
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-purple-200">No posts yet. Create the first one!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post._id} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="w-full h-48 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                    {post.image ? (
                      <img src={post.image} alt="Post" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <ImageIcon className="w-12 h-12 text-white" />
                    )}
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {post.details.length > 50 ? `${post.details.substring(0, 50)}...` : post.details}
                  </h4>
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
};

export default UserDashboard;
