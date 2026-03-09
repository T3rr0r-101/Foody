import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UserManagement from './UserManagement';
import Pagination from './Pagination';

const AdminPortal = ({ user, logout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [systemStats, setSystemStats] = useState({
    totalUsers: 0,
    totalRestaurants: 0,
    totalOrders: 0,
    totalRevenue: 0,
    activeUsers: 0,
    systemHealth: 'Excellent'
  });
  const [newRestaurant, setNewRestaurant] = useState({
    ownerName: '',
    ownerEmail: '',
    restaurantName: '',
    address: ''
  });
  const [systemLogs, setSystemLogs] = useState([]);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [viewingRestaurant, setViewingRestaurant] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 6
  });

  useEffect(() => {
    fetchData();
    generateSystemLogs();
  }, []);

  useEffect(() => {
    calculateSystemStats();
  }, [users, restaurants, orders]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [restaurantsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/restaurants', { headers })
      ]);
      
      setRestaurants(restaurantsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setLoading(false);
    }
  };

  const calculateSystemStats = () => {
    setSystemStats({
      totalUsers: users.length + 10, // Mock data
      totalRestaurants: restaurants.length,
      totalOrders: orders.length + 25, // Mock data
      totalRevenue: (Math.random() * 10000).toFixed(2),
      activeUsers: Math.floor(Math.random() * 50) + 20,
      systemHealth: 'Excellent'
    });
  };

  const generateSystemLogs = () => {
    const logs = [
      { id: 1, timestamp: new Date().toLocaleString(), type: 'INFO', message: 'System startup completed successfully' },
      { id: 2, timestamp: new Date().toLocaleString(), type: 'SUCCESS', message: 'Database connection established' },
      { id: 3, timestamp: new Date().toLocaleString(), type: 'INFO', message: 'New user registration: customer@example.com' },
      { id: 4, timestamp: new Date().toLocaleString(), type: 'WARNING', message: 'High server load detected' },
      { id: 5, timestamp: new Date().toLocaleString(), type: 'SUCCESS', message: 'Backup completed successfully' }
    ];
    setSystemLogs(logs);
  };

  const createRestaurant = async (e) => {
    e.preventDefault();
    try {
      // Mock restaurant creation
      const newRestaurantData = {
        id: restaurants.length + 1,
        name: newRestaurant.restaurantName,
        address: newRestaurant.address,
        user: {
          id: Date.now(),
          name: newRestaurant.ownerName,
          email: newRestaurant.ownerEmail,
          role: 'RESTAURANT_OWNER'
        }
      };
      
      setRestaurants([...restaurants, newRestaurantData]);
      setNewRestaurant({ ownerName: '', ownerEmail: '', restaurantName: '', address: '' });
      alert('Restaurant created successfully!');
    } catch (error) {
      console.error('Error creating restaurant:', error);
      alert('Error creating restaurant');
    }
  };

  const deleteRestaurant = (restaurantId) => {
    if (window.confirm('Are you sure you want to delete this restaurant?')) {
      setRestaurants(restaurants.filter(restaurant => restaurant.id !== restaurantId));
      alert('Restaurant deleted successfully!');
    }
  };

  const editRestaurant = (restaurant) => {
    setEditingRestaurant({
      ...restaurant,
      ownerName: restaurant.user?.name || '',
      ownerEmail: restaurant.user?.email || ''
    });
  };

  const saveRestaurant = (e) => {
    e.preventDefault();
    const updatedRestaurants = restaurants.map(restaurant => 
      restaurant.id === editingRestaurant.id 
        ? {
            ...restaurant,
            name: editingRestaurant.name,
            address: editingRestaurant.address,
            user: {
              ...restaurant.user,
              name: editingRestaurant.ownerName,
              email: editingRestaurant.ownerEmail
            }
          }
        : restaurant
    );
    setRestaurants(updatedRestaurants);
    setEditingRestaurant(null);
    alert('Restaurant updated successfully!');
  };

  const viewRestaurantDetails = (restaurant) => {
    setViewingRestaurant(restaurant);
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <div className="admin-portal">
      <div className="portal-header">
        <h1>⚙️ Admin Control Panel</h1>
        <div className="portal-nav">
          <button 
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 Users
          </button>
          <button 
            className={`nav-btn ${activeTab === 'restaurants' ? 'active' : ''}`}
            onClick={() => setActiveTab('restaurants')}
          >
            🏪 Restaurants
          </button>
          <button 
            className={`nav-btn ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            🖥️ System
          </button>
          <button 
            className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            📈 Reports
          </button>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      <div className="admin-content">
        {activeTab === 'dashboard' && (
          <div className="admin-dashboard">
            <div className="system-status">
              <h3>🖥️ System Status</h3>
              <div className="status-indicators">
                <div className="status-item">
                  <span className="status-dot active"></span>
                  <span>Database: Online</span>
                </div>
                <div className="status-item">
                  <span className="status-dot active"></span>
                  <span>API Server: Running</span>
                </div>
                <div className="status-item">
                  <span className="status-dot active"></span>
                  <span>Payment Gateway: Connected</span>
                </div>
                <div className="status-item">
                  <span className="status-dot warning"></span>
                  <span>Email Service: Limited</span>
                </div>
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-content">
                  <h3>Total Users</h3>
                  <p className="stat-number">{systemStats.totalUsers}</p>
                  <span className="stat-change">+12% this month</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🏪</div>
                <div className="stat-content">
                  <h3>Restaurants</h3>
                  <p className="stat-number">{systemStats.totalRestaurants}</p>
                  <span className="stat-change">+2 new this week</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <h3>Total Orders</h3>
                  <p className="stat-number">{systemStats.totalOrders}</p>
                  <span className="stat-change">+8% this week</span>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <h3>Platform Revenue</h3>
                  <p className="stat-number">${systemStats.totalRevenue}</p>
                  <span className="stat-change">+15% this month</span>
                </div>
              </div>
            </div>

            <div className="activity-overview">
              <div className="activity-section">
                <h3>📊 Real-time Metrics</h3>
                <div className="metrics-grid">
                  <div className="metric-item">
                    <span className="metric-label">Active Users:</span>
                    <span className="metric-value">{systemStats.activeUsers}</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Server Load:</span>
                    <span className="metric-value">68%</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Response Time:</span>
                    <span className="metric-value">245ms</span>
                  </div>
                  <div className="metric-item">
                    <span className="metric-label">Uptime:</span>
                    <span className="metric-value">99.9%</span>
                  </div>
                </div>
              </div>

              <div className="activity-section">
                <h3>🔔 Recent Activity</h3>
                <div className="activity-feed">
                  {systemLogs.slice(0, 5).map(log => (
                    <div key={log.id} className={`activity-item ${log.type.toLowerCase()}`}>
                      <span className="activity-time">{log.timestamp}</span>
                      <span className="activity-message">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="users-section">
            <div className="section-header">
              <h3>👥 User Management</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Users</option>
                  <option value="CUSTOMER">Customers</option>
                  <option value="RESTAURANT_OWNER">Restaurant Owners</option>
                  <option value="ADMIN">Admins</option>
                </select>
                <select className="filter-select">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            <UserManagement />
          </div>
        )}

        {activeTab === 'restaurants' && (
          <div className="restaurants-section">
            <div className="section-header">
              <h3>🏪 Restaurant Management</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Restaurants</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <select className="filter-select">
                  <option value="">Sort By</option>
                  <option value="name">Name A-Z</option>
                  <option value="orders">Most Orders</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            <div className="create-restaurant">
              <h4>➕ Create New Restaurant</h4>
              <form onSubmit={createRestaurant} className="restaurant-form">
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Owner Name"
                    value={newRestaurant.ownerName}
                    onChange={(e) => setNewRestaurant({...newRestaurant, ownerName: e.target.value})}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Owner Email"
                    value={newRestaurant.ownerEmail}
                    onChange={(e) => setNewRestaurant({...newRestaurant, ownerEmail: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Restaurant Name"
                    value={newRestaurant.restaurantName}
                    onChange={(e) => setNewRestaurant({...newRestaurant, restaurantName: e.target.value})}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    value={newRestaurant.address}
                    onChange={(e) => setNewRestaurant({...newRestaurant, address: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="create-btn">🏪 Create Restaurant</button>
              </form>
            </div>

            <div className="restaurants-list">
              <h4>🏪 Existing Restaurants</h4>
              <div className="restaurants-grid">
                {restaurants.slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage).map(restaurant => (
                  <div key={restaurant.id} className="restaurant-admin-card">
                    <div className="restaurant-info">
                      <h4>{restaurant.name}</h4>
                      <p><strong>📍 Address:</strong> {restaurant.address}</p>
                      <p><strong>👤 Owner:</strong> {restaurant.user?.name || 'N/A'}</p>
                      <p><strong>📧 Email:</strong> {restaurant.user?.email || 'N/A'}</p>
                    </div>
                    <div className="restaurant-actions">
                      <button 
                        onClick={() => editRestaurant(restaurant)}
                        className="edit-btn"
                      >
                        ✏️ Edit
                      </button>
                      <button 
                        onClick={() => viewRestaurantDetails(restaurant)}
                        className="view-btn"
                      >
                        👁️ View Details
                      </button>
                      <button 
                        onClick={() => deleteRestaurant(restaurant.id)}
                        className="delete-btn"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination 
                currentPage={pagination.currentPage}
                totalPages={Math.ceil(restaurants.length / pagination.itemsPerPage)}
                onPageChange={(page) => setPagination({...pagination, currentPage: page})}
                itemsPerPage={pagination.itemsPerPage}
                totalItems={restaurants.length}
              />
            </div>
          </div>
        )}

        {editingRestaurant && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>✏️ Edit Restaurant</h3>
                <button 
                  onClick={() => setEditingRestaurant(null)}
                  className="close-btn"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={saveRestaurant} className="edit-restaurant-form">
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Owner Name"
                    value={editingRestaurant.ownerName}
                    onChange={(e) => setEditingRestaurant({...editingRestaurant, ownerName: e.target.value})}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Owner Email"
                    value={editingRestaurant.ownerEmail}
                    onChange={(e) => setEditingRestaurant({...editingRestaurant, ownerEmail: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Restaurant Name"
                    value={editingRestaurant.name}
                    onChange={(e) => setEditingRestaurant({...editingRestaurant, name: e.target.value})}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    value={editingRestaurant.address}
                    onChange={(e) => setEditingRestaurant({...editingRestaurant, address: e.target.value})}
                    required
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="save-btn">💾 Save Changes</button>
                  <button 
                    type="button" 
                    onClick={() => setEditingRestaurant(null)}
                    className="cancel-btn"
                  >
                    ❌ Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {viewingRestaurant && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>👁️ Restaurant Details</h3>
                <button 
                  onClick={() => setViewingRestaurant(null)}
                  className="close-btn"
                >
                  ✕
                </button>
              </div>
              <div className="restaurant-details">
                <div className="detail-section">
                  <h4>🏪 Restaurant Information</h4>
                  <div className="detail-item">
                    <strong>Name:</strong> {viewingRestaurant.name}
                  </div>
                  <div className="detail-item">
                    <strong>Address:</strong> {viewingRestaurant.address}
                  </div>
                  <div className="detail-item">
                    <strong>ID:</strong> #{viewingRestaurant.id}
                  </div>
                </div>
                <div className="detail-section">
                  <h4>👤 Owner Information</h4>
                  <div className="detail-item">
                    <strong>Name:</strong> {viewingRestaurant.user?.name || 'N/A'}
                  </div>
                  <div className="detail-item">
                    <strong>Email:</strong> {viewingRestaurant.user?.email || 'N/A'}
                  </div>
                  <div className="detail-item">
                    <strong>Role:</strong> <span className="role-badge owner">{viewingRestaurant.user?.role || 'RESTAURANT_OWNER'}</span>
                  </div>
                </div>
                <div className="detail-section">
                  <h4>📊 Statistics</h4>
                  <div className="detail-item">
                    <strong>Total Orders:</strong> {Math.floor(Math.random() * 100) + 50}
                  </div>
                  <div className="detail-item">
                    <strong>Rating:</strong> ⭐ {(Math.random() * 2 + 3).toFixed(1)}/5.0
                  </div>
                  <div className="detail-item">
                    <strong>Status:</strong> <span className="status-active">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="system-section">
            <div className="section-header">
              <h3>🖥️ System Management</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Logs</option>
                  <option value="INFO">Info</option>
                  <option value="WARNING">Warning</option>
                  <option value="ERROR">Error</option>
                  <option value="SUCCESS">Success</option>
                </select>
              </div>
            </div>
            
            <div className="system-controls">
              <div className="control-group">
                <h4>🔧 System Controls</h4>
                <div className="control-buttons">
                  <button className="control-btn">🔄 Restart Services</button>
                  <button className="control-btn">💾 Backup Database</button>
                  <button className="control-btn">🧹 Clear Cache</button>
                  <button className="control-btn">📊 Generate Report</button>
                </div>
              </div>

              <div className="system-logs">
                <h4>📋 System Logs</h4>
                <div className="logs-container">
                  {systemLogs.map(log => (
                    <div key={log.id} className={`log-entry ${log.type.toLowerCase()}`}>
                      <span className="log-time">{log.timestamp}</span>
                      <span className={`log-type ${log.type.toLowerCase()}`}>{log.type}</span>
                      <span className="log-message">{log.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="reports-section">
            <div className="section-header">
              <h3>📈 Analytics & Reports</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                  <option value="year">This Year</option>
                </select>
              </div>
            </div>
            
            <div className="reports-grid">
              <div className="report-card">
                <h4>📊 Platform Performance</h4>
                <div className="report-metrics">
                  <div className="report-metric">
                    <span>Daily Active Users:</span>
                    <span>{systemStats.activeUsers}</span>
                  </div>
                  <div className="report-metric">
                    <span>Order Success Rate:</span>
                    <span>94.2%</span>
                  </div>
                  <div className="report-metric">
                    <span>Average Response Time:</span>
                    <span>245ms</span>
                  </div>
                </div>
              </div>

              <div className="report-card">
                <h4>💰 Revenue Analytics</h4>
                <div className="report-metrics">
                  <div className="report-metric">
                    <span>Monthly Revenue:</span>
                    <span>${systemStats.totalRevenue}</span>
                  </div>
                  <div className="report-metric">
                    <span>Commission Earned:</span>
                    <span>${(parseFloat(systemStats.totalRevenue) * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="report-metric">
                    <span>Growth Rate:</span>
                    <span>+15.3%</span>
                  </div>
                </div>
              </div>

              <div className="report-card">
                <h4>🏪 Restaurant Insights</h4>
                <div className="report-metrics">
                  <div className="report-metric">
                    <span>Top Performing:</span>
                    <span>Pizza Palace</span>
                  </div>
                  <div className="report-metric">
                    <span>Average Rating:</span>
                    <span>4.6/5.0</span>
                  </div>
                  <div className="report-metric">
                    <span>New Registrations:</span>
                    <span>+2 this week</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPortal;