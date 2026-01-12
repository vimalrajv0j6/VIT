// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Navbar = ({ user }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState([]);
  const location = useLocation();

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // Mock notifications
  useEffect(() => {
    const mockNotifications = [
      { id: 1, message: 'Patient #123 is waiting', time: '5 min ago', type: 'queue' },
      { id: 2, message: 'Bed #205 is now available', time: '10 min ago', type: 'bed' },
      { id: 3, message: 'Medicine stock is low', time: '1 hour ago', type: 'inventory' },
    ];
    setNotifications(mockNotifications);
  }, []);

  // Get page title from pathname
  const getPageTitle = () => {
    const path = location.pathname;
    const titles = {
      '/dashboard': 'Dashboard',
      '/register-patient': 'Patient Registration',
      '/queue': 'Queue Management',
      '/doctors': 'Doctors',
      '/beds': 'Bed Management',
      '/inventory': 'Inventory',
      '/reports': 'Reports',
      '/settings': 'Settings',
    };
    return titles[path] || 'Hospital Management System';
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <nav className="navbar">
      {/* Left Section: Page Title */}
      <div className="nav-left">
        <h1 className="page-title">{getPageTitle()}</h1>
        <div className="date-time">
          <span className="date">{formatDate(currentTime)}</span>
          <span className="time">{formatTime(currentTime)}</span>
        </div>
      </div>

      {/* Right Section: Actions & User */}
      <div className="nav-right">
        {/* Notifications */}
        <div className="notifications">
          <button className="notification-btn">
            <span className="notification-icon">🔔</span>
            {notifications.length > 0 && (
              <span className="notification-badge">{notifications.length}</span>
            )}
          </button>
          
          {/* Notification Dropdown */}
          <div className="notification-dropdown">
            <div className="notification-header">
              <h3>Notifications</h3>
              <span className="notification-count">{notifications.length} new</span>
            </div>
            <div className="notification-list">
              {notifications.map(notif => (
                <div key={notif.id} className="notification-item">
                  <div className="notification-message">{notif.message}</div>
                  <div className="notification-time">{notif.time}</div>
                </div>
              ))}
            </div>
            <div className="notification-footer">
              <button className="view-all-btn">View All Notifications</button>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-label">Queue:</span>
            <span className="stat-value">12</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Beds:</span>
            <span className="stat-value">24/120</span>
          </div>
        </div>

        {/* User Profile */}
        <div className="user-menu">
          <div className="user-avatar">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.name || 'User'}</div>
            <div className="user-role">{user?.role || 'Staff'}</div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;