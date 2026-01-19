// src/pages/user/AppointmentBooking.jsx
import { useState } from "react";
import { useAppointment } from "../../context/AppointmentContext";
import { useAuth } from "../../context/AuthContext";

const doctors = [
  "Dr. Arun Kumar",
  "Dr. Priya Sharma",
  "Dr. Sneha Reddy",
  "Dr. Vikram Singh"
];

const AppointmentBooking = () => {
  const { user } = useAuth();
  const { bookAppointment } = useAppointment();

  const [form, setForm] = useState({
    doctor: "",
    date: "",
    time: ""
  });

  const submit = () => {
    if (!form.doctor || !form.date || !form.time) {
      alert("Fill all fields");
      return;
    }

    bookAppointment({
      userId: user.email,
      userName: user.name,
      ...form
    });

    alert("Appointment booked");
  };

  return (
    <div className="card">
      <h2>Book Appointment</h2>

      <select onChange={e=>setForm({...form,doctor:e.target.value})}>
        <option value="">Select Doctor</option>
        {doctors.map(d => <option key={d}>{d}</option>)}
      </select>

      <input
        type="date"
        onChange={e=>setForm({...form,date:e.target.value})}
      />

      <select onChange={e=>setForm({...form,time:e.target.value})}>
        <option value="">Select Time</option>
        <option>09:00</option>
        <option>09:30</option>
        <option>10:00</option>
        <option>10:30</option>
        <option>11:00</option>
        <option>11:30</option>
      </select>

      <button onClick={submit} className="btn btn-success">
        Confirm
      </button>
    </div>
  );
};

export default AppointmentBooking;
