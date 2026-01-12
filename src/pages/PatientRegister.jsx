// src/pages/PatientRegister.jsx - UPDATED
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';

const PatientRegister = () => {
  const navigate = useNavigate();
  const { registerPatient } = useQueue();
  
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    contact: '',
    emergencyContact: '',
    address: '',
    reason: '',
    priority: 'normal',
    bloodGroup: '',
    allergies: '',
    previousHistory: ''
  });

  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedToken, setGeneratedToken] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Register patient and get token
    const token = registerPatient(formData);
    setGeneratedToken(token);
    setShowSuccess(true);
    
    // Reset form
    setFormData({
      name: '',
      age: '',
      gender: '',
      contact: '',
      emergencyContact: '',
      address: '',
      reason: '',
      priority: 'normal',
      bloodGroup: '',
      allergies: '',
      previousHistory: ''
    });

    // Auto hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  const quickRegister = () => {
    const dummyData = {
      name: 'New Patient',
      age: '30',
      gender: 'Male',
      contact: '9876543210',
      emergencyContact: '8765432109',
      address: 'Sample Address',
      reason: 'General Checkup',
      priority: 'normal',
      bloodGroup: 'O+',
      allergies: 'None',
      previousHistory: 'None'
    };
    
    setFormData(dummyData);
    
    setTimeout(() => {
      const token = registerPatient(dummyData);
      setGeneratedToken(token);
      setShowSuccess(true);
      
      setTimeout(() => {
        setShowSuccess(false);
      }, 5000);
    }, 100);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Patient Registration</h1>
        <p className="page-subtitle">Register new patients and add them to the queue</p>
      </div>

      {showSuccess && (
        <div className="card" style={{ 
          backgroundColor: '#d4edda', 
          borderColor: '#c3e6cb',
          color: '#155724'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ margin: 0 }}>✅ Registration Successful!</h3>
              <p style={{ margin: '5px 0 0 0' }}>
                Patient Token: <strong>{generatedToken}</strong> | Redirected to Queue
              </p>
            </div>
            <button 
              className="btn btn-outline"
              onClick={() => navigate('/queue')}
            >
              View Queue
            </button>
          </div>
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            
            {/* Personal Details */}
            <div>
              <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Personal Details</h3>
              
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter patient's full name"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input
                    type="number"
                    name="age"
                    className="form-control"
                    value={formData.age}
                    onChange={handleChange}
                    required
                    min="0"
                    max="120"
                    placeholder="Age"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Gender *</label>
                  <select
                    name="gender"
                    className="form-control"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Contact Number *</label>
                <input
                  type="tel"
                  name="contact"
                  className="form-control"
                  value={formData.contact}
                  onChange={handleChange}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Emergency Contact *</label>
                <input
                  type="tel"
                  name="emergencyContact"
                  className="form-control"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                  required
                  placeholder="Emergency contact number"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea
                  name="address"
                  className="form-control"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Patient's address"
                />
              </div>
            </div>

            {/* Medical Details */}
            <div>
              <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Medical Details</h3>
              
              <div className="form-group">
                <label className="form-label">Reason for Visit *</label>
                <textarea
                  name="reason"
                  className="form-control"
                  value={formData.reason}
                  onChange={handleChange}
                  required
                  rows="3"
                  placeholder="Describe symptoms/reason for visit"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Priority *</label>
                <div style={{ display: 'flex', gap: '15px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input
                      type="radio"
                      name="priority"
                      value="normal"
                      checked={formData.priority === 'normal'}
                      onChange={handleChange}
                    />
                    <span>Normal</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input
                      type="radio"
                      name="priority"
                      value="emergency"
                      checked={formData.priority === 'emergency'}
                      onChange={handleChange}
                    />
                    <span style={{ color: '#e74c3c' }}>Emergency</span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Blood Group</label>
                <select
                  name="bloodGroup"
                  className="form-control"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Allergies</label>
                <input
                  type="text"
                  name="allergies"
                  className="form-control"
                  value={formData.allergies}
                  onChange={handleChange}
                  placeholder="List any allergies"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Previous Medical History</label>
                <textarea
                  name="previousHistory"
                  className="form-control"
                  value={formData.previousHistory}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Any previous medical conditions"
                />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '30px', display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={quickRegister}
            >
              Quick Register (Demo)
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ minWidth: '150px' }}
            >
              Register Patient
            </button>
          </div>
        </form>
      </div>

      {/* Quick Info Card */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>📋 Registration Guidelines</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
          <div>
            <h4 style={{ color: '#3498db', marginBottom: '10px' }}>Normal Priority</h4>
            <p style={{ margin: 0, fontSize: '14px', color: '#555' }}>
              Regular checkups, follow-ups, mild symptoms
            </p>
          </div>
          <div>
            <h4 style={{ color: '#e74c3c', marginBottom: '10px' }}>Emergency Priority</h4>
            <p style={{ margin: 0, fontSize: '14px', color: '#555' }}>
              Severe pain, injuries, critical conditions
            </p>
          </div>
          <div>
            <h4 style={{ color: '#2ecc71', marginBottom: '10px' }}>Token System </h4>
            <p style={{ margin: 0, fontSize: '14px', color: '#555' }}>
              Auto-generated token, added to queue immediately
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientRegister;