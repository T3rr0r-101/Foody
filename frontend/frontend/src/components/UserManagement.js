import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'CUSTOMER'
  });

  useEffect(() => {
    // Mock users data since we don't have a backend endpoint
    const mockUsers = [
      { id: 1, name: 'Demo Customer', email: 'customer@example.com', role: 'CUSTOMER', status: 'Active' },
      { id: 2, name: 'Pizza Palace Owner', email: 'owner1@example.com', role: 'RESTAURANT_OWNER', status: 'Active' },
      { id: 3, name: 'Burger Barn Owner', email: 'owner2@example.com', role: 'RESTAURANT_OWNER', status: 'Active' },
      { id: 4, name: 'Admin User', email: 'admin@example.com', role: 'ADMIN', status: 'Active' }
    ];
    setUsers(mockUsers);
    setLoading(false);
  }, []);

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      // Mock adding user
      const newUserWithId = {
        ...newUser,
        id: users.length + 1,
        status: 'Active'
      };
      setUsers([...users, newUserWithId]);
      setNewUser({ name: '', email: '', password: '', role: 'CUSTOMER' });
      setShowAddUser(false);
      alert('User added successfully!');
    } catch (error) {
      console.error('Error adding user:', error);
      alert('Error adding user');
    }
  };

  const toggleUserStatus = (userId) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'Active' ? 'Suspended' : 'Active' }
        : user
    ));
  };

  const deleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  if (loading) {
    return <div className="loading">Loading</div>;
  }

  return (
    <div className="user-management">
      <div className="section-header">
        <h3>👥 User Management</h3>
        <button 
          onClick={() => setShowAddUser(true)} 
          className="add-btn"
        >
          ➕ Add New User
        </button>
      </div>

      {showAddUser && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h4>Add New User</h4>
              <button 
                onClick={() => setShowAddUser(false)}
                className="close-btn"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddUser} className="add-user-form">
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email:</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password:</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role:</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="RESTAURANT_OWNER">Restaurant Owner</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="save-btn">Add User</button>
                <button 
                  type="button" 
                  onClick={() => setShowAddUser(false)}
                  className="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="user-stats">
        <div className="user-stat">
          <span className="stat-label">Total Users:</span>
          <span className="stat-value">{users.length}</span>
        </div>
        <div className="user-stat">
          <span className="stat-label">Customers:</span>
          <span className="stat-value">{users.filter(u => u.role === 'CUSTOMER').length}</span>
        </div>
        <div className="user-stat">
          <span className="stat-label">Restaurant Owners:</span>
          <span className="stat-value">{users.filter(u => u.role === 'RESTAURANT_OWNER').length}</span>
        </div>
        <div className="user-stat">
          <span className="stat-label">Admins:</span>
          <span className="stat-value">{users.filter(u => u.role === 'ADMIN').length}</span>
        </div>
      </div>

      <div className="users-table">
        <div className="table-header">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Actions</span>
        </div>
        {users.map(user => (
          <div key={user.id} className="table-row">
            <span>{user.name}</span>
            <span>{user.email}</span>
            <span className={`role-badge ${user.role.toLowerCase()}`}>
              {user.role.replace('_', ' ')}
            </span>
            <span className={`status ${user.status.toLowerCase()}`}>
              {user.status}
            </span>
            <div className="row-actions">
              <button 
                onClick={() => toggleUserStatus(user.id)}
                className={user.status === 'Active' ? 'suspend-btn' : 'activate-btn'}
              >
                {user.status === 'Active' ? 'Suspend' : 'Activate'}
              </button>
              <button 
                onClick={() => deleteUser(user.id)}
                className="delete-btn"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserManagement;