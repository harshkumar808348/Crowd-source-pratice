import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, DollarSign, Target, ChevronRight, Star, Globe, Shield, Zap, ArrowLeft, Mail, Lock, User, Phone, Building, CheckCircle, AlertCircle } from 'lucide-react';

const LandingPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  const handleUserLogin = () => {
    navigate('/user/login');
  };

  const handleAdminLogin = () => {
    navigate('/admin/login');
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
                <p className="text-purple-200 text-sm">Empowering Communities</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleUserLogin}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-purple-500/25"
              >
                User Login
              </button>
              <button 
                onClick={handleAdminLogin}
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
};

export default LandingPage;
