import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { User, Lock, Mail, Phone, MapPin, Calendar, Heart, MessageCircle, Reply, Settings, Users, BarChart3, PlusCircle, LogOut, Eye, EyeOff, Edit, Trash2, Send } from 'lucide-react';
import AdminLogin from './components/AdminLogin';
import AdminSignup from './components/AdminSignup';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import UserLogin from './components/UserLogin';
import UserSignup from './components/UserSignup';
import LandingPage from './components/LandingPage';
import AdminNavbar from './components/AdminNavbar';

// API Base URL
const API_BASE_URL = 'http://localhost:3001/api';

// Test backend connection
const testBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (response.ok) {
      console.log('✅ Backend connection successful');
      return true;
    } else {
      console.error('❌ Backend connection failed:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Backend connection error:', error);
    return false;
  }
};

// Auth Context
const AuthContext = createContext();
const AdminAuthContext = createContext();

// Admin Private Route
const AdminPrivateRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');
  return adminToken ? children : <Navigate to="/admin/login" />;
};

// Admin Auth Provider
const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAdmin = async () => {
      if (adminToken) {
        try {
          const response = await fetch(`${API_BASE_URL}/admin/profile`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
          });
          if (response.ok) {
            const adminData = await response.json();
            setAdmin(adminData);
          } else {
            adminLogout();
          }
        } catch (error) {
          console.error('Error fetching admin profile:', error);
          adminLogout();
        }
      }
      setLoading(false);
    };
    
    initializeAdmin();
  }, [adminToken]);

  const adminLogin = (token, adminData) => {
    localStorage.setItem('adminToken', token);
    setAdminToken(token);
    setAdmin(adminData);
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdminToken(null);
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, adminToken, adminLogin, adminLogout, loading }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('userToken'));
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      // Test backend connection first
      const isConnected = await testBackendConnection();
      setBackendConnected(isConnected);
      
      if (token && isConnected) {
        fetchUserProfile();
      } else {
        setLoading(false);
      }
    };
    
    initializeApp();
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/user/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        logout();
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    localStorage.setItem('userToken', token);
    localStorage.setItem('userData', JSON.stringify(userData));
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, backendConnected }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// User Private Route
const UserPrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-purple-200">Loading...</p>
        </div>
      </div>
    );
  }
  
  return token ? children : <Navigate to="/" />;
};

// Connection Status Component
const ConnectionStatus = () => {
  const { backendConnected } = useAuth();
  
  if (backendConnected) return null;
  
  return (
    <div className="fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
        <span>Backend not connected</span>
      </div>
    </div>
  );
};

// Main App Component
const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AdminAuthProvider>
          <div className="App">
            <AdminNavbar />
            <ConnectionStatus />
            <Routes>
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/signup" element={<AdminSignup />} />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminPrivateRoute>
                    <AdminDashboard />
                  </AdminPrivateRoute>
                }
              />
              
              {/* User Routes */}
              <Route path="/user/dashboard" element={
                <UserPrivateRoute>
                  <UserDashboard />
                </UserPrivateRoute>
              } />
              <Route path="/user/login" element={<UserLogin />} />
              <Route path="/user/signup" element={<UserSignup />} />
              
              {/* Main Route */}
              <Route path="/" element={<LandingPage />} />
            </Routes>
          </div>
        </AdminAuthProvider>
      </AuthProvider>
    </Router>
  );
};

export { useAuth, useAdminAuth };
export default App;