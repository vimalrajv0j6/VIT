// src/pages/Dashboard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQueue } from '../context/QueueContext';
import { useBed } from '../context/BedContext';
import { useInventory } from '../context/InventoryContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // ✅ Queue context
  const {
    doctors = [],
    getDashboardStats,
    getQueuePredictions,
    clearAllData
  } = useQueue();

  // ✅ Bed & Inventory
  const { getBedStats } = useBed();
  const { getInventoryStats } = useInventory();

  // ✅ SAFE function calls
  const stats = typeof getDashboardStats === 'function'
    ? getDashboardStats()
    : {
        waitingPatients: 0,
        inProgressPatients: 0,
        availableDoctors: 0,
        emergencyPatients: 0
      };

  const predictions = typeof getQueuePredictions === 'function'
    ? getQueuePredictions()
    : {
        currentWait: 'No data',
        averageWait: 'No data',
        peakHour: 'No data'
      };

  const bedStats = getBedStats();
  const inventoryStats = getInventoryStats();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResetData = () => {
    if (
      window.confirm(
        '⚠️ Reset all demo data?\nThis will clear patients, queue, beds, inventory.\nContinue?'
      )
    ) {
      clearAllData();
    }
  };

  return (
    <div className="page-content">
      {/* HEADER */}
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">Hospital Dashboard</h1>
            <p className="page-subtitle">Real-time monitoring & analytics</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px' }}>
              Welcome, <strong>{user?.name}</strong> ({user?.role})
            </span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="cards-grid">
        <div className="card" onClick={() => navigate('/queue')}>
          <h3>Patients Waiting</h3>
          <h1>{stats.waitingPatients}</h1>
          <p>{stats.inProgressPatients} in consultation</p>
        </div>

        <div className="card" onClick={() => navigate('/doctors')}>
          <h3>Doctors Available</h3>
          <h1>{stats.availableDoctors}</h1>
          <p>{doctors.length} total doctors</p>
        </div>

        <div className="card" onClick={() => navigate('/beds')}>
          <h3>Bed Occupancy</h3>
          <h1>
            {bedStats.occupiedBeds}/{bedStats.totalBeds}
          </h1>
          <p>{bedStats.vacantBeds} beds vacant</p>
        </div>

        <div className="card" onClick={() => navigate('/inventory')}>
          <h3>Low Stock Items</h3>
          <h1>{inventoryStats.lowStockItems}</h1>
          <p>{inventoryStats.criticalItems} critical</p>
        </div>
      </div>

      {/* QUEUE PREDICTIONS */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3>Queue Predictions</h3>
        <div style={{ display: 'flex', gap: '40px' }}>
          <div>
            <p>Current Wait</p>
            <h2>{predictions.currentWait}</h2>
          </div>
          <div>
            <p>Average Wait</p>
            <h2>{predictions.averageWait}</h2>
          </div>
          <div>
            <p>Peak Hours</p>
            <h2>{predictions.peakHour}</h2>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3>Quick Actions</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/register-patient')}>
            Register Patient
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/queue')}>
            View Queue
          </button>
          <button className="btn btn-outline" onClick={() => navigate('/beds')}>
            Manage Beds
          </button>
          <button className="btn btn-danger" onClick={handleResetData}>
            Reset All Data
          </button>
        </div>
      </div>

      {/* SYSTEM STATUS */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3>System Status</h3>
        <p>✅ LocalStorage persistence enabled</p>
        <p>💊 Inventory Value: ₹{inventoryStats.totalValue}</p>
        <p>
          🛏️ Bed Occupancy: {bedStats.occupancyRate}%
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
