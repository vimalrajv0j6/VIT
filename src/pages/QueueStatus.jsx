// src/pages/QueueStatus.jsx
import React, { useState ,useMemo  } from 'react';
import { useQueue } from '../context/QueueContext';
import { useBed } from '../context/BedContext';
import { useInventory } from '../context/InventoryContext';

const QueueStatus = () => {
  const { queue, doctors, callNextPatient, completeConsultation, getQueuePredictions, calculateWaitTimeForPatient } = useQueue();
  const { admitPatient, getAvailableBeds, getBedStats } = useBed();
  const { getMedicinesForPrescription, issuePrescription } = useInventory();
  
  const [filter, setFilter] = useState('all');
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedBedType, setSelectedBedType] = useState('General');
  const [prescriptionItems, setPrescriptionItems] = useState([{ itemId: '', quantity: 1 }]);
  const [currentPatientForPrescription, setCurrentPatientForPrescription] = useState(null);

  const waitingPatients = queue.filter(p => p.status === 'waiting');
  const inProgressPatients = queue.filter(p => p.status === 'in-progress');
  const emergencyPatients = queue.filter(p => p.priority === 'emergency' && p.status === 'waiting');

  const filteredQueue = filter === 'all' 
    ? queue 
    : filter === 'emergency'
      ? queue.filter(p => p.priority === 'emergency')
      : queue.filter(p => p.status === filter);

  const availableMedicines = useMemo(() => {
  return getMedicinesForPrescription();
}, [getMedicinesForPrescription]);

  const bedStats = getBedStats();
  const predictions = getQueuePredictions();

  const handleCallNext = (doctorId) => {
    callNextPatient(doctorId);
  };

  // Handle consultation completion with admission option
  const handleCompleteConsultation = (patientToken, patientName) => {
    setSelectedPatient({ token: patientToken, name: patientName });
    setShowAdmitModal(true);
  };

  // Handle admission decision
  const handleAdmissionDecision = (needsAdmission, bedType = null) => {
    if (needsAdmission && selectedPatient) {
      const availableBeds = getAvailableBeds(bedType);
      if (availableBeds.length === 0) {
        alert(`No ${bedType} beds available. Patient cannot be admitted.`);
      } else {
        const result = admitPatient(
          Date.now(),
          selectedPatient.name,
          'Consultation required admission',
          'normal',
          bedType
        );
        
        if (result.success) {
          alert(`✅ Patient admitted to ${result.bed.type} bed (${result.bed.bedNumber})`);
        } else {
          alert(`❌ ${result.message}`);
        }
      }
    }
    
    completeConsultation(selectedPatient.token, needsAdmission);
    setShowAdmitModal(false);
    setSelectedPatient(null);
    setSelectedBedType('General');
  };

  // Handle prescription issuance
  const handleIssuePrescription = (patientToken, patientName, doctorName) => {
    setCurrentPatientForPrescription({ token: patientToken, name: patientName, doctor: doctorName });
    setShowPrescriptionModal(true);
    setPrescriptionItems([{ itemId: '', quantity: 1 }]);
  };

  const handleAddPrescriptionItem = () => {
    setPrescriptionItems([...prescriptionItems, { itemId: '', quantity: 1 }]);
  };

  const handleRemovePrescriptionItem = (index) => {
    const updated = [...prescriptionItems];
    updated.splice(index, 1);
    setPrescriptionItems(updated);
  };

  const handlePrescriptionItemChange = (index, field, value) => {
    const updated = [...prescriptionItems];
    updated[index][field] = field === 'quantity' ? parseInt(value) || 1 : value;
    setPrescriptionItems(updated);
  };
  const handleSubmitPrescription = () => {
  if (!currentPatientForPrescription) return;

  const validItems = prescriptionItems.filter(
    item => item.itemId && item.quantity > 0
  );

  if (validItems.length === 0) {
    alert('Please add at least one medicine to the prescription');
    return;
  }

  const result = issuePrescription(
    currentPatientForPrescription.name,
    currentPatientForPrescription.token,
    validItems,
    currentPatientForPrescription.doctor
  );

  if (result.success) {
    alert(`✅ Prescription #${result.prescriptionId} issued successfully!`);
    completeConsultation(currentPatientForPrescription.token, false);
  } else {
    const insufficient = result.insufficientItems || [];

    alert(
      `❌ ${result.message}\n\nInsufficient stock for:\n${
        insufficient.length > 0
          ? insufficient
              .map(
                item =>
                  `- ${item.itemName}: Need ${item.requested}, Available ${item.available}`
              )
              .join('\n')
          : 'Unknown inventory issue'
      }`
    );
  }

  setShowPrescriptionModal(false);
  setCurrentPatientForPrescription(null);
  setPrescriptionItems([{ itemId: '', quantity: 1 }]);
};


  // Get wait time for a patient
  const getPatientWaitTime = (patient) => {
    if (patient.status !== 'waiting') return 'Now';
    
    const waitingList = queue.filter(p => p.status === 'waiting' && p.doctorAssigned === patient.doctorAssigned);
    const position = waitingList.findIndex(p => p.id === patient.id) + 1;
    const availableDoctors = doctors.filter(d => d.name === patient.doctorAssigned && d.status === 'available').length;
    
    return calculateWaitTimeForPatient(position, patient.priority, availableDoctors);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Queue Management</h1>
        <p className="page-subtitle">Real-time patient queue with wait time estimation</p>
      </div>

      {/* Wait Time Alerts */}
      <div style={{ marginBottom: '20px' }}>
        {predictions.waitingPatients > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '15px'
          }}>
            {/* Current Wait Alert */}
            <div style={{
              padding: '15px',
              background: predictions.waitingPatients > 10 ? '#fff3e0' : '#e8f5e9',
              borderRadius: '8px',
              border: `1px solid ${predictions.waitingPatients > 10 ? '#f39c12' : '#2ecc71'}`
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                <div style={{ fontSize: '20px' }}>⏱️</div>
                <div style={{ fontWeight: '600', color: '#2c3e50' }}>Current Wait Time</div>
              </div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: predictions.waitingPatients > 10 ? '#f39c12' : '#2ecc71' }}>
                {predictions.currentWait}
              </div>
              <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
                Based on {predictions.waitingPatients} patients and {predictions.availableDoctors} available doctors
              </div>
            </div>

            {/* Next Patient Alert */}
            {waitingPatients.length > 0 && (
              <div style={{
                padding: '15px',
                background: '#e3f2fd',
                borderRadius: '8px',
                border: '1px solid #3498db'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                  <div style={{ fontSize: '20px' }}>🔔</div>
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>Next Patient Alert</div>
                </div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3498db' }}>
                  {waitingPatients[0]?.patientName || 'No patient'}
                </div>
                <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
                  Token: {waitingPatients[0]?.token || 'N/A'} | Wait: {getPatientWaitTime(waitingPatients[0])}
                </div>
              </div>
            )}

            {/* Emergency Cases */}
            {emergencyPatients.length > 0 && (
              <div style={{
                padding: '15px',
                background: '#ffebee',
                borderRadius: '8px',
                border: '1px solid #e74c3c'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                  <div style={{ fontSize: '20px' }}>🚨</div>
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>Emergency Cases</div>
                </div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#e74c3c' }}>
                  {emergencyPatients.length}
                </div>
                <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
                  Priority handling enabled
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bed Availability Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ borderTop: '4px solid #3498db' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Total Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{bedStats.totalBeds}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            {bedStats.occupancyRate}% occupancy
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #2ecc71' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Vacant Beds</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2ecc71' }}>{bedStats.vacantBeds}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Available for admission
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f39c12' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Avg Wait Time</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12' }}>{predictions.averageWait}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            {predictions.waitingPatients} patients waiting
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #e74c3c' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Emergency Cases</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e74c3c' }}>{emergencyPatients.length}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Priority handling
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
        <button
          className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setFilter('all')}
        >
          All Patients ({queue.length})
        </button>
        <button
          className={`btn ${filter === 'waiting' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setFilter('waiting')}
        >
          Waiting ({waitingPatients.length})
        </button>
        <button
          className={`btn ${filter === 'emergency' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setFilter('emergency')}
        >
          Emergency ({emergencyPatients.length})
        </button>
        <button
          className={`btn ${filter === 'in-progress' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setFilter('in-progress')}
        >
          In Consultation ({inProgressPatients.length})
        </button>
      </div>

      {/* Queue Table with Wait Time */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>Current Queue</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '5px',
              padding: '5px 10px',
              background: '#e8f5e9',
              borderRadius: '20px'
            }}>
              <div style={{ width: '10px', height: '10px', background: '#2ecc71', borderRadius: '50%' }}></div>
              <span style={{ fontSize: '12px', color: '#2ecc71' }}>Avg Wait: {predictions.averageWait}</span>
            </div>
            <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
              Real-time wait estimation enabled
            </div>
          </div>
        </div>

        {filteredQueue.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#7f8c8d' }}>
            No patients in queue
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Position</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Token</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Patient</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Doctor</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Priority</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Est. Wait</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map((patient, index) => {
                  const waitTime = getPatientWaitTime(patient);
                  const waitingList = queue.filter(p => p.status === 'waiting' && p.doctorAssigned === patient.doctorAssigned);
                  const position = waitingList.findIndex(p => p.id === patient.id) + 1;
                  
                  return (
                    <tr key={patient.id} style={{ 
                      borderBottom: '1px solid #f8f9fa',
                      background: patient.priority === 'emergency' && patient.status === 'waiting' ? '#fff8e1' : 'transparent'
                    }}>
                      <td style={{ padding: '12px', fontWeight: 'bold', fontSize: '16px', color: '#2c3e50' }}>
                        {patient.status === 'waiting' ? position : '-'}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ 
                          display: 'inline-block', 
                          background: patient.priority === 'emergency' ? '#e74c3c' : '#3498db', 
                          color: 'white', 
                          padding: '5px 10px', 
                          borderRadius: '4px',
                          fontWeight: 'bold'
                        }}>
                          {patient.token}
                        </div>
                      </td>
                      <td style={{ padding: '12px', fontWeight: '500' }}>
                        <div>{patient.patientName}</div>
                        {patient.priority === 'emergency' && (
                          <div style={{ fontSize: '11px', color: '#e74c3c', marginTop: '2px' }}>
                            🚨 Emergency Priority
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div>{patient.doctorAssigned}</div>
                        <div style={{ fontSize: '11px', color: '#7f8c8d' }}>
                          {doctors.find(d => d.name === patient.doctorAssigned)?.status === 'available' ? '🟢 Available' : '🔴 Busy'}
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          padding: '5px 10px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '500',
                          background: patient.priority === 'emergency' ? '#ffebee' : '#e3f2fd',
                          color: patient.priority === 'emergency' ? '#e74c3c' : '#1976d2'
                        }}>
                          {patient.priority === 'emergency' ? 'Emergency' : 'Normal'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '5px',
                          padding: '5px 10px',
                          background: patient.status === 'in-progress' ? '#e8f5e9' : 
                                    patient.priority === 'emergency' ? '#ffebee' : '#f8f9fa',
                          borderRadius: '6px'
                        }}>
                          <span style={{ 
                            fontSize: '14px', 
                            fontWeight: 'bold',
                            color: patient.status === 'in-progress' ? '#2ecc71' : 
                                  patient.priority === 'emergency' ? '#e74c3c' : 
                                  waitTime.includes('Next') ? '#2ecc71' :
                                  waitTime.includes('mins') && parseInt(waitTime) > 30 ? '#f39c12' : '#3498db'
                          }}>
                            {waitTime}
                          </span>
                          {patient.status === 'waiting' && position <= 3 && (
                            <span style={{
                              fontSize: '10px',
                              padding: '2px 6px',
                              background: position === 1 ? '#2ecc71' : '#3498db',
                              color: 'white',
                              borderRadius: '10px'
                            }}>
                              {position === 1 ? 'Next' : 'Soon'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {patient.status === 'waiting' && (
                          <button
                            className="btn btn-primary"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                            onClick={() => {
                              const doctor = doctors.find(d => d.name === patient.doctorAssigned);
                              if (doctor) handleCallNext(doctor.id);
                            }}
                          >
                            Start Consultation
                          </button>
                        )}
                        {patient.status === 'in-progress' && (
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button
                              className="btn btn-success"
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                              onClick={() => handleIssuePrescription(patient.token, patient.patientName, patient.doctorAssigned)}
                            >
                              💊 Prescribe
                            </button>
                            <button
                              className="btn btn-primary"
                              style={{ padding: '5px 10px', fontSize: '12px' }}
                              onClick={() => handleCompleteConsultation(patient.token, patient.patientName)}
                            >
                              🛏️ Admit
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Doctor Panels */}
      <div className="card" style={{ marginTop: '20px' }}>
        <h3 style={{ marginBottom: '20px' }}>Doctor Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {doctors.map(doctor => {
            const doctorQueue = queue.filter(p => p.doctorAssigned === doctor.name);
            const waitingCount = doctorQueue.filter(p => p.status === 'waiting').length;
            const emergencyCount = doctorQueue.filter(p => p.priority === 'emergency' && p.status === 'waiting').length;
            
            return (
              <div key={doctor.id} style={{ 
                padding: '20px', 
                border: '1px solid #eee', 
                borderRadius: '8px',
                background: doctor.status === 'available' ? '#f8f9fa' : '#fff9e6'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50' }}>{doctor.name}</div>
                    <div style={{ fontSize: '14px', color: '#7f8c8d' }}>{doctor.specialization}</div>
                  </div>
                  <span style={{
                    padding: '5px 10px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500',
                    background: doctor.status === 'available' ? '#d5f4e6' : '#ffeaa7',
                    color: doctor.status === 'available' ? '#2ecc71' : '#f39c12'
                  }}>
                    {doctor.status === 'available' ? 'Available' : 'Busy'}
                  </span>
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#7f8c8d' }}>
                    <span>Patients waiting:</span>
                    <span style={{ fontWeight: 'bold', color: waitingCount > 0 ? '#e74c3c' : '#2ecc71' }}>
                      {waitingCount} {emergencyCount > 0 && `(${emergencyCount} emergency)`}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
                    <span>Est. wait time:</span>
                    <span style={{ fontWeight: 'bold' }}>
                      {waitingCount > 0 ? `${Math.ceil((waitingCount * 15) / (doctor.status === 'available' ? 1 : 0.5))} mins` : 'No wait'}
                    </span>
                  </div>
                </div>
                
                {doctor.currentPatient ? (
                  <div style={{ 
                    padding: '10px', 
                    background: '#e8f4fd', 
                    borderRadius: '6px',
                    borderLeft: '4px solid #3498db'
                  }}>
                    <div style={{ fontSize: '14px', color: '#3498db', fontWeight: '500' }}>Current Patient</div>
                    <div style={{ fontSize: '16px', fontWeight: '600' }}>
                      {queue.find(p => p.token === doctor.currentPatient)?.patientName || doctor.currentPatient}
                    </div>
                    <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                      <button
                        className="btn btn-success"
                        style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                        onClick={() => {
                          const patient = queue.find(p => p.token === doctor.currentPatient);
                          if (patient) {
                            handleIssuePrescription(patient.token, patient.patientName, doctor.name);
                          }
                        }}
                      >
                        💊 Prescribe
                      </button>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1, padding: '8px', fontSize: '12px' }}
                        onClick={() => {
                          const patient = queue.find(p => p.token === doctor.currentPatient);
                          if (patient) {
                            handleCompleteConsultation(patient.token, patient.patientName);
                          }
                        }}
                      >
                        🛏️ Admit
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center' }}>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleCallNext(doctor.id)}
                      disabled={waitingCount === 0}
                    >
                      Call Next Patient ({waitingCount} waiting)
                    </button>
                    {emergencyCount > 0 && (
                      <div style={{ marginTop: '10px', fontSize: '12px', color: '#e74c3c' }}>
                        ⚠️ {emergencyCount} emergency patient(s) in queue
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Admission Modal */}
      {showAdmitModal && (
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
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Complete Consultation</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <p>Patient: <strong>{selectedPatient?.name}</strong></p>
              <p>Does this patient need admission?</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                Select Bed Type (if admitting):
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                <button
                  className={`btn ${selectedBedType === 'General' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedBedType('General')}
                >
                  General
                </button>
                <button
                  className={`btn ${selectedBedType === 'ICU' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedBedType('ICU')}
                >
                  ICU
                </button>
                <button
                  className={`btn ${selectedBedType === 'Private' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedBedType('Private')}
                >
                  Private
                </button>
                <button
                  className={`btn ${selectedBedType === 'Emergency' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedBedType('Emergency')}
                >
                  Emergency
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => handleAdmissionDecision(false)}
              >
                Discharge Only
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleAdmissionDecision(true, selectedBedType)}
              >
                Admit to {selectedBedType}
              </button>
            </div>

            <div style={{ marginTop: '20px', fontSize: '12px', color: '#7f8c8d' }}>
              Available {selectedBedType} beds: {getAvailableBeds(selectedBedType).length}
            </div>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {showPrescriptionModal && (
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
          zIndex: 1001
        }}>
          <div style={{
            background: 'white',
            borderRadius: '10px',
            padding: '30px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '80vh',
            overflowY: 'auto',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>
              💊 Issue Prescription for {currentPatientForPrescription?.name}
            </h3>
            
            <div style={{ marginBottom: '20px' }}>
              <p style={{ marginBottom: '10px' }}>
                <strong>Doctor:</strong> {currentPatientForPrescription?.doctor}
              </p>
              <p style={{ marginBottom: '20px', color: '#7f8c8d', fontSize: '14px' }}>
                Prescribed medicines will be automatically deducted from inventory
              </p>
            </div>

            {/* Prescription Items */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h4 style={{ margin: 0 }}>Prescription Items</h4>
                <button
                  className="btn btn-outline"
                  style={{ padding: '5px 10px', fontSize: '12px' }}
                  onClick={handleAddPrescriptionItem}
                >
                  + Add Medicine
                </button>
              </div>

              {prescriptionItems.map((item, index) => (
                <div key={index} style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr auto',
                  gap: '10px',
                  marginBottom: '10px',
                  alignItems: 'center'
                }}>
                  <select
                    className="form-control"
                    value={item.itemId}
                    onChange={(e) => handlePrescriptionItemChange(index, 'itemId', e.target.value)}
                    required
                  >
                    <option value="">Select Medicine</option>
                    {availableMedicines.map(medicine => (
                      <option key={medicine.id} value={medicine.id}>
                        {medicine.itemName} ({medicine.available} {medicine.unit} available)
                      </option>
                    ))}
                  </select>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <input
                      type="number"
                      className="form-control"
                      value={item.quantity}
                      onChange={(e) => handlePrescriptionItemChange(index, 'quantity', e.target.value)}
                      min="1"
                      style={{ textAlign: 'center' }}
                    />
                    <span style={{ fontSize: '12px', color: '#7f8c8d' }}>
                      {availableMedicines.find(m => m.id.toString() === item.itemId)?.unit || 'units'}
                    </span>
                  </div>
                  
                  {prescriptionItems.length > 1 && (
                    <button
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleRemovePrescriptionItem(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowPrescriptionModal(false);
                  setCurrentPatientForPrescription(null);
                  setPrescriptionItems([{ itemId: '', quantity: 1 }]);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={handleSubmitPrescription}
                disabled={prescriptionItems.every(item => !item.itemId)}
              >
                Issue Prescription & Complete Consultation
              </button>
            </div>

            <div style={{ marginTop: '20px', padding: '10px', background: '#f8f9fa', borderRadius: '6px', fontSize: '12px', color: '#7f8c8d' }}>
              💡 <strong>Smart Feature:</strong> Inventory automatically updates when prescription is issued.
              Low stock alerts will be triggered if quantity falls below threshold.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueueStatus;