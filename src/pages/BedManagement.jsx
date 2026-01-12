// src/pages/BedManagement.jsx
import React, { useState } from 'react';
import { useBed } from '../context/BedContext';

const BedManagement = () => {
  const { 
    beds, 
    getBedStats, 
    getBedAvailability, 
    getAdmittedPatients,
    dischargePatient,
    transferPatient 
  } = useBed();
  
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [transferToBed, setTransferToBed] = useState(null);

  const stats = getBedStats();
  const availability = getBedAvailability();
  const admittedPatients = getAdmittedPatients();

  const handleDischarge = (bedId, bedNumber) => {
    if (window.confirm(`Discharge patient from bed ${bedNumber}?`)) {
      const result = dischargePatient(bedId);
      alert(result.message);
    }
  };

  const handleTransfer = (fromBedId) => {
    const bed = beds.find(b => b.id === fromBedId);
    if (bed) {
      setSelectedBed(bed);
      setShowTransferModal(true);
    }
  };

  const executeTransfer = () => {
    if (!selectedBed || !transferToBed) return;
    
    const result = transferPatient(selectedBed.id, transferToBed.id);
    alert(result.message);
    setShowTransferModal(false);
    setSelectedBed(null);
    setTransferToBed(null);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Bed Management</h1>
        <p className="page-subtitle">Real-time bed allocation and monitoring</p>
      </div>

      {/* Bed Availability Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ borderTop: '4px solid #3498db' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Total Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{stats.totalBeds}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            {stats.occupancyRate}% occupancy
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #2ecc71' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Vacant Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2ecc71' }}>{stats.vacantBeds}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Available for admission
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #e74c3c' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>ICU Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e74c3c' }}>
            {stats.byType.ICU.filter(b => b.status === 'vacant').length}/{stats.byType.ICU.length}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Vacant / Total
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f39c12' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Emergency Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12' }}>
            {stats.byType.Emergency.filter(b => b.status === 'vacant').length}/{stats.byType.Emergency.length}
          </div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Vacant / Total
          </div>
        </div>
      </div>

      {/* Bed Availability by Type */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '20px' }}>Bed Availability by Type</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {availability.map(type => (
            <div key={type.type} style={{ 
              padding: '15px', 
              border: '1px solid #eee', 
              borderRadius: '8px',
              borderLeft: `4px solid ${
                type.type === 'ICU' ? '#e74c3c' :
                type.type === 'General' ? '#3498db' :
                type.type === 'Private' ? '#9b59b6' : '#f39c12'
              }`
            }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#2c3e50', marginBottom: '10px' }}>
                {type.type} Beds
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Vacant:</span>
                <span style={{ fontWeight: 'bold', color: type.vacant > 0 ? '#2ecc71' : '#e74c3c' }}>
                  {type.vacant}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Occupied:</span>
                <span style={{ fontWeight: 'bold' }}>{type.occupied}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total:</span>
                <span style={{ fontWeight: 'bold' }}>{type.total}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Admitted Patients */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '20px' }}>Currently Admitted Patients</h3>
        {admittedPatients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
            No patients currently admitted
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Patient</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Bed Number</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Ward</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Bed Type</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Admission Date</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {admittedPatients.map(patient => (
                  <tr key={patient.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                    <td style={{ padding: '12px', fontWeight: '500' }}>{patient.name}</td>
                    <td style={{ padding: '12px' }}>{patient.bedNumber}</td>
                    <td style={{ padding: '12px' }}>{patient.ward}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '500',
                        background: patient.bedType === 'ICU' ? '#ffebee' : 
                                  patient.bedType === 'Emergency' ? '#fff3e0' : '#e8f5e9',
                        color: patient.bedType === 'ICU' ? '#e74c3c' : 
                              patient.bedType === 'Emergency' ? '#f39c12' : '#2ecc71'
                      }}>
                        {patient.bedType}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{patient.admissionDate}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        className="btn btn-outline"
                        style={{ padding: '5px 10px', fontSize: '12px', marginRight: '5px' }}
                        onClick={() => {
                          const bed = beds.find(b => b.bedNumber === patient.bedNumber);
                          if (bed) handleTransfer(bed.id);
                        }}
                      >
                        Transfer
                      </button>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                        onClick={() => {
                          const bed = beds.find(b => b.bedNumber === patient.bedNumber);
                          if (bed) handleDischarge(bed.id, patient.bedNumber);
                        }}
                      >
                        Discharge
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Beds Grid View */}
      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>All Beds Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '15px' }}>
          {beds.map(bed => (
            <div 
              key={bed.id}
              style={{ 
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                background: bed.status === 'occupied' ? '#ffebee' : '#e8f5e9',
                position: 'relative',
                cursor: bed.status === 'occupied' ? 'pointer' : 'default'
              }}
              onClick={() => bed.status === 'occupied' && setSelectedBed(bed)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2c3e50' }}>
                    {bed.bedNumber}
                  </div>
                  <div style={{ fontSize: '12px', color: '#7f8c8d' }}>
                    {bed.ward} • {bed.type}
                  </div>
                </div>
                <div style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: bed.status === 'occupied' ? '#e74c3c' : '#2ecc71'
                }} />
              </div>
              
              {bed.status === 'occupied' ? (
                <div>
                  <div style={{ fontSize: '12px', color: '#e74c3c', fontWeight: '500' }}>OCCUPIED</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', marginTop: '5px' }}>{bed.patientName}</div>
                  <div style={{ fontSize: '11px', color: '#7f8c8d', marginTop: '3px' }}>
                    Since: {bed.admissionDate}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '12px', color: '#2ecc71', fontWeight: '500' }}>VACANT</div>
                  <div style={{ fontSize: '14px', color: '#7f8c8d', marginTop: '5px' }}>
                    Available for admission
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Transfer Modal */}
      {showTransferModal && selectedBed && (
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
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Transfer Patient</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <p>Transfer patient from:</p>
              <div style={{ 
                padding: '15px', 
                background: '#f8f9fa', 
                borderRadius: '6px',
                marginBottom: '15px'
              }}>
                <strong>{selectedBed.bedNumber}</strong> ({selectedBed.ward} • {selectedBed.type})<br/>
                Patient: <strong>{selectedBed.patientName}</strong>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                Select destination bed:
              </label>
              <select
                className="form-control"
                onChange={(e) => {
                  const bedId = parseInt(e.target.value);
                  const bed = beds.find(b => b.id === bedId);
                  setTransferToBed(bed);
                }}
              >
                <option value="">Select a bed</option>
                {beds
                  .filter(b => b.status === 'vacant' && b.id !== selectedBed.id)
                  .map(bed => (
                    <option key={bed.id} value={bed.id}>
                      {bed.bedNumber} ({bed.ward} • {bed.type})
                    </option>
                  ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowTransferModal(false);
                  setSelectedBed(null);
                  setTransferToBed(null);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={executeTransfer}
                disabled={!transferToBed}
              >
                Transfer Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BedManagement;