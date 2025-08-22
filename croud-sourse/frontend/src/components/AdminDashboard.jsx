import React, { useState, useEffect } from 'react';
import { Shield, LogOut, Trash2, Eye, Users, Target, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [adminData, setAdminData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get admin data from localStorage
    const admin = {
      id: localStorage.getItem('adminId'),
      email: localStorage.getItem('adminEmail'),
      pincode: localStorage.getItem('adminPincode'),
      role: localStorage.getItem('adminRole')
    };
    setAdminData(admin);
    
    if (admin.id && admin.pincode) {
      fetchAdminData();
    } else {
      setError('Admin authentication required');
      setIsLoading(false);
    }
  }, []);

  const fetchAdminData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        throw new Error('No admin token found');
      }

      // Fetch posts for admin's pincode area
      const postsResponse = await fetch('http://localhost:3001/api/admin/posts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (postsResponse.ok) {
        const postsData = await postsResponse.json();
        setPosts(postsData);
      } else {
        throw new Error('Failed to fetch posts');
      }

      // Fetch admin dashboard stats
      const statsResponse = await fetch('http://localhost:3001/api/admin/dashboard', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:3001/api/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        // Remove post from local state
        setPosts(posts.filter(post => post._id !== postId));
        // Refresh stats
        fetchAdminData();
      } else {
        throw new Error('Failed to delete post');
      }
    } catch (error) {
      setError(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminId');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('adminPincode');
    localStorage.removeItem('adminRole');
    window.location.reload();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <p className="text-white text-lg mb-4">{error}</p>
          <button
            onClick={() => window.location.href = '/admin/login'}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
          >
            Go to Admin Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-blue-200 text-sm">Welcome, {adminData?.email}</p>
                <p className="text-blue-300 text-xs">Managing Area: Pincode {adminData?.pincode}</p>
              </div>
            </div>
            
            <button 
              onClick={handleLogout}
              className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transform hover:scale-105 transition-all duration-200"
            >
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats.totalUsers || 0}</h3>
            <p className="text-blue-200">Users in Your Area</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-green-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats.totalPosts || 0}</h3>
            <p className="text-green-200">Posts in Your Area</p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1">{stats.totalReplies || 0}</h3>
            <p className="text-purple-200">Total Replies</p>
          </div>
        </div>

        {/* Posts Section */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold text-white">Posts in Your Area (Pincode: {adminData?.pincode})</h3>
            <span className="text-blue-200 text-sm">{posts.length} posts found</span>
          </div>
          
          {posts.length === 0 ? (
            <div className="text-center py-12 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
              <Target className="w-16 h-16 text-blue-400 mx-auto mb-4" />
              <p className="text-blue-200 text-lg">No posts found in your area yet.</p>
              <p className="text-blue-300 text-sm">Posts from users in pincode {adminData?.pincode} will appear here.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <div key={post._id} className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="w-full h-48 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                    {post.image ? (
                      <img src={post.image} alt="Post" className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <Target className="w-12 h-12 text-white" />
                    )}
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {post.details.length > 50 ? `${post.details.substring(0, 50)}...` : post.details}
                  </h4>
                  <p className="text-blue-200 text-sm mb-4">By: {post.userName || 'Unknown'}</p>
                  <div className="flex justify-between items-center text-sm text-blue-300 mb-4">
                    <span>Pincode: {post.pincode}</span>
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  {/* Admin Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(post.image, '_blank')}
                      className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      <Eye className="w-4 h-4 inline mr-1" />
                      View
                    </button>
                    <button
                      onClick={() => handleDeletePost(post._id)}
                      className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

export default AdminDashboard;