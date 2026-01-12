// src/context/BedContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const BedContext = createContext();

export const useBed = () => useContext(BedContext);

export const BedProvider = ({ children }) => {
  // Load beds from localStorage or use initial data
  const loadBeds = () => {
    const stored = localStorage.getItem('hospital_beds_v2');
    if (stored) return JSON.parse(stored);
    
    // Initial bed data
    return [
      { id: 1, bedNumber: 'ICU-101', ward: 'ICU', type: 'ICU', status: 'occupied', patientId: 4, patientName: 'Sneha Reddy', admissionDate: '2024-01-10' },
      { id: 2, bedNumber: 'ICU-102', ward: 'ICU', type: 'ICU', status: 'vacant', patientId: null, patientName: null, admissionDate: null },
      { id: 3, bedNumber: 'GEN-201', ward: 'General', type: 'General', status: 'occupied', patientId: 1, patientName: 'Ravi Kumar', admissionDate: '2024-01-09' },
      { id: 4, bedNumber: 'GEN-202', ward: 'General', type: 'General', status: 'vacant', patientId: null, patientName: null, admissionDate: null },
      { id: 5, bedNumber: 'GEN-203', ward: 'General', type: 'General', status: 'vacant', patientId: null, patientName: null, admissionDate: null },
      { id: 6, bedNumber: 'PRV-301', ward: 'Private', type: 'Private', status: 'vacant', patientId: null, patientName: null, admissionDate: null },
      { id: 7, bedNumber: 'EMG-401', ward: 'Emergency', type: 'Emergency', status: 'occupied', patientId: 6, patientName: 'Emergency Patient', admissionDate: '2024-01-10' },
      { id: 8, bedNumber: 'EMG-402', ward: 'Emergency', type: 'Emergency', status: 'vacant', patientId: null, patientName: null, admissionDate: null },
    ];
  };

  const [beds, setBeds] = useState(loadBeds);
  const [admissionHistory, setAdmissionHistory] = useState(() => {
    const stored = localStorage.getItem('hospital_admission_history');
    return stored ? JSON.parse(stored) : [];
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('hospital_beds_v2', JSON.stringify(beds));
    localStorage.setItem('hospital_admission_history', JSON.stringify(admissionHistory));
  }, [beds, admissionHistory]);

  // Get available beds by type
  const getAvailableBeds = (bedType = 'all') => {
    if (bedType === 'all') {
      return beds.filter(bed => bed.status === 'vacant');
    }
    return beds.filter(bed => bed.status === 'vacant' && bed.type === bedType);
  };

  // Get bed occupancy stats
  const getBedStats = () => {
    const totalBeds = beds.length;
    const occupiedBeds = beds.filter(bed => bed.status === 'occupied').length;
    const vacantBeds = totalBeds - occupiedBeds;
    
    const byType = {
      ICU: beds.filter(bed => bed.type === 'ICU'),
      General: beds.filter(bed => bed.type === 'General'),
      Private: beds.filter(bed => bed.type === 'Private'),
      Emergency: beds.filter(bed => bed.type === 'Emergency'),
    };

    return {
      totalBeds,
      occupiedBeds,
      vacantBeds,
      occupancyRate: Math.round((occupiedBeds / totalBeds) * 100),
      byType
    };
  };

  // Get recommended bed type based on condition
  const getRecommendedBedType = (condition, priority) => {
    if (priority === 'emergency') return 'Emergency';
    
    const conditions = {
      'heart': 'ICU',
      'stroke': 'ICU',
      'surgery': 'ICU',
      'critical': 'ICU',
      'fever': 'General',
      'fracture': 'General',
      'infection': 'General',
      'checkup': 'General',
      'vip': 'Private',
      'isolation': 'Private'
    };

    const conditionLower = condition.toLowerCase();
    for (const [key, bedType] of Object.entries(conditions)) {
      if (conditionLower.includes(key)) {
        return bedType;
      }
    }
    
    return 'General'; // default
  };

  // Assign bed to patient (ADMIT PATIENT)
  const admitPatient = (patientId, patientName, condition, priority, bedType = null) => {
    const recommendedType = bedType || getRecommendedBedType(condition, priority);
    const availableBeds = getAvailableBeds(recommendedType);
    
    if (availableBeds.length === 0) {
      // No beds of recommended type, try other types
      const anyAvailable = getAvailableBeds('all');
      if (anyAvailable.length === 0) {
        return { success: false, message: 'No beds available' };
      }
      
      // Use first available bed of any type
      const bedToAssign = anyAvailable[0];
      const updatedBeds = beds.map(bed =>
        bed.id === bedToAssign.id
          ? {
              ...bed,
              status: 'occupied',
              patientId,
              patientName,
              admissionDate: new Date().toISOString().split('T')[0]
            }
          : bed
      );
      
      setBeds(updatedBeds);
      addToAdmissionHistory(patientId, patientName, bedToAssign, condition);
      return { success: true, bed: bedToAssign, message: `Assigned to ${bedToAssign.type} bed (${bedToAssign.bedNumber}) - no ${recommendedType} beds available` };
    }
    
    // Assign to recommended type bed
    const bedToAssign = availableBeds[0];
    const updatedBeds = beds.map(bed =>
      bed.id === bedToAssign.id
        ? {
            ...bed,
            status: 'occupied',
            patientId,
            patientName,
            admissionDate: new Date().toISOString().split('T')[0]
          }
        : bed
    );
    
    setBeds(updatedBeds);
    addToAdmissionHistory(patientId, patientName, bedToAssign, condition);
    return { success: true, bed: bedToAssign, message: `Admitted to ${bedToAssign.type} bed (${bedToAssign.bedNumber})` };
  };

  // Discharge patient (FREE BED)
  const dischargePatient = (bedId) => {
    const bed = beds.find(b => b.id === bedId);
    if (!bed) return { success: false, message: 'Bed not found' };
    
    const updatedBeds = beds.map(b =>
      b.id === bedId
        ? {
            ...b,
            status: 'vacant',
            patientId: null,
            patientName: null,
            admissionDate: null
          }
        : b
    );
    
    setBeds(updatedBeds);
    return { success: true, message: `Bed ${bed.bedNumber} is now vacant` };
  };

  // Transfer patient to different bed
  const transferPatient = (fromBedId, toBedId) => {
    const fromBed = beds.find(b => b.id === fromBedId);
    const toBed = beds.find(b => b.id === toBedId);
    
    if (!fromBed || !toBed) return { success: false, message: 'Bed not found' };
    if (toBed.status !== 'vacant') return { success: false, message: 'Target bed is not vacant' };
    
    const updatedBeds = beds.map(bed => {
      if (bed.id === fromBedId) {
        return {
          ...bed,
          status: 'vacant',
          patientId: null,
          patientName: null,
          admissionDate: null
        };
      }
      if (bed.id === toBedId) {
        return {
          ...bed,
          status: 'occupied',
          patientId: fromBed.patientId,
          patientName: fromBed.patientName,
          admissionDate: fromBed.admissionDate
        };
      }
      return bed;
    });
    
    setBeds(updatedBeds);
    return { success: true, message: `Patient transferred from ${fromBed.bedNumber} to ${toBed.bedNumber}` };
  };

  // Add to admission history
  const addToAdmissionHistory = (patientId, patientName, bed, condition) => {
    const historyEntry = {
      id: admissionHistory.length + 1,
      patientId,
      patientName,
      bedNumber: bed.bedNumber,
      bedType: bed.type,
      ward: bed.ward,
      condition,
      admissionDate: new Date().toISOString().split('T')[0],
      dischargeDate: null,
      status: 'admitted'
    };
    
    setAdmissionHistory(prev => [...prev, historyEntry]);
  };

  // Get admission history
  const getAdmissionHistory = (limit = 10) => {
    return admissionHistory.slice(-limit).reverse();
  };

  // Get currently admitted patients
  const getAdmittedPatients = () => {
    return beds
      .filter(bed => bed.status === 'occupied' && bed.patientName)
      .map(bed => ({
        id: bed.patientId,
        name: bed.patientName,
        bedNumber: bed.bedNumber,
        ward: bed.ward,
        bedType: bed.type,
        admissionDate: bed.admissionDate
      }));
  };

  // Get bed availability by type
  const getBedAvailability = () => {
    const types = ['ICU', 'General', 'Private', 'Emergency'];
    return types.map(type => ({
      type,
      total: beds.filter(b => b.type === type).length,
      occupied: beds.filter(b => b.type === type && b.status === 'occupied').length,
      vacant: beds.filter(b => b.type === type && b.status === 'vacant').length
    }));
  };

  const value = {
    beds,
    admissionHistory,
    getAvailableBeds,
    getBedStats,
    getRecommendedBedType,
    admitPatient,
    dischargePatient,
    transferPatient,
    getAdmissionHistory,
    getAdmittedPatients,
    getBedAvailability
  };

  return (
    <BedContext.Provider value={value}>
      {children}
    </BedContext.Provider>
  );
};