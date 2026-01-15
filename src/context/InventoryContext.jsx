// src/context/InventoryContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const InventoryContext = createContext();

export const useInventory = () => useContext(InventoryContext);

export const InventoryProvider = ({ children }) => {
  // Load inventory from localStorage
  const loadInventory = () => {
    const stored = localStorage.getItem('hospital_inventory_v2');
    if (stored) return JSON.parse(stored);
    
    // Initial inventory data
    return [
      { 
        id: 1, 
        itemName: 'Paracetamol 500mg', 
        category: 'medicine', 
        subCategory: 'Pain Relief',
        quantity: 150, 
        threshold: 50, 
        unit: 'tablets',
        price: 2.50,
        supplier: 'MediCorp',
        lastRestocked: '2024-01-05',
        expiryDate: '2025-06-30'
      },
      { 
        id: 2, 
        itemName: 'Amoxicillin 250mg', 
        category: 'medicine', 
        subCategory: 'Antibiotic',
        quantity: 80, 
        threshold: 30, 
        unit: 'capsules',
        price: 8.75,
        supplier: 'PharmaPlus',
        lastRestocked: '2024-01-08',
        expiryDate: '2024-12-15'
      },
      { 
        id: 3, 
        itemName: 'Ibuprofen 400mg', 
        category: 'medicine', 
        subCategory: 'Pain Relief',
        quantity: 120, 
        threshold: 40, 
        unit: 'tablets',
        price: 4.20,
        supplier: 'MediCorp',
        lastRestocked: '2024-01-10',
        expiryDate: '2025-08-20'
      },
      { 
        id: 4, 
        itemName: 'Cetirizine 10mg', 
        category: 'medicine', 
        subCategory: 'Allergy',
        quantity: 95, 
        threshold: 35, 
        unit: 'tablets',
        price: 3.80,
        supplier: 'HealthPharm',
        lastRestocked: '2024-01-07',
        expiryDate: '2025-03-15'
      },
      { 
        id: 5, 
        itemName: 'Metformin 500mg', 
        category: 'medicine', 
        subCategory: 'Diabetes',
        quantity: 60, 
        threshold: 25, 
        unit: 'tablets',
        price: 12.50,
        supplier: 'DiabetoMed',
        lastRestocked: '2024-01-09',
        expiryDate: '2025-01-30'
      },
      { 
        id: 6, 
        itemName: 'IV Fluid (Normal Saline)', 
        category: 'consumable', 
        subCategory: 'IV Supplies',
        quantity: 45, 
        threshold: 20, 
        unit: 'bags',
        price: 85.00,
        supplier: 'MedEquip',
        lastRestocked: '2024-01-06',
        expiryDate: '2024-11-30'
      },
      { 
        id: 7, 
        itemName: 'Syringe 5ml', 
        category: 'consumable', 
        subCategory: 'Disposables',
        quantity: 200, 
        threshold: 100, 
        unit: 'pieces',
        price: 3.50,
        supplier: 'SafeMed',
        lastRestocked: '2024-01-04',
        expiryDate: '2026-05-15'
      },
      { 
        id: 8, 
        itemName: 'Surgical Mask', 
        category: 'consumable', 
        subCategory: 'PPE',
        quantity: 300, 
        threshold: 150, 
        unit: 'pieces',
        price: 5.00,
        supplier: 'SafeMed',
        lastRestocked: '2024-01-03',
        expiryDate: '2027-01-01'
      },
      { 
        id: 9, 
        itemName: 'Gloves (Medium)', 
        category: 'consumable', 
        subCategory: 'PPE',
        quantity: 250, 
        threshold: 120, 
        unit: 'pairs',
        price: 8.00,
        supplier: 'SafeMed',
        lastRestocked: '2024-01-08',
        expiryDate: '2026-08-20'
      },
      { 
        id: 10, 
        itemName: 'Bandage 10cm', 
        category: 'consumable', 
        subCategory: 'Dressing',
        quantity: 180, 
        threshold: 80, 
        unit: 'rolls',
        price: 12.00,
        supplier: 'MedEquip',
        lastRestocked: '2024-01-10',
        expiryDate: '2025-12-31'
      },
      { 
        id: 11, 
        itemName: 'BP Monitor', 
        category: 'equipment', 
        subCategory: 'Diagnostic',
        quantity: 8, 
        threshold: 2, 
        unit: 'units',
        price: 4500.00,
        supplier: 'MedTech',
        lastRestocked: '2023-12-15',
        expiryDate: null,
        maintenanceDate: '2024-02-15'
      },
      { 
        id: 12, 
        itemName: 'Stethoscope', 
        category: 'equipment', 
        subCategory: 'Diagnostic',
        quantity: 15, 
        threshold: 5, 
        unit: 'units',
        price: 1200.00,
        supplier: 'MedTech',
        lastRestocked: '2023-12-20',
        expiryDate: null,
        maintenanceDate: '2024-03-10'
      }
    ];
  };

  const loadPrescriptionHistory = () => {
    const stored = localStorage.getItem('hospital_prescription_history');
    return stored ? JSON.parse(stored) : [];
  };

  const [inventory, setInventory] = useState(loadInventory);
  const [prescriptionHistory, setPrescriptionHistory] = useState(loadPrescriptionHistory);

  // AUTO-SAVE: Save inventory
  useEffect(() => {
    localStorage.setItem('hospital_inventory_v2', JSON.stringify(inventory));
  }, [inventory]);

  // AUTO-SAVE: Save prescription history
  useEffect(() => {
    localStorage.setItem('hospital_prescription_history', JSON.stringify(prescriptionHistory));
  }, [prescriptionHistory]);

  // Get inventory stats
  const getInventoryStats = () => {
    const totalItems = inventory.length;
    const lowStockItems = inventory.filter(item => item.quantity <= item.threshold).length;
    const criticalItems = inventory.filter(item => item.quantity <= item.threshold * 0.5).length;
    
    const byCategory = {
      medicine: inventory.filter(item => item.category === 'medicine'),
      consumable: inventory.filter(item => item.category === 'consumable'),
      equipment: inventory.filter(item => item.category === 'equipment')
    };

    const totalValue = inventory.reduce((sum, item) => 
      sum + (item.quantity * item.price), 0
    );

    return {
      totalItems,
      lowStockItems,
      criticalItems,
      byCategory,
      totalValue: totalValue.toFixed(2)
    };
  };

  // Get medicines for prescription
  const getMedicinesForPrescription = () => {
    return inventory
      .filter(item => item.category === 'medicine')
      .map(item => ({
        id: item.id,
        itemName: item.itemName,
        available: item.quantity,
        unit: item.unit,
        category: item.subCategory
      }));
  };

 const issuePrescription = (patientName, patientId, items, doctorName) => {
  const insufficientItems = [];

  // 1️⃣ Check stock
  items.forEach(prescribedItem => {
    const inventoryItem = inventory.find(
      item => item.id === Number(prescribedItem.itemId)
    );
    if (!inventoryItem) return;

    if (inventoryItem.quantity < prescribedItem.quantity) {
      insufficientItems.push({
        itemName: inventoryItem.itemName,
        requested: prescribedItem.quantity,
        available: inventoryItem.quantity
      });
    }
  });

  if (insufficientItems.length > 0) {
    return {
      success: false,
      message: 'Insufficient stock for some items',
      insufficientItems
    };
  }

  // 2️⃣ Reduce inventory
  const updatedInventory = inventory.map(item => {
    const prescribedItem = items.find(
      pi => Number(pi.itemId) === item.id
    );

    if (prescribedItem) {
      return {
        ...item,
        quantity: item.quantity - prescribedItem.quantity
      };
    }
    return item;
  });

  setInventory(updatedInventory);

  // 3️⃣ Save prescription history
  const prescriptionRecord = {
    id: prescriptionHistory.length + 1,
    patientName,
    patientId,
    doctorName,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    }),
    items: items.map(item => {
      const inventoryItem = inventory.find(
        i => i.id === Number(item.itemId)
      );
      return {
        itemName: inventoryItem.itemName,
        quantity: item.quantity,
        unit: inventoryItem.unit
      };
    }),
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0)
  };

  setPrescriptionHistory(prev => [...prev, prescriptionRecord]);

  return {
    success: true,
    message: 'Prescription issued successfully',
    prescriptionId: prescriptionRecord.id
  };
};


  // Restock item
  const restockItem = (itemId, quantity, supplier = null, price = null) => {
    const updatedInventory = inventory.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          quantity: item.quantity + quantity,
          ...(supplier && { supplier }),
          ...(price && { price }),
          lastRestocked: new Date().toISOString().split('T')[0]
        };
      }
      return item;
    });

    setInventory(updatedInventory);

    return {
      success: true,
      message: `Restocked ${quantity} units successfully`
    };
  };

  // Add new item
  const addNewItem = (itemData) => {
    const newItem = {
      id: inventory.length + 1,
      ...itemData,
      lastRestocked: new Date().toISOString().split('T')[0]
    };

    setInventory(prev => [...prev, newItem]);

    return {
      success: true,
      message: 'Item added successfully',
      itemId: newItem.id
    };
  };

  // Get low stock alerts
  const getLowStockAlerts = () => {
    return inventory
      .filter(item => item.quantity <= item.threshold)
      .map(item => ({
        id: item.id,
        itemName: item.itemName,
        currentStock: item.quantity,
        threshold: item.threshold,
        category: item.category,
        unit: item.unit,
        urgency: item.quantity <= item.threshold * 0.3 ? 'critical' : 
                item.quantity <= item.threshold * 0.6 ? 'high' : 'low'
      }));
  };

  // Get prescription history
  const getPrescriptionHistory = (limit = 10) => {
    return prescriptionHistory
      .slice(-limit)
      .reverse();
  };

  // Get consumption analytics
  const getConsumptionAnalytics = (days = 7) => {
    const categories = ['Pain Relief', 'Antibiotic', 'Allergy', 'Diabetes', 'IV Supplies'];
    
    return categories.map(category => ({
      category,
      consumption: Math.floor(Math.random() * 50) + 10,
      trend: Math.random() > 0.5 ? 'up' : 'down'
    }));
  };

  // Get items near expiry
  const getItemsNearExpiry = (daysThreshold = 30) => {
    const today = new Date();
    const thresholdDate = new Date(today);
    thresholdDate.setDate(today.getDate() + daysThreshold);

    return inventory
      .filter(item => item.expiryDate)
      .filter(item => {
        const expiryDate = new Date(item.expiryDate);
        return expiryDate <= thresholdDate && expiryDate > today;
      })
      .map(item => ({
        id: item.id,
        itemName: item.itemName,
        expiryDate: item.expiryDate,
        daysLeft: Math.ceil((new Date(item.expiryDate) - today) / (1000 * 60 * 60 * 24)),
        quantity: item.quantity
      }));
  };

  const value = {
    inventory,
    prescriptionHistory,
    getInventoryStats,
    getMedicinesForPrescription,
    issuePrescription,
    restockItem,
    addNewItem,
    getLowStockAlerts,
    getPrescriptionHistory,
    getConsumptionAnalytics,
    getItemsNearExpiry
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};