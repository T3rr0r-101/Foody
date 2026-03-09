import React, { useState, useEffect } from 'react';
import axios from 'axios';

const RestaurantDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addLoading, setAddLoading] = useState(false);
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    description: '',
    price: '',
    stock: ''
  });

  const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return {
      headers: { Authorization: `Bearer ${token}` }
    };
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const authHeader = getAuthHeader();
        if (!authHeader.headers.Authorization) {
          setError('Authentication token not found. Please log in.');
          setLoading(false);
          return;
        }

        const [ordersResponse, menuItemsResponse] = await Promise.all([
          axios.get('http://localhost:8080/api/orders/restaurant', authHeader),
          axios.get('http://localhost:8080/api/restaurant/menu', authHeader)
        ]);

        setOrders(ordersResponse.data);
        setMenuItems(menuItemsResponse.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setError('Failed to fetch dashboard data.');
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/orders/restaurant', getAuthHeader());
      setOrders(response.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to refresh orders.');
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/restaurant/menu', getAuthHeader());
      setMenuItems(response.data);
    } catch (err) {
      console.error('Error fetching menu items:', err);
      setError('Failed to refresh menu items.');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.put(`http://localhost:8080/api/orders/${orderId}/status?status=${status}`, {}, getAuthHeader());
      fetchOrders();
    } catch (err) {
      console.error('Error updating order status:', err);
      alert('Error updating order status');
    }
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      await axios.post('http://localhost:8080/api/restaurant/menu', newMenuItem, getAuthHeader());
      setNewMenuItem({ name: '', description: '', price: '', stock: '' });
      fetchMenuItems();
    } catch (err) {
      console.error('Error adding menu item:', err);
      alert('Error adding menu item');
    } finally {
      setAddLoading(false);
    }
  };

  const deleteMenuItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await axios.delete(`http://localhost:8080/api/restaurant/menu/${itemId}`, getAuthHeader());
        fetchMenuItems();
      } catch (err) {
        console.error('Error deleting menu item:', err);
        alert('Error deleting menu item');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="restaurant-dashboard">
      <h2>Restaurant Dashboard</h2>
      
      <div className="dashboard-tabs">
        <button 
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => setActiveTab('orders')}
        >
          Orders ({orders.length})
        </button>
        <button 
          className={activeTab === 'menu' ? 'active' : ''}
          onClick={() => setActiveTab('menu')}
        >
          Menu Management
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="orders-section">
          <h3>Orders</h3>
          {orders.length === 0 ? (
            <p>No orders found</p>
          ) : (
            <div className="orders-list">
              {orders.map(order => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <h4>Order #{order.id}</h4>
                    <span className="order-status">{order.status}</span>
                  </div>
                  <div className="order-details">
                    <p><strong>Customer:</strong> {order.customer.name}</p>
                    <p><strong>Total:</strong> ${order.totalPrice}</p>
                    <p><strong>Address:</strong> {order.deliveryAddress}</p>
                    <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="order-actions">
                    <select 
                      value={order.status} 
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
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
        </div>
      )}

      {activeTab === 'menu' && (
        <div className="menu-section">
          <h3>Menu Management</h3>
          
          <div className="add-menu-item">
            <h4>Add New Menu Item</h4>
            <form onSubmit={addMenuItem}>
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
              <button type="submit" disabled={addLoading}>
                {addLoading ? 'Adding...' : 'Add Item'}
              </button>
            </form>
          </div>

          <div className="menu-items-list">
            <h4>Current Menu Items</h4>
            {menuItems.map(item => (
              <div key={item.id} className="menu-item-card">
                <div className="item-info">
                  <h5>{item.name}</h5>
                  <p>{item.description}</p>
                  <p><strong>Price:</strong> ${item.price}</p>
                  <p><strong>Stock:</strong> {item.stock}</p>
                </div>
                <div className="item-actions">
                  <button 
                    onClick={() => deleteMenuItem(item.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantDashboard;