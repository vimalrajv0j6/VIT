// src/components/Sidebar.jsx
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const Sidebar = ({ user }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();

  /* ================= MENU ITEMS ================= */
  const menuItems = [
    {
      path: '/dashboard',
      icon: '📊',
      label: 'Dashboard',
      roles: ['admin', 'doctor', 'reception']
    },
    {
      path: '/register-patient',
      icon: '👤',
      label: 'Patient Registration',
      roles: ['admin', 'reception']
    },
    {
      path: '/queue',
      icon: '📋',
      label: 'Queue Status',
      roles: ['admin', 'doctor', 'reception']
    },
    {
      path: '/doctors',
      icon: '👨‍⚕️',
      label: 'Doctors',
      roles: ['admin', 'reception']
    },
    {
      path: '/beds',
      icon: '🛏️',
      label: 'Bed Management',
      roles: ['admin']
    },
    {
      path: '/inventory',
      icon: '📦',
      label: 'Inventory',
      roles: ['admin']
    },
    {
      path: '/reports',
      icon: '📈',
      label: 'Reports',
      roles: ['admin']
    },
    {
      path: '/settings',
      icon: '⚙️',
      label: 'Settings',
      roles: ['admin']
    }
  ];

  /* ================= FILTER BY ROLE ================= */
  const filteredMenuItems = menuItems.filter(item =>
    item.roles.includes(user?.role || 'reception')
  );

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>

      {/* ===== HEADER ===== */}
      <div className="sidebar-header">
        <div className="hospital-logo">
          <span className="logo-icon">🏥</span>
          {!isCollapsed && <span className="logo-text">MediCare</span>}
        </div>
        <button
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? '▶' : '◀'}
        </button>
      </div>

      {/* ===== USER PROFILE ===== */}
      <div className="user-profile">
        <div className="avatar">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        {!isCollapsed && (
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        )}
      </div>

      {/* ===== MENU ===== */}
      <nav className="sidebar-menu">
        {filteredMenuItems.map((item, index) => (
          <NavLink
            key={index}
            to={item.path}
            className={({ isActive }) =>
              `menu-item ${isActive ? 'active' : ''} ${
                isCollapsed ? 'collapsed' : ''
              }`
            }
            title={isCollapsed ? item.label : ''}
          >
            <span className="menu-icon">{item.icon}</span>
            {!isCollapsed && <span className="menu-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* ===== FOOTER ===== */}
      <div className="sidebar-footer">
        <button
          className={`logout-btn ${isCollapsed ? 'collapsed' : ''}`}
          onClick={handleLogout}
          title="Logout"
        >
          <span className="logout-icon">🚪</span>
          {!isCollapsed && 'Logout'}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
