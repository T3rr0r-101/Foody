import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [restaurantsResponse, menuItemsResponse] = await Promise.all([
          axios.get('http://localhost:8080/api/restaurants'),
          axios.get('http://localhost:8080/api/menu'),
        ]);
        setRestaurants(restaurantsResponse.data);
        setMenuItems(menuItemsResponse.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching initial data:', err);
        setError('Failed to fetch data. Please try again later.');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    try {
      if (searchTerm.trim()) {
        const response = await axios.get(`http://localhost:8080/api/menu/search?keyword=${searchTerm}`);
        setMenuItems(response.data);
      } else {
        const response = await axios.get('http://localhost:8080/api/menu');
        setMenuItems(response.data);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error searching menu items:', err);
      setError('Failed to perform search. Please try a different keyword.');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="home-container">
      <div className="search-section">
        <h2>Search Food</h2>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search for food items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch}>Search</button>
        </div>
      </div>

      <div className="restaurants-section">
        <h2>Restaurants</h2>
        <div className="restaurants-grid">
          {restaurants.map(restaurant => (
            <div key={restaurant.id} className="restaurant-card">
              <h3>{restaurant.name}</h3>
              <p>{restaurant.address}</p>
              <Link to={`/restaurant/${restaurant.id}`} className="view-menu-btn">
                View Menu
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="menu-items-section">
        <h2>Featured Items</h2>
        <div className="menu-items-grid">
          {menuItems.map(item => (
            <div key={item.id} className="menu-item-card">
              <h4>{item.name}</h4>
              <p>{item.description}</p>
              <p className="price">${item.price}</p>
              <p className="restaurant">From: {item.restaurant.name}</p>
              <p className="stock">Stock: {item.stock}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;