import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = ({ user, logout }) => {
  return (
    <nav className="navbar">
      {/* Brand logo/text that links to the home page */}
      <div className="nav-brand">
        <Link to="/">Food Ordering App</Link>
      </div>

      <div className="nav-links">
        {user ? (
          // Links and buttons for an authenticated user
          <>
            <span className="welcome-message">Welcome, {user.name}!</span>
            <Link to="/">Home</Link>
            
            {/* Conditional links based on user's role */}
            {user.role === 'CUSTOMER' && (
              <Link to="/orders">My Orders</Link>
            )}
            {user.role === 'RESTAURANT_OWNER' && (
              <Link to="/dashboard">Dashboard</Link>
            )}
            
            {/* Logout button */}
            <button onClick={logout} className="logout-btn">
              Logout
            </button>
          </>
        ) : (
          // Links for an unauthenticated user
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;