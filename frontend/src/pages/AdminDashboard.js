import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    admins: 0
  });

  useEffect(() => {
    checkAdminAccess();
    fetchAllUsers();
  }, []);

  const checkAdminAccess = () => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'admin') {
      navigate('/');
      return;
    }
    
    setUser(parsedUser);
  };

  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      
      const res = await axios.get('/api/users', {
        headers: {
          'x-user-role': userData.role // Temporary auth
        }
      });
      
      setAllUsers(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
      if (err.response?.status === 403) {
        alert('Admin access required!');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (users) => {
    setStats({
      totalUsers: users.length,
      activeUsers: users.length, // For now, all are active
      admins: users.filter(u => u.user_role === 'admin').length
    });
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await axios.delete(`/api/users/${userId}`, {
        headers: {
          'x-user-role': user.role
        }
      });
      fetchAllUsers(); // Refresh list
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    
    if (!window.confirm(`Change user role to ${newRole}?`)) return;
    
    try {
      await axios.put(`/api/users/${userId}/role`, 
        { user_role: newRole },
        {
          headers: {
            'x-user-role': user.role
          }
        }
      );
      fetchAllUsers(); // Refresh list
    } catch (err) {
      console.error('Error updating role:', err);
    }
  };

  if (!user) return <div className="loading">Checking permissions...</div>;

  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <button onClick={() => navigate('/')} className="back-btn-ad">
          ← Back to Home
        </button>
        <h1>Admin Dashboard</h1>
        <div className="admin-info">
          <span>Logged in as: <strong>{user.name}</strong></span>
        </div>
      </nav>

      <div className="admin-content">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Users</h3>
            <div className="stat-number">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <h3>Admins</h3>
            <div className="stat-number">{stats.admins}</div>
          </div>
          <div className="stat-card">
            <h3>Regular Users</h3>
            <div className="stat-number">{stats.totalUsers - stats.admins}</div>
          </div>
        </div>

        {/* Users Table */}
        <div className="users-section">
          <div className="section-header">
            <h2>User Management</h2>
            <button 
              onClick={fetchAllUsers} 
              className="refresh-btn"
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>

          {loading ? (
            <div className="loading">Loading users...</div>
          ) : (
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map(user => (
                    <tr key={user._id}>
                      <td className="user-id">{user._id.substring(18)}...</td>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">
                            {user.username.substring(0, 2).toUpperCase()}
                          </div>
                          <span>@{user.username}</span>
                        </div>
                      </td>
                      <td>{user.first_name} {user.last_name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.user_role}`}>
                          {user.user_role}
                        </span>
                      </td>
                      <td>
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="action-buttons-ad">
                          <button 
                            onClick={() => handleToggleRole(user._id, user.user_role)}
                            className={`role-btn ${user.user_role === 'admin' ? 'make-user' : 'make-admin'}`}
                          >
                            Make {user.user_role === 'admin' ? 'User' : 'Admin'}
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user._id)}
                            className="delete-btn"
                            disabled={user._id === user.id} // Can't delete yourself
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-buttons-grid-ad">

            {/* In the quick actions grid, add: */}
            <button 
              onClick={() => navigate('/admin/foods')} 
              className="action-btn"
            >
              <span className="action-icon">🍔</span>
              <span className="action-text">Manage Foods</span>
            </button>

            <button 
              onClick={() => navigate('/admin/orders')} 
              className="action-btn"
            >
              <span className="action-icon">📦</span>
              <span className="action-text">Manage Orders</span>
            </button>

            <button 
              onClick={() => navigate('/admin/logs')} 
              className="action-btn"
            >
              <span className="action-icon">📊</span>
              <span className="action-text">View System Logs</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;