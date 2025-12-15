import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminLogs.css';

function AdminLogs() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);

  const actionTypes = [
    { value: 'all', label: 'All Actions' },
    { value: 'user_registered', label: 'User Registered' },
    { value: 'user_logged_in', label: 'User Logged In' },
    { value: 'user_updated', label: 'User Updated' },
    { value: 'food_created', label: 'Food Created' },
    { value: 'food_updated', label: 'Food Updated' },
    { value: 'food_deleted', label: 'Food Deleted' },
    { value: 'order_created', label: 'Order Created' },
    { value: 'order_status_updated', label: 'Order Status Updated' },
    { value: 'order_cancelled', label: 'Order Cancelled' },
    { value: 'admin_action', label: 'Admin Actions' },
    { value: 'system_event', label: 'System Events' }
  ];

  const dateRanges = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
    { value: 'all', label: 'All Time' }
  ];

  useEffect(() => {
    checkAdminAccess();
    fetchLogs();
    fetchUsers();
  }, [filterAction, filterUser, dateRange]);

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

  const fetchUsers = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      const res = await axios.get('/api/users', {
        headers: {
          'x-user-data': JSON.stringify(userData)
        }
      });
      setUsers(res.data);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      
      // Build query params
      const params = new URLSearchParams();
      if (filterAction !== 'all') params.append('action', filterAction);
      if (filterUser !== 'all') params.append('userId', filterUser);
      if (dateRange !== 'all') params.append('dateRange', dateRange);
      if (searchTerm) params.append('search', searchTerm);
      
      const queryString = params.toString();
      const url = `/api/logs${queryString ? `?${queryString}` : ''}`;
      
      const res = await axios.get(url, {
        headers: {
          'x-user-data': JSON.stringify(userData)
        }
      });
      
      setLogs(res.data);
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchLogs();
  };

  const handleClearFilters = () => {
    setFilterAction('all');
    setFilterUser('all');
    setDateRange('today');
    setSearchTerm('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getActionIcon = (action) => {
    const icons = {
      user_registered: '👤',
      user_logged_in: '🔑',
      user_updated: '✏️',
      food_created: '🍔',
      food_updated: '✏️',
      food_deleted: '🗑️',
      order_created: '📦',
      order_status_updated: '🔄',
      order_cancelled: '❌',
      admin_action: '👑',
      system_event: '⚙️'
    };
    return icons[action] || '📝';
  };

  const getActionColor = (action) => {
    const colors = {
      user_registered: '#4299e1',
      user_logged_in: '#48bb78',
      user_updated: '#ed8936',
      food_created: '#9f7aea',
      food_updated: '#ed8936',
      food_deleted: '#f56565',
      order_created: '#4299e1',
      order_status_updated: '#9f7aea',
      order_cancelled: '#f56565',
      admin_action: '#d69e2e',
      system_event: '#718096'
    };
    return colors[action] || '#a0aec0';
  };

  const getUserName = (userId) => {
    const user = users.find(u => u._id === userId);
    return user ? user.username : 'Unknown User';
  };

  const getActionLabel = (action) => {
    const label = actionTypes.find(a => a.value === action);
    return label ? label.label : action.replace('_', ' ');
  };

  const filteredLogs = logs.filter(log => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      log.details.toLowerCase().includes(searchLower) ||
      log.userName?.toLowerCase().includes(searchLower) ||
      log.ipAddress?.toLowerCase().includes(searchLower)
    );
  });

  const getStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayLogs = logs.filter(log => new Date(log.createdAt) >= today);
    const userLogs = logs.filter(log => log.action.includes('user_'));
    const foodLogs = logs.filter(log => log.action.includes('food_'));
    const orderLogs = logs.filter(log => log.action.includes('order_'));
    
    return {
      total: logs.length,
      today: todayLogs.length,
      users: userLogs.length,
      foods: foodLogs.length,
      orders: orderLogs.length
    };
  };

  const stats = getStats();

  if (!user) return <div className="loading">Checking permissions...</div>;

  return (
    <div className="admin-logs-container">
      <nav className="admin-nav">
        <button onClick={() => navigate('/admin')} className="back-btn-al">
          ← Back to Dashboard
        </button>
        <h1>System Logs</h1>
        <div className="admin-info">
          <span>Total Logs: <strong>{stats.total}</strong></span>
        </div>
      </nav>

      <div className="admin-logs-content">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Today's Activities</h3>
            <div className="stat-number">{stats.today}</div>
          </div>
          <div className="stat-card">
            <h3>User Activities</h3>
            <div className="stat-number">{stats.users}</div>
          </div>
          <div className="stat-card">
            <h3>Food Activities</h3>
            <div className="stat-number">{stats.foods}</div>
          </div>
          <div className="stat-card">
            <h3>Order Activities</h3>
            <div className="stat-number">{stats.orders}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <label>Action Type</label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="filter-select"
              >
                {actionTypes.map(action => (
                  <option key={action.value} value={action.value}>
                    {action.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>User</label>
              <select
                value={filterUser}
                onChange={(e) => setFilterUser(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Users</option>
                {users.map(user => (
                  <option key={user._id} value={user._id}>
                    {user.username}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Date Range</label>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="filter-select"
              >
                {dateRanges.map(range => (
                  <option key={range.value} value={range.value}>
                    {range.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Search</label>
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search logs..."
                  className="search-input"
                />
                <button type="submit" className="search-btn">
                  🔍
                </button>
              </form>
            </div>
          </div>

          <div className="filter-actions">
            <button onClick={fetchLogs} className="apply-btn" disabled={loading}>
              {loading ? 'Refreshing...' : 'Apply Filters'}
            </button>
            <button onClick={handleClearFilters} className="clear-btn">
              Clear Filters
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="logs-table-section">
          <div className="section-header">
            <h2>Activity Logs ({filteredLogs.length})</h2>
            <div className="export-actions">
              <button className="export-btn">
                Export CSV
              </button>
            </div>
          </div>

          {loading ? (
            <div className="loading">Loading logs...</div>
          ) : filteredLogs.length === 0 ? (
            <div className="no-logs">
              <p>No logs found matching your filters</p>
            </div>
          ) : (
            <div className="logs-table-container">
              <table className="logs-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Action</th>
                    <th>User</th>
                    <th>Details</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map(log => (
                    <tr key={log._id} className="log-row">
                      <td className="log-time">
                        {formatDate(log.createdAt)}
                      </td>
                      <td>
                        <div className="action-cell">
                          <span 
                            className="action-icon"
                            style={{ backgroundColor: getActionColor(log.action) }}
                          >
                            {getActionIcon(log.action)}
                          </span>
                          <span className="action-label">
                            {getActionLabel(log.action)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="user-cell">
                          {log.userName ? (
                            <>
                              <div className="user-avatar">
                                {log.userName?.charAt(0) || 'U'}
                              </div>
                              <div className="user-info">
                                <strong>{log.userName}</strong>
                                <small>{log.userRole}</small>
                              </div>
                            </>
                          ) : (
                            <span className="system-label">System</span>
                          )}
                        </div>
                      </td>
                      <td className="log-details">
                        {log.details}
                      </td>
                      <td className="log-ip">
                        {log.ipAddress || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {filteredLogs.length > 0 && (
            <div className="pagination">
              <button className="page-btn" disabled>
                ← Previous
              </button>
              <span className="page-info">Page 1 of 1</span>
              <button className="page-btn" disabled>
                Next →
              </button>
            </div>
          )}
        </div>

        {/* Log Summary */}
        <div className="summary-section">
          <h3>Recent Activity Summary</h3>
          <div className="summary-grid">
            <div className="summary-item">
              <h4>Most Active User</h4>
              <p>
                {(() => {
                  const userCounts = {};
                  logs.forEach(log => {
                    if (log.userName) {
                      userCounts[log.userName] = (userCounts[log.userName] || 0) + 1;
                    }
                  });
                  
                  const mostActive = Object.entries(userCounts)
                    .sort((a, b) => b[1] - a[1])[0];
                  
                  return mostActive ? `${mostActive[0]} (${mostActive[1]} actions)` : 'No data';
                })()}
              </p>
            </div>
            
            <div className="summary-item">
              <h4>Most Common Action</h4>
              <p>
                {(() => {
                  const actionCounts = {};
                  logs.forEach(log => {
                    actionCounts[log.action] = (actionCounts[log.action] || 0) + 1;
                  });
                  
                  const mostCommon = Object.entries(actionCounts)
                    .sort((a, b) => b[1] - a[1])[0];
                  
                  return mostCommon ? `${getActionLabel(mostCommon[0])} (${mostCommon[1]} times)` : 'No data';
                })()}
              </p>
            </div>
            
            <div className="summary-item">
              <h4>Last 24 Hours</h4>
              <p>
                {(() => {
                  const yesterday = new Date();
                  yesterday.setDate(yesterday.getDate() - 1);
                  const recentLogs = logs.filter(log => new Date(log.createdAt) > yesterday);
                  return `${recentLogs.length} activities`;
                })()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogs;