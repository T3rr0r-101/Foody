import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Checkout = () => {
  const [cartItems, setCartItems] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);
  const [orderNotes, setOrderNotes] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getFinalTotal = () => {
    const subtotal = getTotalPrice();
    const deliveryFee = 2.99;
    const tax = subtotal * 0.08;
    return (subtotal + deliveryFee + tax).toFixed(2);
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    if (!deliveryAddress.trim()) {
      alert('Please enter delivery address');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Group items by restaurant
      const restaurantGroups = cartItems.reduce((groups, item) => {
        if (!groups[item.restaurantId]) {
          groups[item.restaurantId] = [];
        }
        groups[item.restaurantId].push(item);
        return groups;
      }, {});

      // Place order for each restaurant
      for (const [restaurantId, items] of Object.entries(restaurantGroups)) {
        const orderData = {
          items: items.map(item => ({
            menuItemId: item.id,
            quantity: item.quantity
          })),
          deliveryAddress: deliveryAddress.trim()
        };

        await axios.post('http://localhost:8080/api/orders', orderData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      // Clear cart
      localStorage.removeItem('cart');
      alert('Order placed successfully!');
      navigate('/customer/orders');
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="empty-checkout">
          <h2>No items to checkout</h2>
          <p>Add items to your cart first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="page-header">
        <h1>🛒 Checkout</h1>
      </div>

      <div className="checkout-container">
        <div className="checkout-form">
          <form onSubmit={placeOrder}>
            <div className="form-section">
              <h3>📍 Delivery Information</h3>
              <div className="form-group">
                <label>Delivery Address *</label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your complete delivery address"
                  required
                  rows="3"
                />
              </div>
            </div>

            <div className="form-section">
              <h3>💳 Payment Method</h3>
              <div className="payment-options">
                <label className="payment-option">
                  <input
                    type="radio"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>💵 Cash on Delivery</span>
                </label>
              </div>
            </div>

            <div className="form-section">
              <h3>📝 Order Notes (Optional)</h3>
              <div className="form-group">
                <textarea
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Any special instructions for your order"
                  rows="2"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="place-order-btn">
              {loading ? 'Placing Order...' : `Place Order - $${getFinalTotal()}`}
            </button>
          </form>
        </div>

        <div className="order-summary">
          <div className="summary-card">
            <h3>Order Summary</h3>
            
            <div className="order-items">
              {cartItems.map(item => (
                <div key={item.id} className="summary-item">
                  <div className="item-info">
                    <span className="item-name">{item.name}</span>
                    <span className="item-quantity">x{item.quantity}</span>
                  </div>
                  <span className="item-total">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="summary-calculations">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>$2.99</span>
              </div>
              <div className="summary-row">
                <span>Tax (8%):</span>
                <span>${(getTotalPrice() * 0.08).toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>${getFinalTotal()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;