import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const RestaurantsList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredRestaurants, setFilteredRestaurants] = useState([]);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  useEffect(() => {
    filterRestaurants();
  }, [searchTerm, restaurants]);

  const fetchRestaurants = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/restaurants');
      setRestaurants(response.data);
      setFilteredRestaurants(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setLoading(false);
    }
  };

  const filterRestaurants = () => {
    if (searchTerm.trim()) {
      const filtered = restaurants.filter(restaurant =>
        restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        restaurant.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredRestaurants(filtered);
    } else {
      setFilteredRestaurants(restaurants);
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <div className="restaurants-page">
      <div className="page-header">
        <h1>🏪 All Restaurants</h1>
        <div className="search-section">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="restaurants-container">
        {filteredRestaurants.length === 0 ? (
          <div className="empty-state">
            <p>No restaurants found</p>
          </div>
        ) : (
          <div className="restaurants-grid">
            {filteredRestaurants.map(restaurant => (
              <div key={restaurant.id} className="restaurant-card">
                <div className="restaurant-image">
                  <span className="restaurant-icon">🍽️</span>
                </div>
                <div className="restaurant-info">
                  <h3>{restaurant.name}</h3>
                  <p className="restaurant-address">📍 {restaurant.address}</p>
                  <div className="restaurant-meta">
                    <span className="rating">⭐ 4.5</span>
                    <span className="delivery-time">🕒 25-30 min</span>
                  </div>
                </div>
                <div className="restaurant-actions">
                  <Link to={`/customer/restaurant/${restaurant.id}`} className="view-menu-btn">
                    View Menu
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantsList;