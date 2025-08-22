import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../App';

const AdminNavbar = () => {
  const { admin, adminLogout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-xl font-bold">CrowdSource</Link>
          {admin && (
            <span className="text-sm text-gray-300">
              Admin Area: {admin.pincode}
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {admin ? (
            <>
              <Link 
                to="/admin/dashboard" 
                className="hover:text-gray-300 transition-colors"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="hover:text-gray-300 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/admin/login" 
                className="hover:text-gray-300 transition-colors"
              >
                Admin Login
              </Link>
              <Link 
                to="/admin/signup" 
                className="hover:text-gray-300 transition-colors"
              >
                Admin Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;