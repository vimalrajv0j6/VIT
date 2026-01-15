// src/pages/PatientRegister.jsx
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
    reason: '',
    priority: 'normal'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    registerPatient(formData);
    navigate('/queue');
  };

  return (
    <div className="register-container">
      <h2 className="register-title">Patient Registration</h2>

      <form className="register-form" onSubmit={handleSubmit}>
        
        <input
          type="text"
          name="name"
          placeholder="Patient Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
          required
        />

        <select name="gender" value={formData.gender} onChange={handleChange} required>
          <option value="">Select Gender</option>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>

        <input
          type="tel"
          name="contact"
          placeholder="Contact Number"
          value={formData.contact}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="emergencyContact"
          placeholder="Emergency Contact"
          value={formData.emergencyContact}
          onChange={handleChange}
          required
        />

        {/* PROBLEM SELECT */}
        <select name="reason" value={formData.reason} onChange={handleChange} required>
          <option value="">Select Problem</option>
          <option value="Fever">Fever</option>
          <option value="Fever & Cough">Fever & Cough</option>
          <option value="Headache">Headache</option>
          <option value="Heart Pain">Heart Pain</option>
          <option value="Bone Pain">Bone Pain</option>
          <option value="Skin Allergy">Skin Allergy</option>
          <option value="Eye Problem">Eye Problem</option>
          <option value="Mental Stress">Mental Stress</option>
          <option value="ENT Pain">ENT Pain</option>
          <option value="Surgery">Surgery</option>
        </select>

        {/* PRIORITY */}
        <div className="priority-box">
          <label>
            <input
              type="radio"
              name="priority"
              value="normal"
              checked={formData.priority === 'normal'}
              onChange={handleChange}
            />
            Normal
          </label>

          <label className="emergency">
            <input
              type="radio"
              name="priority"
              value="emergency"
              checked={formData.priority === 'emergency'}
              onChange={handleChange}
            />
            Emergency
          </label>
        </div>

        <button type="submit" className="register-btn">
          Register Patient
        </button>
      </form>
    </div>
  );
};

export default PatientRegister;
