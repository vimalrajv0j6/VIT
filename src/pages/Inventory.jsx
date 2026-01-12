// src/pages/Inventory.jsx
import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';

const Inventory = () => {
  const { 
    inventory, 
    getInventoryStats, 
    getLowStockAlerts,
    getItemsNearExpiry,
    getPrescriptionHistory,
    restockItem
  } = useInventory();
  
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [restockQuantity, setRestockQuantity] = useState(10);
  
  const stats = getInventoryStats();
  const lowStockAlerts = getLowStockAlerts();
  const expiryAlerts = getItemsNearExpiry(60);
  const recentPrescriptions = getPrescriptionHistory(5);

  const handleRestock = (item) => {
    setSelectedItem(item);
    setRestockQuantity(Math.max(10, item.threshold - item.quantity));
    setShowRestockModal(true);
  };

  const executeRestock = () => {
    if (!selectedItem) return;
    
    const result = restockItem(selectedItem.id, restockQuantity);
    alert(result.message);
    setShowRestockModal(false);
    setSelectedItem(null);
    setRestockQuantity(10);
  };

  const categories = ['All', 'Medicine', 'Consumable', 'Equipment'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredInventory = selectedCategory === 'All' 
    ? inventory 
    : inventory.filter(item => 
        selectedCategory === 'Medicine' ? item.category === 'medicine' :
        selectedCategory === 'Consumable' ? item.category === 'consumable' :
        selectedCategory === 'Equipment' ? item.category === 'equipment' : true
      );

  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Inventory Management</h1>
        <p className="page-subtitle">Smart inventory tracking with auto-reduction</p>
      </div>

      {/* Inventory Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ borderTop: '4px solid #3498db' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Total Items</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3498db' }}>{stats.totalItems}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Total value: ₹{stats.totalValue}
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #e74c3c' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Low Stock</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e74c3c' }}>{stats.lowStockItems}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            {stats.criticalItems} critical
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #f39c12' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Near Expiry</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#f39c12' }}>{expiryAlerts.length}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Within 60 days
          </div>
        </div>
        <div className="card" style={{ borderTop: '4px solid #2ecc71' }}>
          <div style={{ fontSize: '14px', color: '#7f8c8d' }}>Total Prescriptions</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2ecc71' }}>{recentPrescriptions.length}</div>
          <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '5px' }}>
            Today: {recentPrescriptions.filter(p => p.date === new Date().toISOString().split('T')[0]).length}
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        {categories.map(category => (
          <button
            key={category}
            className={`btn ${selectedCategory === category ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Item Name</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Category</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Current Stock</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Threshold</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Last Restocked</th>
                <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInventory.map(item => {
                const isLowStock = item.quantity <= item.threshold;
                const isCritical = item.quantity <= item.threshold * 0.3;
                
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                    <td style={{ padding: '12px', fontWeight: '500' }}>
                      {item.itemName}
                      {item.expiryDate && (
                        <div style={{ fontSize: '11px', color: '#7f8c8d' }}>
                          Exp: {item.expiryDate}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '500',
                        background: item.category === 'medicine' ? '#e8f5e9' : 
                                  item.category === 'consumable' ? '#e3f2fd' : '#f3e5f5',
                        color: item.category === 'medicine' ? '#2ecc71' : 
                              item.category === 'consumable' ? '#3498db' : '#9b59b6'
                      }}>
                        {item.category}
                      </span>
                      <div style={{ fontSize: '11px', color: '#7f8c8d', marginTop: '3px' }}>
                        {item.subCategory}
                      </div>
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', fontSize: '16px' }}>
                      {item.quantity} {item.unit}
                    </td>
                    <td style={{ padding: '12px' }}>
                      {item.threshold} {item.unit}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '5px 10px',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '500',
                        background: isCritical ? '#ffebee' : isLowStock ? '#fff3e0' : '#e8f5e9',
                        color: isCritical ? '#e74c3c' : isLowStock ? '#f39c12' : '#2ecc71'
                      }}>
                        {isCritical ? 'CRITICAL' : isLowStock ? 'LOW STOCK' : 'GOOD'}
                      </span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '13px' }}>
                      {item.lastRestocked}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button
                        className="btn btn-primary"
                        style={{ padding: '5px 10px', fontSize: '12px' }}
                        onClick={() => handleRestock(item)}
                      >
                        Restock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {lowStockAlerts.length > 0 && (
        <div className="card" style={{ marginBottom: '20px', borderLeft: '4px solid #e74c3c' }}>
          <h3 style={{ marginBottom: '15px', color: '#e74c3c' }}>⚠️ Low Stock Alerts</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            {lowStockAlerts.map(alert => (
              <div key={alert.id} style={{
                padding: '15px',
                background: alert.urgency === 'critical' ? '#ffebee' : '#fff3e0',
                borderRadius: '8px',
                border: `1px solid ${alert.urgency === 'critical' ? '#e74c3c' : '#f39c12'}`
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                  <div style={{ fontWeight: '600', color: '#2c3e50' }}>{alert.itemName}</div>
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '10px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    background: alert.urgency === 'critical' ? '#e74c3c' : '#f39c12',
                    color: 'white'
                  }}>
                    {alert.urgency.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
                  Stock: <strong style={{ color: alert.urgency === 'critical' ? '#e74c3c' : '#f39c12' }}>
                    {alert.currentStock} {alert.unit}
                  </strong> | Threshold: {alert.threshold} {alert.unit}
                </div>
                <button
                  className="btn btn-primary"
                  style={{ marginTop: '10px', padding: '5px 10px', fontSize: '12px' }}
                  onClick={() => handleRestock(inventory.find(i => i.id === alert.id))}
                >
                  Restock Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Prescriptions */}
      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Recent Prescriptions</h3>
        {recentPrescriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#7f8c8d' }}>
            No prescriptions issued yet
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee' }}>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Time</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Patient</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Doctor</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Items</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#7f8c8d', fontWeight: '500' }}>Total Items</th>
                </tr>
              </thead>
              <tbody>
                {recentPrescriptions.map(prescription => (
                  <tr key={prescription.id} style={{ borderBottom: '1px solid #f8f9fa' }}>
                    <td style={{ padding: '12px' }}>
                      <div>{prescription.date}</div>
                      <div style={{ fontSize: '11px', color: '#7f8c8d' }}>{prescription.time}</div>
                    </td>
                    <td style={{ padding: '12px', fontWeight: '500' }}>
                      {prescription.patientName}
                    </td>
                    <td style={{ padding: '12px' }}>
                      {prescription.doctorName}
                    </td>
                    <td style={{ padding: '12px', fontSize: '13px' }}>
                      {prescription.items.map((item, idx) => (
                        <div key={idx}>
                          {item.itemName} ({item.quantity} {item.unit})
                        </div>
                      ))}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', textAlign: 'center' }}>
                      {prescription.totalItems}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restock Modal */}
      {showRestockModal && selectedItem && (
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
            maxWidth: '400px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Restock Item</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <p><strong>Item:</strong> {selectedItem.itemName}</p>
              <p><strong>Current Stock:</strong> {selectedItem.quantity} {selectedItem.unit}</p>
              <p><strong>Threshold:</strong> {selectedItem.threshold} {selectedItem.unit}</p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                Restock Quantity:
              </label>
              <input
                type="number"
                className="form-control"
                value={restockQuantity}
                onChange={(e) => setRestockQuantity(parseInt(e.target.value) || 1)}
                min="1"
                style={{ marginBottom: '10px' }}
              />
              <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
                New stock after restock: {selectedItem.quantity + restockQuantity} {selectedItem.unit}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowRestockModal(false);
                  setSelectedItem(null);
                  setRestockQuantity(10);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={executeRestock}
              >
                Confirm Restock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;