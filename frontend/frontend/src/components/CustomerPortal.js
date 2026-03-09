import React, { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import RestaurantMenu from './RestaurantMenu';
import OrderHistory from './OrderHistory';
import RestaurantsList from './RestaurantsList';
import Cart from './Cart';
import Checkout from './Checkout';
import Footer from './Footer';
import Pagination from './Pagination';

const CustomerPortal = ({ user, logout }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [orders, setOrders] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [profile, setProfile] = useState(user);
  const [editingProfile, setEditingProfile] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    orderStatus: '',
    favoriteSort: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 6
  });

  useEffect(() => {
    fetchRestaurants();
    fetchMenuItems();
    fetchRecentOrders();
    loadFavorites();
    updateCartCount();
  }, []);

  useEffect(() => {
    const handleCartUpdate = () => updateCartCount();
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.reduce((total, item) => total + item.quantity, 0));
  };

  const fetchRecentOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/orders/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const loadFavorites = () => {
    const savedFavorites = localStorage.getItem(`favorites_${user.email}`);
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  };

  const toggleFavorite = (restaurant) => {
    const newFavorites = favorites.find(fav => fav.id === restaurant.id)
      ? favorites.filter(fav => fav.id !== restaurant.id)
      : [...favorites, restaurant];
    setFavorites(newFavorites);
    localStorage.setItem(`favorites_${user.email}`, JSON.stringify(newFavorites));
  };

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/restaurants');
      setRestaurants(response.data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/menu');
      setMenuItems(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      try {
        const response = await axios.get(`http://localhost:8080/api/menu/search?keyword=${searchTerm}`);
        setMenuItems(response.data);
      } catch (error) {
        console.error('Error searching menu items:', error);
      }
    } else {
      fetchMenuItems();
    }
  };

  const addToCart = (menuItem) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === menuItem.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        restaurantId: menuItem.restaurant.id,
        restaurantName: menuItem.restaurant.name
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    window.dispatchEvent(new Event('cartUpdated'));
    alert('Item added to cart!');
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    try {
      // Mock profile update
      localStorage.setItem('user', JSON.stringify(profile));
      setEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile');
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <div className="customer-portal">
      <div className="portal-header">
        <h1>Welcome, {user.name}!</h1>
        <div className="portal-nav">
          <button 
            className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            🏠 Home
          </button>
          <Link to="/customer/restaurants" className="nav-btn">
            🏪 Restaurants
          </Link>
          <Link to="/customer/cart" className="nav-btn cart-nav">
            🛒 Cart {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
          <button 
            className={`nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 My Orders
          </button>
          <button 
            className={`nav-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            ❤️ Favorites
          </button>
          <button 
            className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            👤 Profile
          </button>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      <Routes>
        <Route path="/restaurants" element={<RestaurantsList />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/restaurant/:id" element={<RestaurantMenu />} />
        <Route path="/*" element={
          <div className="customer-content">
            {activeTab === 'home' && (
              <div className="customer-home">
                <div className="welcome-section">
                  <div className="welcome-card">
                    <h2>🍽️ Hungry? Let's find something delicious!</h2>
                    <p>Discover amazing restaurants and order your favorite meals</p>
                  </div>
                </div>

                <div className="quick-stats">
                  <div className="quick-stat">
                    <span className="stat-icon">📊</span>
                    <div>
                      <h4>Total Orders</h4>
                      <p>{orders.length}</p>
                    </div>
                  </div>
                  <div className="quick-stat">
                    <span className="stat-icon">❤️</span>
                    <div>
                      <h4>Favorites</h4>
                      <p>{favorites.length}</p>
                    </div>
                  </div>
                  <div className="quick-stat">
                    <span className="stat-icon">🏪</span>
                    <div>
                      <h4>Restaurants</h4>
                      <p>{restaurants.length}</p>
                    </div>
                  </div>
                </div>

                <div className="search-section">
                  <h2>🔍 Search Food</h2>
                  <div className="search-bar">
                    <input
                      type="text"
                      placeholder="Search for food items..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    />
                    <button onClick={handleSearch}>🔍 Search</button>
                  </div>
                </div>

                <div className="restaurants-section">
                  <div className="section-header">
                    <h2>🏪 Featured Restaurants</h2>
                    <div className="filter-controls">
                      <select 
                        value={filters.category} 
                        onChange={(e) => setFilters({...filters, category: e.target.value})}
                        className="filter-select"
                      >
                        <option value="">All Categories</option>
                        <option value="pizza">Pizza</option>
                        <option value="burger">Burger</option>
                        <option value="chinese">Chinese</option>
                        <option value="indian">Indian</option>
                      </select>
                      <select 
                        value={filters.priceRange} 
                        onChange={(e) => setFilters({...filters, priceRange: e.target.value})}
                        className="filter-select"
                      >
                        <option value="">All Prices</option>
                        <option value="low">$ (Under $15)</option>
                        <option value="medium">$$ ($15-30)</option>
                        <option value="high">$$$ (Above $30)</option>
                      </select>
                    </div>
                    <Link to="/customer/restaurants" className="view-all-btn">View All</Link>
                  </div>
                  <div className="restaurants-grid">
                    {restaurants.slice((pagination.currentPage - 1) * pagination.itemsPerPage, pagination.currentPage * pagination.itemsPerPage).map(restaurant => (
                      <div key={restaurant.id} className="restaurant-card">
                        <div className="restaurant-header">
                          <h3>{restaurant.name}</h3>
                          <button 
                            className={`favorite-btn ${favorites.find(fav => fav.id === restaurant.id) ? 'favorited' : ''}`}
                            onClick={() => toggleFavorite(restaurant)}
                          >
                            {favorites.find(fav => fav.id === restaurant.id) ? '❤️' : '🤍'}
                          </button>
                        </div>
                        <p>📍 {restaurant.address}</p>
                        <div className="restaurant-actions">
                          <Link to={`/customer/restaurant/${restaurant.id}`} className="view-menu-btn">
                            🍽️ View Menu
                          </Link>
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

                <div className="menu-items-section">
                  <h2>⭐ Featured Items</h2>
                  <div className="menu-items-grid">
                    {menuItems.slice(0, 6).map(item => (
                      <div key={item.id} className="menu-item-card">
                        <h4>{item.name}</h4>
                        <p>{item.description}</p>
                        <p className="price">💰 ${item.price}</p>
                        <p className="restaurant">🏪 {item.restaurant.name}</p>
                        <p className="stock">📦 Stock: {item.stock}</p>
                        <button 
                          onClick={() => addToCart(item)}
                          disabled={item.stock <= 0}
                          className="add-to-cart-btn"
                        >
                          {item.stock <= 0 ? 'Out of Stock' : '🛒 Add to Cart'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="orders-section">
                <div className="section-header">
                  <h2>📋 My Orders</h2>
                  <div className="filter-controls">
                    <select 
                      value={filters.orderStatus} 
                      onChange={(e) => setFilters({...filters, orderStatus: e.target.value})}
                      className="filter-select"
                    >
                      <option value="">All Orders</option>
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="READY">Ready</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                </div>
                <OrderHistory />
              </div>
            )}
            
            {activeTab === 'favorites' && (
              <div className="favorites-section">
                <div className="section-header">
                  <h2>❤️ Your Favorite Restaurants</h2>
                  <div className="filter-controls">
                    <select 
                      value={filters.favoriteSort} 
                      onChange={(e) => setFilters({...filters, favoriteSort: e.target.value})}
                      className="filter-select"
                    >
                      <option value="">Sort By</option>
                      <option value="recent">Recently Added</option>
                      <option value="name">Name A-Z</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>
                </div>
                {favorites.length === 0 ? (
                  <div className="empty-state">
                    <p>No favorites yet. Start exploring restaurants!</p>
                  </div>
                ) : (
                  <div className="restaurants-grid">
                    {favorites.map(restaurant => (
                      <div key={restaurant.id} className="restaurant-card">
                        <div className="restaurant-header">
                          <h3>{restaurant.name}</h3>
                          <button 
                            className="favorite-btn favorited"
                            onClick={() => toggleFavorite(restaurant)}
                          >
                            ❤️
                          </button>
                        </div>
                        <p>📍 {restaurant.address}</p>
                        <Link to={`/customer/restaurant/${restaurant.id}`} className="view-menu-btn">
                          🍽️ View Menu
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="profile-section">
                <div className="profile-card">
                  <div className="profile-header">
                    <h2>👤 My Profile</h2>
                    <button 
                      onClick={() => setEditingProfile(!editingProfile)}
                      className="edit-profile-btn"
                    >
                      {editingProfile ? 'Cancel' : '✏️ Edit'}
                    </button>
                  </div>
                  
                  {editingProfile ? (
                    <form onSubmit={updateProfile} className="profile-form">
                      <div className="form-group">
                        <label>Name:</label>
                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile({...profile, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Email:</label>
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) => setProfile({...profile, email: e.target.value})}
                          required
                        />
                      </div>
                      <div className="form-actions">
                        <button type="submit" className="save-btn">💾 Save Changes</button>
                      </div>
                    </form>
                  ) : (
                    <div className="profile-info">
                      <div className="info-item">
                        <label>Name:</label>
                        <span>{profile.name}</span>
                      </div>
                      <div className="info-item">
                        <label>Email:</label>
                        <span>{profile.email}</span>
                      </div>
                      <div className="info-item">
                        <label>Member Since:</label>
                        <span>Today</span>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="profile-stats">
                  <h3>📊 Your Statistics</h3>
                  <div className="stats-grid">
                    <div className="stat-item">
                      <span className="stat-number">{orders.length}</span>
                      <span className="stat-label">Total Orders</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-number">{favorites.length}</span>
                      <span className="stat-label">Favorite Restaurants</span>
                    </div>
                  </div>
                </div>

                <div className="profile-orders">
                  <h3>📋 Recent Orders</h3>
                  {orders.length === 0 ? (
                    <div className="empty-state">
                      <p>No orders yet</p>
                    </div>
                  ) : (
                    <div className="orders-list">
                      {orders.slice(0, 5).map(order => (
                        <div key={order.id} className="order-summary-card">
                          <div className="order-info">
                            <h4>Order #{order.id}</h4>
                            <p>{order.restaurant.name}</p>
                            <p className="order-date">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="order-meta">
                            <span className={`status-badge status-${order.status.toLowerCase()}`}>
                              {order.status}
                            </span>
                            <span className="order-total">${order.totalPrice}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        } />
      </Routes>
    </div>
  );
};

export default CustomerPortal;