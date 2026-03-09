import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Footer from './Footer';
import Pagination from './Pagination';

const RestaurantPortal = ({ user, logout }) => {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    menuItemsCount: 0,
    avgOrderValue: 0,
    todayOrders: 0
  });
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    description: '',
    price: '',
    stock: ''
  });
  const [editingItem, setEditingItem] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 8
  });

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
    generateNotifications();
  }, []);

  useEffect(() => {
    calculateAnalytics();
  }, [orders, menuItems]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/orders/restaurant', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching orders:', error);
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/restaurant/menu', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const calculateAnalytics = () => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(order => order.status === 'PENDING').length;
    const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.totalPrice), 0);
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;
    const today = new Date().toDateString();
    const todayOrders = orders.filter(order => 
      new Date(order.createdAt).toDateString() === today
    ).length;

    setAnalytics({
      totalOrders,
      pendingOrders,
      totalRevenue: totalRevenue.toFixed(2),
      menuItemsCount: menuItems.length,
      avgOrderValue: avgOrderValue.toFixed(2),
      todayOrders
    });
  };

  const generateNotifications = () => {
    const notifs = [
      { id: 1, type: 'info', message: 'Welcome to your restaurant dashboard!' },
      { id: 2, type: 'warning', message: 'Check items with low stock levels' },
      { id: 3, type: 'success', message: 'Your restaurant is performing well!' }
    ];
    setNotifications(notifs);
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/orders/${orderId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/restaurant/menu', newMenuItem, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewMenuItem({ name: '', description: '', price: '', stock: '' });
      fetchMenuItems();
      alert('Menu item added successfully!');
    } catch (error) {
      console.error('Error adding menu item:', error);
      alert('Error adding menu item');
    }
  };

  const updateMenuItem = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/restaurant/menu/${editingItem.id}`, editingItem, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingItem(null);
      fetchMenuItems();
      alert('Menu item updated successfully!');
    } catch (error) {
      console.error('Error updating menu item:', error);
      alert('Error updating menu item');
    }
  };

  const deleteMenuItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8080/api/restaurant/menu/${itemId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchMenuItems();
        alert('Menu item deleted successfully!');
      } catch (error) {
        console.error('Error deleting menu item:', error);
        alert('Error deleting menu item');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <div className="restaurant-portal">
      <div className="portal-header">
        <h1>🏪 Restaurant Dashboard</h1>
        <div className="portal-nav">
          <button 
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Orders ({orders.length})
          </button>
          <button 
            className={`nav-btn ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            🍽️ Menu Management
          </button>
          <button 
            className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📈 Analytics
          </button>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      <div className="restaurant-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard-overview">
            <div className="notifications-section">
              <h3>🔔 Notifications</h3>
              <div className="notifications-list">
                {notifications.map(notif => (
                  <div key={notif.id} className={`notification ${notif.type}`}>
                    {notif.message}
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <h3>Total Orders</h3>
                  <p className="stat-number">{analytics.totalOrders}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⏳</div>
                <div className="stat-content">
                  <h3>Pending Orders</h3>
                  <p className="stat-number pending">{analytics.pendingOrders}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <h3>Total Revenue</h3>
                  <p className="stat-number">${analytics.totalRevenue}</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🍽️</div>
                <div className="stat-content">
                  <h3>Menu Items</h3>
                  <p className="stat-number">{analytics.menuItemsCount}</p>
                </div>
              </div>
            </div>

            <div className="recent-activity">
              <h3>📋 Recent Orders</h3>
              <div className="activity-list">
                {orders.slice(0, 5).map(order => (
                  <div key={order.id} className="activity-item">
                    <div className="activity-info">
                      <span className="order-id">Order #{order.id}</span>
                      <span className="customer-name">{order.customer.name}</span>
                    </div>
                    <div className="activity-meta">
                      <span className={`status-badge status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                      <span className="order-amount">${order.totalPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="orders-section">
            <div className="section-header">
              <h3>📋 Order Management</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Orders</option>
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="READY">Ready</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <select className="filter-select">
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
            </div>
            
            {orders.length === 0 ? (
              <div className="empty-state">
                <p>No orders found</p>
              </div>
            ) : (
              <div className="orders-grid">
                {orders.slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage).map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <h4>Order #{order.id}</h4>
                      <span className={`order-status status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="order-details">
                      <p><strong>👤 Customer:</strong> {order.customer.name}</p>
                      <p><strong>💰 Total:</strong> ${order.totalPrice}</p>
                      <p><strong>📍 Address:</strong> {order.deliveryAddress}</p>
                      <p><strong>📅 Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="order-actions">
                      <select 
                        value={order.status} 
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="READY">Ready</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {orders.length > 0 && (
              <Pagination 
                currentPage={pagination.currentPage}
                totalPages={Math.ceil(orders.length / pagination.itemsPerPage)}
                onPageChange={(page) => setPagination({...pagination, currentPage: page})}
                itemsPerPage={pagination.itemsPerPage}
                totalItems={orders.length}
              />
            )}
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="menu-section">
            <div className="section-header">
              <h3>🍽️ Menu Management</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Items</option>
                  <option value="available">Available</option>
                  <option value="low-stock">Low Stock</option>
                  <option value="out-of-stock">Out of Stock</option>
                </select>
                <select className="filter-select">
                  <option value="">All Categories</option>
                  <option value="appetizer">Appetizers</option>
                  <option value="main">Main Course</option>
                  <option value="dessert">Desserts</option>
                  <option value="beverage">Beverages</option>
                </select>
              </div>
            </div>
            <div className="add-menu-item">
              <h4>➕ Add New Menu Item</h4>
              <form onSubmit={addMenuItem} className="menu-form">
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Item Name"
                    value={newMenuItem.name}
                    onChange={(e) => setNewMenuItem({...newMenuItem, name: e.target.value})}
                    required
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={newMenuItem.price}
                    onChange={(e) => setNewMenuItem({...newMenuItem, price: e.target.value})}
                    required
                  />
                </div>
                <div className="form-row">
                  <textarea
                    placeholder="Description"
                    value={newMenuItem.description}
                    onChange={(e) => setNewMenuItem({...newMenuItem, description: e.target.value})}
                    required
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={newMenuItem.stock}
                    onChange={(e) => setNewMenuItem({...newMenuItem, stock: e.target.value})}
                    required
                  />
                </div>
                <button type="submit" className="add-btn">➕ Add Item</button>
              </form>
            </div>

            <div className="menu-items-list">
              <h4>🍽️ Current Menu Items</h4>
              <div className="menu-grid">
                {menuItems.slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage).map(item => (
                  <div key={item.id} className="menu-item-card">
                    {editingItem && editingItem.id === item.id ? (
                      <form onSubmit={updateMenuItem} className="edit-form">
                        <input
                          type="text"
                          value={editingItem.name}
                          onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                        />
                        <textarea
                          value={editingItem.description}
                          onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={editingItem.price}
                          onChange={(e) => setEditingItem({...editingItem, price: e.target.value})}
                        />
                        <input
                          type="number"
                          value={editingItem.stock}
                          onChange={(e) => setEditingItem({...editingItem, stock: e.target.value})}
                        />
                        <div className="edit-actions">
                          <button type="submit" className="save-btn">💾 Save</button>
                          <button type="button" onClick={() => setEditingItem(null)} className="cancel-btn">❌ Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="item-info">
                          <h5>{item.name}</h5>
                          <p>{item.description}</p>
                          <p><strong>💰 Price:</strong> ${item.price}</p>
                          <p><strong>📦 Stock:</strong> {item.stock}</p>
                        </div>
                        <div className="item-actions">
                          <button 
                            onClick={() => setEditingItem(item)}
                            className="edit-btn"
                          >
                            ✏️ Edit
                          </button>
                          <button 
                            onClick={() => deleteMenuItem(item.id)}
                            className="delete-btn"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
              <Pagination 
                currentPage={pagination.currentPage}
                totalPages={Math.ceil(menuItems.length / pagination.itemsPerPage)}
                onPageChange={(page) => setPagination({...pagination, currentPage: page})}
                itemsPerPage={pagination.itemsPerPage}
                totalItems={menuItems.length}
              />
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-section">
            <div className="section-header">
              <h3>📈 Restaurant Analytics</h3>
              <div className="filter-controls">
                <select className="filter-select">
                  <option value="">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div>
            </div>
            <div className="analytics-grid">
              <div className="analytics-card">
                <h4>💰 Revenue Insights</h4>
                <div className="metric">
                  <span className="metric-label">Total Revenue:</span>
                  <span className="metric-value">${analytics.totalRevenue}</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Average Order Value:</span>
                  <span className="metric-value">${analytics.avgOrderValue}</span>
                </div>
              </div>
              
              <div className="analytics-card">
                <h4>📊 Order Statistics</h4>
                <div className="metric">
                  <span className="metric-label">Today's Orders:</span>
                  <span className="metric-value">{analytics.todayOrders}</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Pending Orders:</span>
                  <span className="metric-value">{analytics.pendingOrders}</span>
                </div>
              </div>

              <div className="analytics-card">
                <h4>🍽️ Menu Performance</h4>
                <div className="metric">
                  <span className="metric-label">Total Menu Items:</span>
                  <span className="metric-value">{analytics.menuItemsCount}</span>
                </div>
                <div className="metric">
                  <span className="metric-label">Low Stock Items:</span>
                  <span className="metric-value">{menuItems.filter(item => item.stock < 10).length}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantPortal;