import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const RestaurantMenu = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);
  const [error, setError] = useState(null); // New state for error messages

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [restaurantResponse, menuItemsResponse] = await Promise.all([
          axios.get(`http://localhost:8080/api/restaurants/${id}`),
          axios.get(`http://localhost:8080/api/menu/restaurant/${id}`)
        ]);
        setRestaurant(restaurantResponse.data);
        setMenuItems(menuItemsResponse.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load restaurant data. Please try again later.');
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const addToCart = (menuItem) => {
    const globalCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = globalCart.find(item => item.id === menuItem.id);
    
    if (existingItem) {
      if (existingItem.quantity >= menuItem.stock) {
        setError(`Cannot add more "${menuItem.name}". Stock limit reached.`);
        return;
      }
      existingItem.quantity += 1;
    } else {
      globalCart.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        restaurantId: menuItem.restaurant.id,
        restaurantName: menuItem.restaurant.name
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(globalCart));
    window.dispatchEvent(new Event('cartUpdated'));
    setError(null);
    alert('Item added to cart!');
  };

  const addToCartOld = (menuItem) => {
    // Check if the item is already in the cart and has stock
    const existingItem = cart.find(item => item.menuItemId === menuItem.id);
    const availableStock = menuItem.stock;

    if (existingItem) {
      if (existingItem.quantity >= availableStock) {
        // Prevent adding more than available stock
        setError(`Cannot add more "${menuItem.name}". Stock limit reached.`);
        return;
      }
      setCart(cart.map(item =>
        item.menuItemId === menuItem.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { menuItemId: menuItem.id, quantity: 1, name: menuItem.name, price: menuItem.price }]);
    }
    setError(null); // Clear any previous errors
  };

  const removeFromCart = (menuItemId) => {
    setCart(cart.filter(item => item.menuItemId !== menuItemId));
    setError(null);
  };

  const updateQuantity = (menuItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(menuItemId);
    } else {
      const updatedCart = cart.map(item =>
        item.menuItemId === menuItemId
          ? { ...item, quantity }
          : item
      );
      setCart(updatedCart);
    }
    setError(null);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      setError('Please add items to your cart before placing an order.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setError('Please provide a delivery address.');
      return;
    }

    setOrderLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You are not logged in. Please log in to place an order.');
        setOrderLoading(false);
        return;
      }

      const orderData = {
        items: cart.map(item => ({ menuItemId: item.menuItemId, quantity: item.quantity })),
        deliveryAddress
      };

      await axios.post('http://localhost:8080/api/orders', orderData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Clear cart and form fields on success
      setCart([]);
      setDeliveryAddress('');
      alert('Order placed successfully!');
    } catch (err) {
      console.error('Error placing order:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('An unexpected error occurred while placing your order. Please try again.');
      }
    } finally {
      setOrderLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  // Render an error message if there's an issue with initial data fetching
  if (error && !cart.length) {
    return <div className="error-message">Error: {error}</div>;
  }

  return (
    <div className="restaurant-menu-container">
      {restaurant && (
        <div className="restaurant-header">
          <h2>{restaurant.name}</h2>
          <p>{restaurant.address}</p>
        </div>
      )}

      <div className="menu-and-cart">
        <div className="menu-section">
          <h3>Menu</h3>
          {error && <div className="error-message">{error}</div>}
          <div className="menu-items">
            {menuItems.map(item => (
              <div key={item.id} className="menu-item">
                <h4>{item.name}</h4>
                <p>{item.description}</p>
                <p className="price">${item.price}</p>
                <p className="stock">Stock: {item.stock}</p>
                <div className="menu-item-actions">
                  <button
                    onClick={() => addToCart(item)}
                    disabled={item.stock <= 0}
                    className="add-to-cart-btn"
                  >
                    {item.stock <= 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                  </button>
                  <button
                    onClick={() => addToCartOld(item)}
                    disabled={item.stock <= 0}
                    className="add-to-order-btn"
                  >
                    {item.stock <= 0 ? 'Out of Stock' : '➕ Add to Order'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cart-section">
          <h3>Cart</h3>
          {error && cart.length > 0 && <div className="error-message">{error}</div>}
          {cart.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            <>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.menuItemId} className="cart-item">
                    <span>{item.name}</span>
                    <div className="quantity-controls">
                      <button onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}>-</button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                        disabled={
                          menuItems.find(menuItem => menuItem.id === item.menuItemId)?.stock <= item.quantity
                        }
                      >+</button>
                    </div>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => removeFromCart(item.menuItemId)} className="remove-btn">Remove</button>
                  </div>
                ))}
              </div>
              <div className="cart-total">
                <strong>Total: ${getTotalPrice()}</strong>
              </div>
              <div className="delivery-address">
                <label>Delivery Address:</label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your delivery address"
                  required
                />
              </div>
              <button
                onClick={placeOrder}
                disabled={orderLoading}
                className="place-order-btn"
              >
                {orderLoading ? 'Placing Order...' : 'Place Order'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantMenu;