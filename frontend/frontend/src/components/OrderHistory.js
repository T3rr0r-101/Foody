import React, { useState, useEffect } from 'react';
import axios from 'axios';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // New state for error messages

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      // Added a check for the token to prevent a bad request
      if (!token) {
        setLoading(false);
        setError('You are not logged in. Please log in to view your orders.');
        return; 
      }
      
      const response = await axios.get('http://localhost:8080/api/orders/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
      setLoading(false);
    } catch (err) { // Renamed 'error' to 'err' for clarity
      console.error('Error fetching orders:', err);
      // Set a user-friendly error message
      setError('Failed to load orders. Please try again later.'); 
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'PENDING': return 'status-pending';
      case 'CONFIRMED': return 'status-confirmed';
      case 'READY': return 'status-ready';
      case 'COMPLETED': return 'status-completed';
      default: return '';
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  // Display an error message if the fetch failed
  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="order-history-container">
      <h2>My Orders</h2>
      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <h3>Order #{order.id}</h3>
                <span className={`order-status ${getStatusClass(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <div className="order-details">
                <p><strong>Restaurant:</strong> {order.restaurant.name}</p>
                <p><strong>Total:</strong> ${order.totalPrice}</p>
                <p><strong>Delivery Address:</strong> {order.deliveryAddress}</p>
                <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;