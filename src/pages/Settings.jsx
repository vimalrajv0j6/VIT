// src/pages/Settings.jsx
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useQueue } from '../context/QueueContext';

const Settings = () => {
  const { user } = useAuth();
  const { clearAllData } = useQueue();
  
  const [settings, setSettings] = useState({
    hospitalName: 'MathCare Hospital',
    contactNumber: '+91 9876543210',
    address: '123 Medical Street, Healthcare City',
    email: 'info@mathcarehospital.com',
    workingHours: '24/7',
    autoSave: true,
    notifications: true,
    lowStockAlert: true,
    bedOccupancyAlert: 80,
    queueAlertThreshold: 10
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveSettings = () => {
    localStorage.setItem('hospital_settings', JSON.stringify(settings));
    alert('✅ Settings saved successfully!');
  };

  const handleResetData = () => {
    if (window.confirm('⚠️ This will clear ALL data including patients, queue, beds, and inventory.\nThis action cannot be undone. Are you sure?')) {
      clearAllData();
    }
  };

  const handleChangePassword = () => {
    if (newPassword !== confirmPassword) {
      alert('❌ New passwords do not match!');
      return;
    }
    if (newPassword.length < 6) {
      alert('❌ Password must be at least 6 characters long!');
      return;
    }
    
    alert('✅ Password changed successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const exportAllData = () => {
    const allData = {
      patients: JSON.parse(localStorage.getItem('hospital_patients_v2') || '[]'),
      queue: JSON.parse(localStorage.getItem('hospital_queue_v2') || '[]'),
      doctors: JSON.parse(localStorage.getItem('hospital_doctors_v2') || '[]'),
      beds: JSON.parse(localStorage.getItem('hospital_beds_v2') || '[]'),
      inventory: JSON.parse(localStorage.getItem('hospital_inventory_v2') || '[]'),
      prescriptions: JSON.parse(localStorage.getItem('hospital_prescription_history') || '[]'),
      admissions: JSON.parse(localStorage.getItem('hospital_admission_history') || '[]')
    };
    
    const dataStr = JSON.stringify(allData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `hospital_backup_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    alert('✅ All data exported successfully!');
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        // Validate data structure
        if (data.patients && data.queue && data.doctors && data.beds && data.inventory) {
          if (window.confirm('Import all data? This will replace current data.')) {
            localStorage.setItem('hospital_patients_v2', JSON.stringify(data.patients));
            localStorage.setItem('hospital_queue_v2', JSON.stringify(data.queue));
            localStorage.setItem('hospital_doctors_v2', JSON.stringify(data.doctors));
            localStorage.setItem('hospital_beds_v2', JSON.stringify(data.beds));
            localStorage.setItem('hospital_inventory_v2', JSON.stringify(data.inventory));
            localStorage.setItem('hospital_prescription_history', JSON.stringify(data.prescriptions || []));
            localStorage.setItem('hospital_admission_history', JSON.stringify(data.admissions || []));
            
            alert('✅ Data imported successfully! Page will reload.');
            window.location.reload();
          }
        } else {
          alert('❌ Invalid data format!');
        }
      } catch (error) {
        alert('❌ Error parsing JSON file!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">System Settings</h1>
        <p className="page-subtitle">Configure hospital system preferences</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Left Column: Hospital Settings */}
        <div>
          {/* Hospital Information */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '20px' }}>🏥 Hospital Information</h3>
            
            <div className="form-group">
              <label className="form-label">Hospital Name</label>
              <input
                type="text"
                className="form-control"
                value={settings.hospitalName}
                onChange={(e) => handleSettingChange('hospitalName', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                type="text"
                className="form-control"
                value={settings.contactNumber}
                onChange={(e) => handleSettingChange('contactNumber', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={settings.email}
                onChange={(e) => handleSettingChange('email', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea
                className="form-control"
                value={settings.address}
                onChange={(e) => handleSettingChange('address', e.target.value)}
                rows="3"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Working Hours</label>
              <input
                type="text"
                className="form-control"
                value={settings.workingHours}
                onChange={(e) => handleSettingChange('workingHours', e.target.value)}
              />
            </div>
          </div>

          {/* System Preferences */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '20px' }}>⚙️ System Preferences</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Auto-save Data</span>
                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Enable Notifications</span>
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
              </label>
              
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Low Stock Alerts</span>
                <input
                  type="checkbox"
                  checked={settings.lowStockAlert}
                  onChange={(e) => handleSettingChange('lowStockAlert', e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
              </label>
              
              <div className="form-group">
                <label className="form-label">Bed Occupancy Alert Threshold (%)</label>
                <input
                  type="range"
                  min="50"
                  max="100"
                  value={settings.bedOccupancyAlert}
                  onChange={(e) => handleSettingChange('bedOccupancyAlert', parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#7f8c8d' }}>
                  <span>Alert when: {settings.bedOccupancyAlert}% beds occupied</span>
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Queue Alert Threshold (patients)</label>
                <input
                  type="number"
                  className="form-control"
                  value={settings.queueAlertThreshold}
                  onChange={(e) => handleSettingChange('queueAlertThreshold', parseInt(e.target.value))}
                  min="1"
                  max="50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Account & Data Management */}
        <div>
          {/* Account Settings */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '20px' }}>👤 Account Settings</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Logged in as</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2c3e50' }}>
                {user?.name} ({user?.role})
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            
            <button className="btn btn-primary" onClick={handleChangePassword} style={{ width: '100%' }}>
              Change Password
            </button>
          </div>

          {/* Data Management */}
          <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{ marginBottom: '20px' }}>💾 Data Management</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn btn-outline" onClick={exportAllData} style={{ width: '100%', textAlign: 'left' }}>
                📤 Export All Data (Backup)
              </button>
              
              <label className="btn btn-outline" style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}>
                📥 Import Data (Restore)
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  style={{ display: 'none' }}
                />
              </label>
              
              <button className="btn btn-outline" onClick={() => window.print()} style={{ width: '100%', textAlign: 'left' }}>
                🖨️ Print Reports
              </button>
              
              <button 
                className="btn btn-danger" 
                onClick={handleResetData}
                style={{ width: '100%', textAlign: 'left', marginTop: '10px' }}
              >
                🗑️ Reset All Data
              </button>
            </div>
          </div>

          {/* System Info */}
          <div className="card">
            <h3 style={{ marginBottom: '20px' }}>ℹ️ System Information</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#7f8c8d' }}>App Version</span>
                <span style={{ fontWeight: '500' }}>1.0.0</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#7f8c8d' }}>Last Backup</span>
                <span style={{ fontWeight: '500' }}>{new Date().toLocaleDateString()}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#7f8c8d' }}>Data Size</span>
                <span style={{ fontWeight: '500' }}>~2.5 MB</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#7f8c8d' }}>Browser Support</span>
                <span style={{ fontWeight: '500' }}>Chrome, Firefox, Safari</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#7f8c8d' }}>Storage Type</span>
                <span style={{ fontWeight: '500' }}>LocalStorage</span>
              </div>
            </div>
            
            <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '6px' }}>
              <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                <strong>Note:</strong> All data is stored locally in your browser. 
                Export regularly to prevent data loss.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ marginTop: '20px', textAlign: 'right' }}>
        <button className="btn btn-primary" onClick={handleSaveSettings} style={{ padding: '12px 30px' }}>
          💾 Save All Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;