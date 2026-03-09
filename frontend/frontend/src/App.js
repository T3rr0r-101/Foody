import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import CustomerPortal from './components/CustomerPortal';
import RestaurantPortal from './components/RestaurantPortal';
import AdminPortal from './components/AdminPortal';
import ErrorBoundary from './components/ErrorBoundary';
import Footer from './components/Footer';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const getDefaultRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'CUSTOMER': return '/customer';
      case 'RESTAURANT_OWNER': return '/restaurant';
      case 'ADMIN': return '/admin';
      default: return '/login';
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={!user ? <Login onLogin={login} /> : <Navigate to={getDefaultRoute()} />} />
            <Route path="/register" element={!user ? <Register onLogin={login} /> : <Navigate to={getDefaultRoute()} />} />
            <Route path="/" element={<Navigate to={getDefaultRoute()} />} />
            
            {/* Customer Portal */}
            <Route path="/customer/*" element={
              user && user.role === 'CUSTOMER' ? 
                <CustomerPortal user={user} logout={logout} /> : 
                <Navigate to="/login" />
            } />
            
            {/* Restaurant Portal */}
            <Route path="/restaurant/*" element={
              user && user.role === 'RESTAURANT_OWNER' ? 
                <RestaurantPortal user={user} logout={logout} /> : 
                <Navigate to="/login" />
            } />
            
            {/* Admin Portal */}
            <Route path="/admin/*" element={
              user && user.role === 'ADMIN' ? 
                <AdminPortal user={user} logout={logout} /> : 
                <Navigate to="/login" />
            } />
          </Routes>
          <Footer />
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;