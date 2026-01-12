// src/context/QueueContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const QueueContext = createContext();

export const useQueue = () => useContext(QueueContext);

export const QueueProvider = ({ children }) => {
  // Load ALL data from localStorage
  const loadInitialData = () => {
    // Patients
    const storedPatients = localStorage.getItem('hospital_patients_v2');
    const patients = storedPatients ? JSON.parse(storedPatients) : [
      {
        id: 1,
        token: 'P001',
        name: 'Ravi Kumar',
        age: 35,
        gender: 'Male',
        contact: '9876543210',
        emergencyContact: '8765432109',
        reason: 'Fever & Cough',
        priority: 'normal',
        status: 'completed',
        doctorAssigned: 'Dr. Sharma',
        registrationTime: '09:30 AM',
        waitingTime: '15 mins'
      },
      {
        id: 2,
        token: 'P002',
        name: 'Priya Sharma',
        age: 28,
        gender: 'Female',
        contact: '8765432109',
        emergencyContact: '7654321098',
        reason: 'Headache',
        priority: 'normal',
        status: 'waiting',
        doctorAssigned: 'Dr. Gupta',
        registrationTime: '10:15 AM',
        waitingTime: '25 mins'
      }
    ];

    // Queue
    const storedQueue = localStorage.getItem('hospital_queue_v2');
    const queue = storedQueue ? JSON.parse(storedQueue) : [
      {
        id: 3,
        token: 'P003',
        patientName: 'Amit Patel',
        doctorAssigned: 'Dr. Sharma',
        status: 'waiting',
        priority: 'normal',
        estimatedWait: '15 mins',
        tokenNumber: 3
      },
      {
        id: 4,
        token: 'P004',
        patientName: 'Sneha Reddy',
        doctorAssigned: 'Dr. Gupta',
        status: 'in-progress',
        priority: 'emergency',
        estimatedWait: '0 mins',
        tokenNumber: 4
      }
    ];

    // Doctors
    const storedDoctors = localStorage.getItem('hospital_doctors_v2');
    const doctors = storedDoctors ? JSON.parse(storedDoctors) : [
      { id: 1, name: 'Dr. Sharma', specialization: 'General Physician', status: 'available', currentPatient: 'P004' },
      { id: 2, name: 'Dr. Gupta', specialization: 'Cardiologist', status: 'available', currentPatient: null },
      { id: 3, name: 'Dr. Desai', specialization: 'Pediatrician', status: 'busy', currentPatient: null },
    ];

    return { patients, queue, doctors };
  };

  const { patients: initialPatients, queue: initialQueue, doctors: initialDoctors } = loadInitialData();
  
  const [patients, setPatients] = useState(initialPatients);
  const [queue, setQueue] = useState(initialQueue);
  const [doctors, setDoctors] = useState(initialDoctors);

  // AUTO-SAVE: Save to localStorage whenever ANY data changes
  useEffect(() => {
    localStorage.setItem('hospital_patients_v2', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('hospital_queue_v2', JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem('hospital_doctors_v2', JSON.stringify(doctors));
  }, [doctors]);

  // Generate new token
  const generateToken = () => {
    const lastToken = patients.length > 0 
      ? parseInt(patients[patients.length - 1].token.substring(1))
      : 0;
    return `P${(lastToken + 1).toString().padStart(3, '0')}`;
  };

  // Register new patient
  const registerPatient = (patientData) => {
    const newToken = generateToken();
    const newPatient = {
      id: patients.length + 1,
      token: newToken,
      ...patientData,
      status: 'waiting',
      registrationTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      waitingTime: '0 mins'
    };

    setPatients(prev => [...prev, newPatient]);

    // Add to queue
    const availableDoctor = doctors.find(d => d.status === 'available') || doctors[0];
    const estimatedWait = calculateWaitTime(queue.length, availableDoctor ? 1 : 0);

    const newQueueItem = {
      id: queue.length + 1,
      token: newToken,
      patientName: patientData.name,
      doctorAssigned: availableDoctor ? availableDoctor.name : 'Dr. Sharma',
      status: 'waiting',
      priority: patientData.priority || 'normal',
      estimatedWait: estimatedWait,
      tokenNumber: queue.length + 1
    };

    setQueue(prev => [...prev, newQueueItem]);

    return newToken;
  };

  // Calculate wait time for queue
  const calculateWaitTime = (queueLength, availableDoctors) => {
    const avgConsultTime = 15; // minutes per patient
    if (availableDoctors === 0) return 'No doctors available';
    if (queueLength === 0) return 'No wait';
    
    const estimated = Math.ceil((queueLength * avgConsultTime) / availableDoctors);
    
    if (estimated < 15) return 'Less than 15 mins';
    if (estimated < 30) return `${estimated} mins`;
    if (estimated < 60) return `${estimated} mins`;
    return 'More than 1 hour';
  };

  // Calculate wait time for individual patient
  const calculateWaitTimeForPatient = (patientPosition, patientPriority, availableDoctors) => {
    const avgConsultTime = 15; // minutes per patient
    
    if (availableDoctors === 0) return 'No doctors';
    if (patientPosition === 0) return 'Next';
    
    if (patientPriority === 'emergency') {
      return patientPosition === 1 ? 'Next (Emergency)' : `${patientPosition * 5} mins`;
    }
    
    const estimated = Math.ceil((patientPosition * avgConsultTime) / availableDoctors);
    
    if (estimated === 0) return 'Now';
    if (estimated < 5) return '< 5 mins';
    return `${estimated} mins`;
  };

  // Call next patient
  const callNextPatient = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return;

    // Find next patient - prioritize emergency cases
    let nextPatient = queue.find(p => 
      p.status === 'waiting' && 
      p.doctorAssigned === doctor.name &&
      p.priority === 'emergency'
    );

    // If no emergency patients, get normal priority
    if (!nextPatient) {
      nextPatient = queue.find(p => 
        p.status === 'waiting' && 
        p.doctorAssigned === doctor.name
      );
    }

    if (nextPatient) {
      setQueue(prev => prev.map(item =>
        item.id === nextPatient.id
          ? { ...item, status: 'in-progress', estimatedWait: '0 mins' }
          : item
      ));

      setDoctors(prev => prev.map(doc =>
        doc.id === doctorId
          ? { ...doc, currentPatient: nextPatient.token }
          : doc
      ));
    }
  };

  // Complete consultation
  const completeConsultation = (patientToken, needsAdmission = false) => {
    // Remove from queue
    setQueue(prev => prev.filter(item => item.token !== patientToken));
    
    // Update patient status
    setPatients(prev => prev.map(patient =>
      patient.token === patientToken
        ? { ...patient, status: needsAdmission ? 'admitted' : 'completed' }
        : patient
    ));

    // Free up doctor
    setDoctors(prev => prev.map(doc =>
      doc.currentPatient === patientToken
        ? { ...doc, currentPatient: null }
        : doc
    ));
  };

  // Clear all data
  const clearAllData = () => {
    localStorage.removeItem('hospital_patients_v2');
    localStorage.removeItem('hospital_queue_v2');
    localStorage.removeItem('hospital_doctors_v2');
    localStorage.removeItem('hospital_beds_v2');
    localStorage.removeItem('hospital_inventory_v2');
    localStorage.removeItem('hospital_prescription_history');
    localStorage.removeItem('hospital_admission_history');
    
    window.location.reload();
  };

  // Get dashboard statistics
  const getDashboardStats = () => {
    const waitingPatients = queue.filter(p => p.status === 'waiting').length;
    const inProgressPatients = queue.filter(p => p.status === 'in-progress').length;
    const availableDoctors = doctors.filter(d => d.status === 'available').length;
    const emergencyPatients = queue.filter(p => p.priority === 'emergency' && p.status === 'waiting').length;

    return {
      waitingPatients,
      inProgressPatients,
      availableDoctors,
      emergencyPatients
    };
  };

  // Get queue predictions with wait times
  const getQueuePredictions = () => {
    const availableDoctors = doctors.filter(d => d.status === 'available').length;
    const waitingCount = queue.filter(p => p.status === 'waiting').length;
    const emergencyCount = queue.filter(p => p.priority === 'emergency' && p.status === 'waiting').length;
    
    // Calculate average wait time
    let averageWait = 'No wait';
    if (waitingCount > 0 && availableDoctors > 0) {
      const estimated = Math.ceil((waitingCount * 15) / availableDoctors);
      if (estimated < 15) averageWait = '< 15 mins';
      else if (estimated < 30) averageWait = `${estimated} mins`;
      else if (estimated < 60) averageWait = `${estimated} mins`;
      else averageWait = '> 1 hour';
    }
    
    // Calculate current wait time
    let currentWait = 'No wait';
    if (waitingCount > 0) {
      if (availableDoctors === 0) {
        currentWait = 'No doctors available';
      } else {
        const estimated = Math.ceil((waitingCount * 15) / availableDoctors);
        currentWait = `${estimated} mins`;
      }
    }
    
    // Determine peak hours
    const hour = new Date().getHours();
    let peakHour = 'Currently normal';
    if (hour >= 10 && hour <= 12) peakHour = '10 AM - 12 PM (Peak)';
    else if (hour >= 16 && hour <= 18) peakHour = '4 PM - 6 PM (Busy)';
    
    return {
      currentWait,
      peakHour,
      averageWait,
      availableDoctors,
      waitingPatients: waitingCount,
      emergencyPatients: emergencyCount
    };
  };

  const value = {
    patients,
    queue,
    doctors,
    registerPatient,
    callNextPatient,
    completeConsultation,
    getDashboardStats,
    getQueuePredictions,
    calculateWaitTimeForPatient,
    clearAllData
  };

  return (
    <QueueContext.Provider value={value}>
      {children}
    </QueueContext.Provider>
  );
};