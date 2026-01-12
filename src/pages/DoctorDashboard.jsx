// src/pages/DoctorDashboard.jsx
import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';

const DoctorDashboard = () => {
  const { doctors, queue, callNextPatient, completeConsultation } = useQueue();
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialization: 'General Physician',
    contact: '',
    email: '',
    workingHours: '9 AM - 5 PM'
  });

  // Get doctors' current patients
  const getDoctorStats = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    const doctorQueue = queue.filter(p => p.doctorAssigned === doctor?.name);
    
    return {
      waiting: doctorQueue.filter(p => p.status === 'waiting').length,
      inProgress: doctorQueue.filter(p => p.status === 'in-progress').length,
      totalToday: doctorQueue.length
    };
  };

  const handleAddDoctor = () => {
    if (!newDoctor.name || !newDoctor.specialization) {
      alert('Please fill in doctor name and specialization');
      return;
    }

    // In a real app, this would update the doctors context
    alert(`Doctor ${newDoctor.name} added successfully!`);
    
    // Reset form
    setNewDoctor({
      name: '',
      specialization: 'General Physician',
      contact: '',
      email: '',
      workingHours: '9 AM - 5 PM'
    });
    
    setShowAddDoctorModal(false);
  };

  const updateDoctorStatus = (doctorId, status) => {
    // In a real app, this would update the doctor's status in context
    alert(`Doctor status updated to ${status}`);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Doctor Management</h1>
            <p className="page-subtitle">Manage doctors and their schedules</p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddDoctorModal(true)}
          >
            + Add New Doctor
          </button>
        </div>
      </div>

      {/* Doctor Statistics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ borderTop: '4px solid #3498db' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Total Doctors</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{doctors.length}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            {doctors.filter(d => d.status === 'available').length} available
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #2ecc71' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Patients Waiting</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2ecc71' }}>
            {queue.filter(p => p.status === 'waiting').length}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Across all doctors
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f39c12' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>In Consultation</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12' }}>
            {queue.filter(p => p.status === 'in-progress').length}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Currently with doctors
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #9b59b6' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Specializations</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#9b59b6' }}>
            {new Set(doctors.map(d => d.specialization)).size}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Unique specializations
          </div>
        </div>
      </div>

      {/* Doctors List */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>All Doctors</h3>
        
        {doctors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
            No doctors found. Add a doctor to get started.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Doctor</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Specialization</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Status</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Current Patient</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Queue</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map(doctor => {
                  const stats = getDoctorStats(doctor.id);
                  
                  return (
                    <tr key={doctor.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px' }}>
                          {doctor.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                          ID: DOC-{doctor.id.toString().padStart(3, '0')}
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '5px 10px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: '#e3f2fd',
                          color: '#1976d2'
                        }}>
                          {doctor.specialization}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '5px 10px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: doctor.status === 'available' ? '#d5f4e6' : '#ffeaa7',
                          color: doctor.status === 'available' ? '#2ecc71' : '#f39c12',
                          cursor: 'pointer'
                        }}
                        onClick={() => updateDoctorStatus(doctor.id, doctor.status === 'available' ? 'busy' : 'available')}
                        >
                          {doctor.status === 'available' ? '✅ Available' : '⏳ Busy'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {doctor.currentPatient ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              background: '#e74c3c',
                              animation: 'pulse 1.5s infinite'
                            }} />
                            <span style={{ fontWeight: '500' }}>
                              {queue.find(p => p.token === doctor.currentPatient)?.patientName || doctor.currentPatient}
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: '#7f8c8d', fontStyle: 'italic' }}>No patient</span>
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Waiting:</span>
                            <span style={{ fontWeight: 'bold', color: stats.waiting > 0 ? '#e74c3c' : '#2ecc71' }}>
                              {stats.waiting}
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Today:</span>
                            <span style={{ fontWeight: '500' }}>{stats.totalToday}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', gap: '5px' }}>
                          {doctor.currentPatient ? (
                            <button
                              className="btn btn-success"
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                              onClick={() => {
                                if (doctor.currentPatient) {
                                  const needsAdmission = window.confirm('Complete consultation? Does patient need admission?');
                                  completeConsultation(doctor.currentPatient, needsAdmission);
                                }
                              }}
                            >
                              Complete
                            </button>
                          ) : (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                              onClick={() => callNextPatient(doctor.id)}
                              disabled={stats.waiting === 0}
                            >
                              Call Next
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Specializations Overview */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginBottom: '20px' }}>Specializations Overview</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          {Array.from(new Set(doctors.map(d => d.specialization))).map(specialization => {
            const specializationDoctors = doctors.filter(d => d.specialization === specialization);
            const availableDoctors = specializationDoctors.filter(d => d.status === 'available');
            
            return (
              <div key={specialization} style={{ 
                padding: '15px', 
                border: '1px solid #eee', 
                borderRadius: '8px',
                background: '#f8f9fa'
              }}>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#2c3e50', marginBottom: '10px' }}>
                  {specialization}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Doctors:</span>
                  <span style={{ fontWeight: 'bold' }}>{specializationDoctors.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                  <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Available:</span>
                  <span style={{ fontWeight: 'bold', color: availableDoctors.length > 0 ? '#2ecc71' : '#e74c3c' }}>
                    {availableDoctors.length}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: '#7f8c8d' }}>Patients in Queue:</span>
                  <span style={{ fontWeight: 'bold' }}>
                    {queue.filter(p => specializationDoctors.some(d => d.name === p.doctorAssigned)).length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Doctor Modal */}
      {showAddDoctorModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '10px',
            padding: '30px',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Add New Doctor</h3>
            
            <div className="form-group">
              <label className="form-label">Doctor Name *</label>
              <input
                type="text"
                className="form-control"
                value={newDoctor.name}
                onChange={(e) => setNewDoctor({...newDoctor, name: e.target.value})}
                placeholder="Enter full name"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Specialization *</label>
              <select
                className="form-control"
                value={newDoctor.specialization}
                onChange={(e) => setNewDoctor({...newDoctor, specialization: e.target.value})}
              >
                <option value="General Physician">General Physician</option>
                <option value="Cardiologist">Cardiologist</option>
                <option value="Pediatrician">Pediatrician</option>
                <option value="Neurologist">Neurologist</option>
                <option value="Orthopedic">Orthopedic</option>
                <option value="Dermatologist">Dermatologist</option>
                <option value="ENT Specialist">ENT Specialist</option>
                <option value="Ophthalmologist">Ophthalmologist</option>
                <option value="Surgeon">Surgeon</option>
                <option value="Psychiatrist">Psychiatrist</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input
                type="tel"
                className="form-control"
                value={newDoctor.contact}
                onChange={(e) => setNewDoctor({...newDoctor, contact: e.target.value})}
                placeholder="Phone number"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={newDoctor.email}
                onChange={(e) => setNewDoctor({...newDoctor, email: e.target.value})}
                placeholder="Email address"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Working Hours</label>
              <input
                type="text"
                className="form-control"
                value={newDoctor.workingHours}
                onChange={(e) => setNewDoctor({...newDoctor, workingHours: e.target.value})}
                placeholder="e.g., 9 AM - 5 PM"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowAddDoctorModal(false);
                  setNewDoctor({
                    name: '',
                    specialization: 'General Physician',
                    contact: '',
                    email: '',
                    workingHours: '9 AM - 5 PM'
                  });
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAddDoctor}
                disabled={!newDoctor.name || !newDoctor.specialization}
              >
                Add Doctor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS for pulse animation */}
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
        `}
      </style>
    </div>
  );
};

export default DoctorDashboard;