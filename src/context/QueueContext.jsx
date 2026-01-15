import React, { createContext, useState, useContext, useEffect } from "react";

const QueueContext = createContext();
export const useQueue = () => useContext(QueueContext);

/* ================= ISSUE → SPECIALIZATION MAP ================= */

const issueToSpecializationMap = {
  Fever: "General Physician",
  "Fever & Cough": "General Physician",
  Cold: "General Physician",
  Headache: "Neurologist",
  Migraine: "Neurologist",
  "Heart Pain": "Cardiologist",
  "Chest Pain": "Cardiologist",
  "Child Fever": "Pediatrician",
  "Bone Pain": "Orthopedic",
  "Skin Allergy": "Dermatologist",
  "Eye Problem": "Ophthalmologist",
  "Mental Stress": "Psychiatrist",
  "ENT Pain": "ENT Specialist",
  Surgery: "Surgeon"
};

/* ================= PRIORITY ORDER ================= */

const priorityRank = {
  emergency: 1,
  normal: 2
};

export const QueueProvider = ({ children }) => {

  /* ================= INITIAL LOAD ================= */

  const loadInitialData = () => {
    const patients =
      JSON.parse(localStorage.getItem("hospital_patients_v2")) || [];

    const queue =
      JSON.parse(localStorage.getItem("hospital_queue_v2")) || [];

    const doctors =
      JSON.parse(localStorage.getItem("hospital_doctors_v2")) || [
        { id: 1, name: "Dr. Arun Kumar", specialization: "General Physician", status: "available", currentPatient: null },
        { id: 2, name: "Dr. Priya Sharma", specialization: "Cardiologist", status: "available", currentPatient: null },
        { id: 3, name: "Dr. Ramesh Iyer", specialization: "Pediatrician", status: "available", currentPatient: null },
        { id: 4, name: "Dr. Sneha Reddy", specialization: "Neurologist", status: "available", currentPatient: null },
        { id: 5, name: "Dr. Vikram Singh", specialization: "Orthopedic", status: "available", currentPatient: null },
        { id: 6, name: "Dr. Anjali Mehta", specialization: "Dermatologist", status: "available", currentPatient: null },
        { id: 7, name: "Dr. Karthik Raj", specialization: "ENT Specialist", status: "available", currentPatient: null },
        { id: 8, name: "Dr. Neha Patel", specialization: "Ophthalmologist", status: "available", currentPatient: null },
        { id: 9, name: "Dr. Suresh Rao", specialization: "Surgeon", status: "available", currentPatient: null },
        { id: 10, name: "Dr. Divya Nair", specialization: "Psychiatrist", status: "available", currentPatient: null },
        { id: 11, name: "Dr. Sharma", specialization: "General Physician", status: "available", currentPatient: null }
      ];

    return { patients, queue, doctors };
  };

  const { patients: p, queue: q, doctors: d } = loadInitialData();

  const [patients, setPatients] = useState(p);
  const [queue, setQueue] = useState(q);
  const [doctors, setDoctors] = useState(d);

  /* ================= AUTO SAVE ================= */

  useEffect(() => {
    localStorage.setItem("hospital_patients_v2", JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem("hospital_queue_v2", JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem("hospital_doctors_v2", JSON.stringify(doctors));
  }, [doctors]);
useEffect(() => {
  const appointments =
    JSON.parse(localStorage.getItem("hospital_appointments_v1")) || [];

  const today = new Date().toISOString().split("T")[0];

  const newQueue = appointments
    .filter(a => a.date === today)
    .map((a, index) => ({
      id: Date.now() + index,
      token: `A${index + 1}`,
      patientName: a.userName,
      doctorAssigned: a.doctor,
      status: "waiting",
      priority: "normal",
      appointmentTime: a.time
    }));

  setQueue(prev => {
    const tokens = prev.map(p => p.token);
    const filtered = newQueue.filter(n => !tokens.includes(n.token));
    return [...prev, ...filtered];
  });
}, []);

  /* ================= TOKEN ================= */

  const generateToken = () => {
    const last = patients.length
      ? patients[patients.length - 1].token
      : "P000";
    const num = parseInt(last.substring(1)) + 1;
    return `P${num.toString().padStart(3, "0")}`;
  };

  /* ================= SORT QUEUE ================= */

  const sortQueueByPriority = list =>
    [...list].sort(
      (a, b) => priorityRank[a.priority] - priorityRank[b.priority]
    );

  /* ================= REGISTER PATIENT ================= */

  const registerPatient = patientData => {
    const token = generateToken();

    const specialization =
      issueToSpecializationMap[patientData.reason] ||
      "General Physician";

    const assignedDoctor =
      doctors.find(
        d => d.specialization === specialization && d.status === "available"
      ) ||
      doctors.find(d => d.specialization === specialization) ||
      doctors[0];

    const newPatient = {
      id: patients.length + 1,
      token,
      ...patientData,
      status: "waiting"
    };

    const newQueueItem = {
      id: queue.length + 1,
      token,
      patientName: patientData.name,
      doctorAssigned: assignedDoctor.name,
      priority: patientData.priority || "normal",
      status: "waiting"
    };

    setPatients(prev => [...prev, newPatient]);
    setQueue(prev => sortQueueByPriority([...prev, newQueueItem]));

    return token;
  };

  /* ================= CALL NEXT PATIENT ================= */

  const callNextPatient = doctorId => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return;

    const nextPatient = queue.find(
      p =>
        p.status === "waiting" &&
        p.doctorAssigned === doctor.name
    );

    if (!nextPatient) return;

    setQueue(prev =>
      prev.map(p =>
        p.id === nextPatient.id
          ? { ...p, status: "in-progress" }
          : p
      )
    );

    setDoctors(prev =>
      prev.map(d =>
        d.id === doctorId
          ? { ...d, currentPatient: nextPatient.token }
          : d
      )
    );
  };

  /* ================= COMPLETE CONSULTATION ================= */

  const completeConsultation = token => {
    setQueue(prev => prev.filter(p => p.token !== token));

    setDoctors(prev =>
      prev.map(d =>
        d.currentPatient === token
          ? { ...d, currentPatient: null }
          : d
      )
    );
  };

  /* ================= DASHBOARD STATS ================= */

  const getDashboardStats = () => ({
    waitingPatients: queue.filter(p => p.status === "waiting").length,
    inProgressPatients: queue.filter(p => p.status === "in-progress").length,
    availableDoctors: doctors.filter(d => !d.currentPatient).length,
    emergencyPatients: queue.filter(
      p => p.priority === "emergency"
    ).length
  });

  /* ================= QUEUE PREDICTIONS ================= */

  const getQueuePredictions = () => {
    const waiting = queue.filter(p => p.status === "waiting").length;
    const availableDoctors = doctors.filter(
      d => !d.currentPatient
    ).length;

    if (availableDoctors === 0) {
      return {
        currentWait: "No doctors available",
        averageWait: "-",
        peakHour: "Busy",
        waitingPatients: waiting,
        availableDoctors
      };
    }

    const avgWait = Math.ceil((waiting * 15) / availableDoctors);

    return {
      currentWait: waiting === 0 ? "No wait" : `${avgWait} mins`,
      averageWait: `${avgWait} mins`,
      peakHour: avgWait > 30 ? "High Load" : "Normal",
      waitingPatients: waiting,
      availableDoctors
    };
  };

  /* ================= CLEAR ================= */

  const clearAllData = () => {
    localStorage.clear();
    window.location.reload();
  };

  /* ================= PROVIDER ================= */

  return (
    <QueueContext.Provider
      value={{
        patients,
        queue,
        doctors,
        registerPatient,
        callNextPatient,
        completeConsultation,
        getDashboardStats,
        getQueuePredictions,
        clearAllData
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};
