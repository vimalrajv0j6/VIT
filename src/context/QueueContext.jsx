import React, { createContext, useContext, useEffect, useState } from "react";

const QueueContext = createContext();
export const useQueue = () => useContext(QueueContext);

/* ================= ISSUE → SPECIALIZATION ================= */

const issueToSpecializationMap = {
  Fever: "General Physician",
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

/* ================= PRIORITY ================= */

const priorityRank = {
  emergency: 1,
  normal: 2
};

export const QueueProvider = ({ children }) => {

  /* ================= LOAD ================= */

  const loadData = () => {
    return {
      patients: JSON.parse(localStorage.getItem("hospital_patients_v2")) || [],
      queue: JSON.parse(localStorage.getItem("hospital_queue_v2")) || [],
      doctors:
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
        ]
    };
  };

  const { patients: p, queue: q, doctors: d } = loadData();

  const [patients, setPatients] = useState(p);
  const [queue, setQueue] = useState(q);
  const [doctors, setDoctors] = useState(d);

  /* ================= SAVE ================= */

  useEffect(() => {
    localStorage.setItem("hospital_patients_v2", JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem("hospital_queue_v2", JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem("hospital_doctors_v2", JSON.stringify(doctors));
  }, [doctors]);

  /* ================= TOKEN ================= */

  const generateToken = () => {
    const last = patients.length ? patients[patients.length - 1].token : "P000";
    const num = parseInt(last.slice(1)) + 1;
    return `P${num.toString().padStart(3, "0")}`;
  };

  /* ================= WAIT TIME (🔥 FIXED) ================= */

  const calculateWaitTimeForPatient = (position, priority = "normal") => {
    if (position <= 0) return "Now";

    if (priority === "emergency") {
      return position === 1 ? "Next (Emergency)" : `${position * 5} mins`;
    }

    return `${position * 15} mins`;
  };

  /* ================= REGISTER ================= */

  const registerPatient = (data) => {
    const token = generateToken();

    const specialization =
      issueToSpecializationMap[data.reason] || "General Physician";

    const doctor =
      doctors.find(d => d.specialization === specialization && d.status === "available") ||
      doctors.find(d => d.specialization === specialization) ||
      doctors[0];

    const newPatient = {
      id: patients.length + 1,
      token,
      ...data,
      status: "waiting"
    };

    const newQueueItem = {
      id: queue.length + 1,
      token,
      patientName: data.name,
      doctorAssigned: doctor.name,
      priority: data.priority || "normal",
      status: "waiting"
    };

    setPatients(prev => [...prev, newPatient]);
    setQueue(prev =>
      [...prev, newQueueItem].sort(
        (a, b) => priorityRank[a.priority] - priorityRank[b.priority]
      )
    );

    return token;
  };

  /* ================= CALL NEXT ================= */

  const callNextPatient = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return;

    const next = queue.find(
      p => p.status === "waiting" && p.doctorAssigned === doctor.name
    );

    if (!next) return;

    setQueue(prev =>
      prev.map(p =>
        p.id === next.id ? { ...p, status: "in-progress" } : p
      )
    );

    setDoctors(prev =>
      prev.map(d =>
        d.id === doctorId ? { ...d, currentPatient: next.token } : d
      )
    );
  };

  /* ================= COMPLETE ================= */

  const completeConsultation = (token) => {
    setQueue(prev => prev.filter(p => p.token !== token));
    setDoctors(prev =>
      prev.map(d =>
        d.currentPatient === token ? { ...d, currentPatient: null } : d
      )
    );
  };

  /* ================= PREDICTION ================= */

  const getQueuePredictions = () => {
    const waiting = queue.filter(p => p.status === "waiting").length;
    const availableDoctors = doctors.filter(d => d.status === "available").length;

    if (availableDoctors === 0) {
      return { currentWait: "No doctors", averageWait: "-", peakHour: "Busy" };
    }

    const avg = Math.ceil((waiting * 15) / availableDoctors);

    return {
      currentWait: waiting === 0 ? "No wait" : `${avg} mins`,
      averageWait: `${avg} mins`,
      peakHour: avg > 30 ? "High Load" : "Normal"
    };
  };

  /* ================= CONTEXT ================= */

  return (
    <QueueContext.Provider
      value={{
        patients,
        queue,
        doctors,
        registerPatient,
        callNextPatient,
        completeConsultation,
        calculateWaitTimeForPatient,   // ✅ FIX
        getQueuePredictions
      }}
    >
      {children}
    </QueueContext.Provider>
  );
};
