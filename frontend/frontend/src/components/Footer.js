import React from 'react';

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>🍽️ FoodieExpress</h4>
          <p>Your favorite food, delivered fast</p>
          <div className="social-links">
            <span>📱</span>
            <span>📧</span>
            <span>🌐</span>
          </div>
        </div>
        
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li>🏠 Home</li>
            <li>🏪 Restaurants</li>
            <li>📋 Orders</li>
            <li>❤️ Favorites</li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Support</h4>
          <ul>
            <li>📞 Contact Us</li>
            <li>❓ Help Center</li>
            <li>📄 Terms of Service</li>
            <li>🔒 Privacy Policy</li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h4>Contact Info</h4>
          <div className="contact-info">
            <p>📧 support@foodieexpress.com</p>
            <p>📞 1-800-FOODIE</p>
            <p>📍 123 Food Street, Taste City</p>
          </div>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2024 FoodieExpress. All rights reserved. | Made with ❤️ for food lovers</p>
      </div>
    </footer>
  );
};

export default Footer;