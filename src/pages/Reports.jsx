// src/pages/Reports.jsx
import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { useBed } from '../context/BedContext';
import { useInventory } from '../context/InventoryContext';

const Reports = () => {
  const { queue, patients, doctors } = useQueue();
  const { beds, getAdmissionHistory } = useBed();
  const { inventory, getPrescriptionHistory } = useInventory();
  
  const [reportType, setReportType] = useState('daily');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  // Generate report data
  const generateReport = () => {
    const today = new Date().toISOString().split('T')[0];
    
    const reports = {
      daily: {
        title: 'Daily Report',
        stats: {
          totalPatients: patients.length,
          newPatientsToday: patients.filter(p => p.registrationTime && p.registrationTime.includes('Today')).length,
          patientsInQueue: queue.length,
          consultationsCompleted: queue.filter(p => p.status === 'completed').length,
          admissionsToday: getAdmissionHistory().filter(a => a.admissionDate === today).length,
          prescriptionsIssued: getPrescriptionHistory().filter(p => p.date === today).length,
          bedOccupancyRate: Math.round((beds.filter(b => b.status === 'occupied').length / beds.length) * 100)
        }
      },
      weekly: {
        title: 'Weekly Report',
        stats: {
          totalPatients: patients.length,
          averageDailyPatients: Math.round(patients.length / 7),
          peakQueueTime: '10:00 AM - 12:00 PM',
          mostCommonReason: 'Fever & Cough',
          averageWaitTime: '25 minutes',
          doctorUtilization: '85%',
          bedTurnoverRate: '2.3 days'
        }
      },
      inventory: {
        title: 'Inventory Report',
        stats: {
          totalItems: inventory.length,
          lowStockItems: inventory.filter(item => item.quantity <= item.threshold).length,
          totalInventoryValue: inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0).toFixed(2),
          mostUsedMedicine: 'Paracetamol',
          monthlyConsumption: '1,200 units',
          expiringThisMonth: inventory.filter(item => {
            const expiry = new Date(item.expiryDate);
            const nextMonth = new Date();
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            return item.expiryDate && expiry <= nextMonth;
          }).length
        }
      }
    };

    return reports[reportType] || reports.daily;
  };

  const report = generateReport();

  const exportToPDF = () => {
    alert('PDF export functionality would be implemented here.\nReport data is ready for export.');
  };

  const exportToExcel = () => {
    alert('Excel export functionality would be implemented here.\nReport data is ready for export.');
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="page-subtitle">Comprehensive hospital performance reports</p>
      </div>

      {/* Report Type Selection */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>Generate Report</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-outline" onClick={exportToExcel}>
              📊 Export to Excel
            </button>
            <button className="btn btn-outline" onClick={exportToPDF}>
              📄 Export to PDF
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">Report Type</label>
            <select 
              className="form-control"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="daily">Daily Report</option>
              <option value="weekly">Weekly Report</option>
              <option value="monthly">Monthly Report</option>
              <option value="inventory">Inventory Report</option>
              <option value="financial">Financial Report</option>
            </select>
          </div>
          
          <div style={{ flex: 1 }}>
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          
          <div style={{ flex: 1 }}>
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <button className="btn btn-primary" style={{ width: '100%' }}>
          🔄 Generate Report
        </button>
      </div>

      {/* Report Summary */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>{report.title} - {new Date().toLocaleDateString()}</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          {Object.entries(report.stats).map(([key, value], index) => (
            <div key={index} style={{ 
              padding: '15px', 
              background: '#f8f9fa', 
              borderRadius: '8px',
              borderLeft: '4px solid #3498db'
            }}>
              <div style={{ fontSize: '12px', color: '#7f8c8d', textTransform: 'uppercase', marginBottom: '5px' }}>
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2c3e50' }}>
                {typeof value === 'number' ? value.toLocaleString() : value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        {/* Patient Flow Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '15px' }}>📈 Patient Flow</h3>
          <div style={{ 
            height: '200px', 
            background: 'linear-gradient(to right, #e3f2fd, #bbdefb)', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1976d2',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            Chart: Patient Registration Trends
          </div>
          <div style={{ marginTop: '15px', fontSize: '14px', color: '#7f8c8d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Today: {queue.length} patients</span>
              <span>Week Avg: {Math.round(patients.length / 7)}</span>
            </div>
          </div>
        </div>

        {/* Bed Occupancy Chart */}
        <div className="card">
          <h3 style={{ marginBottom: '15px' }}>🛏️ Bed Occupancy</h3>
          <div style={{ 
            height: '200px', 
            background: 'linear-gradient(to right, #f3e5f5, #e1bee7)', 
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#7b1fa2',
            fontWeight: 'bold',
            fontSize: '18px'
          }}>
            Chart: Bed Utilization Rate
          </div>
          <div style={{ marginTop: '15px', fontSize: '14px', color: '#7f8c8d' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Occupied: {beds.filter(b => b.status === 'occupied').length}</span>
              <span>Vacant: {beds.filter(b => b.status === 'vacant').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>📋 Recent Activity</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Time</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Activity</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>User</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f8f9fa' }}>
                <td style={{ padding: '12px', fontSize: '13px' }}>11:30 AM</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ 
                    padding: '3px 8px', 
                    borderRadius: '12px', 
                    background: '#e8f5e9', 
                    color: '#2e7d32',
                    fontSize: '12px'
                  }}>
                    Patient Registered
                  </span>
                </td>
                <td style={{ padding: '12px', fontWeight: '500' }}>Reception</td>
                <td style={{ padding: '12px', fontSize: '13px' }}>Token: P005, Name: New Patient</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f8f9fa' }}>
                <td style={{ padding: '12px', fontSize: '13px' }}>11:15 AM</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ 
                    padding: '3px 8px', 
                    borderRadius: '12px', 
                    background: '#e3f2fd', 
                    color: '#1976d2',
                    fontSize: '12px'
                  }}>
                    Prescription Issued
                  </span>
                </td>
                <td style={{ padding: '12px', fontWeight: '500' }}>Dr. Sharma</td>
                <td style={{ padding: '12px', fontSize: '13px' }}>Paracetamol (10 tablets)</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f8f9fa' }}>
                <td style={{ padding: '12px', fontSize: '13px' }}>10:45 AM</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ 
                    padding: '3px 8px', 
                    borderRadius: '12px', 
                    background: '#fff3e0', 
                    color: '#f57c00',
                    fontSize: '12px'
                  }}>
                    Bed Assigned
                  </span>
                </td>
                <td style={{ padding: '12px', fontWeight: '500' }}>Nurse</td>
                <td style={{ padding: '12px', fontSize: '13px' }}>ICU-102 assigned to patient</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #f8f9fa' }}>
                <td style={{ padding: '12px', fontSize: '13px' }}>10:30 AM</td>
                <td style={{ padding: '12px' }}>
                  <span style={{ 
                    padding: '3px 8px', 
                    borderRadius: '12px', 
                    background: '#ffebee', 
                    color: '#d32f2f',
                    fontSize: '12px'
                  }}>
                    Low Stock Alert
                  </span>
                </td>
                <td style={{ padding: '12px', fontWeight: '500' }}>System</td>
                <td style={{ padding: '12px', fontSize: '13px' }}>Amoxicillin below threshold</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;