// src/pages/Dashboard.jsx - UPDATED WITH ALL STATS
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQueue } from '../context/QueueContext';
import { useBed } from '../context/BedContext';
import { useInventory } from '../context/InventoryContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { getDashboardStats, getQueuePredictions, doctors, clearAllData } = useQueue();
  const { getBedStats } = useBed();
  const { getInventoryStats } = useInventory();

  const stats = getDashboardStats();
  const predictions = getQueuePredictions();
  const bedStats = getBedStats();
  const inventoryStats = getInventoryStats();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetData = () => {
    if (window.confirm('⚠️ Reset all data to demo state?\nThis will clear all patients, queue, beds, and inventory.\nThis action cannot be undone.')) {
      clearAllData();
    }
  };

  const dashboardCards = [
    { 
      title: 'Patients in Queue', 
      value: stats.waitingPatients, 
      icon: '📋', 
      color: '#1976d2', 
      path: '/queue',
      subtitle: `${stats.inProgressPatients} in consultation`
    },
    { 
      title: 'Available Doctors', 
      value: stats.availableDoctors, 
      icon: '👨‍⚕️', 
      color: '#2e7d32', 
      path: '/doctors',
      subtitle: `${doctors.length} total doctors`
    },
    { 
      title: 'Beds Available', 
      value: `${bedStats.occupiedBeds}/${bedStats.totalBeds}`, 
      icon: '🛏️', 
      color: '#ed6c02', 
      path: '/beds',
      subtitle: `${bedStats.vacantBeds} vacant (${bedStats.occupancyRate}% occupied)`
    },
    { 
      title: 'Low Stock Items', 
      value: inventoryStats.lowStockItems, 
      icon: '⚠️', 
      color: '#d32f2f', 
      path: '/inventory',
      subtitle: `${inventoryStats.criticalItems} critical`
    },
  ];

  return (
    <div className="page-content">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Hospital Dashboard</h1>
            <p className="page-subtitle">Real-time monitoring and analytics</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '14px', color: '#7f8c8d' }}>
              Welcome, <strong>{user?.name}</strong> ({user?.role})
            </span>
            <button 
              className="btn btn-outline" 
              onClick={handleLogout}
              style={{ padding: '8px 15px' }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="cards-grid">
        {dashboardCards.map((card, index) => (
          <div 
            key={index} 
            className="card" 
            onClick={() => navigate(card.path)}
            style={{ 
              cursor: 'pointer', 
              borderTop: `4px solid ${card.color}`,
              transition: 'transform 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="card-value" style={{ color: card.color, fontSize: '32px', marginBottom: '5px' }}>
                  {card.value}
                </div>
                <div className="card-title" style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50' }}>
                  {card.title}
                </div>
                {card.subtitle && (
                  <div style={{ fontSize: '14px', color: '#7f8c8d', marginTop: '5px' }}>
                    {card.subtitle}
                  </div>
                )}
              </div>
              <div style={{ fontSize: '40px', color: card.color }}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats & Actions Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginTop: '20px' }}>
        {/* Left: Queue Predictions */}
        <div className="card">
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Queue Predictions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '5px' }}>Current Wait Time</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3498db' }}>{predictions.currentWait}</div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '5px' }}>Peak Hours</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#e74c3c' }}>{predictions.peakHour}</div>
            </div>
            <div>
              <div style={{ fontSize: '14px', color: '#7f8c8d', marginBottom: '5px' }}>Average Wait</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2ecc71' }}>{predictions.averageWait}</div>
            </div>
          </div>
        </div>

        {/* Right: Quick Actions */}
        <div className="card">
          <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/register-patient')}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Register New Patient
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => navigate('/queue')}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              View Queue Status
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => navigate('/beds')}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              Manage Beds
            </button>
            <button 
              className="btn btn-danger"
              onClick={handleResetData}
              style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
            >
              🔄 Reset All Data
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>System Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Data Status</div>
            <div style={{ fontSize: '16px', fontWeight: '500', color: '#2ecc71' }}>✅ All Data Persisted</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
              Refresh browser to test persistence
            </div>
          </div>
          <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Inventory Value</div>
            <div style={{ fontSize: '16px', fontWeight: '500', color: '#2c3e50' }}>₹{inventoryStats.totalValue}</div>
            <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
              {inventoryStats.totalItems} total items
            </div>
          </div>
          <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
            <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Bed Occupancy</div>
            <div style={{ fontSize: '16px', fontWeight: '500', color: bedStats.occupancyRate > 80 ? '#e74c3c' : '#2ecc71' }}>
              {bedStats.occupancyRate}%
            </div>
            <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
              {bedStats.occupiedBeds} of {bedStats.totalBeds} beds occupied
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;