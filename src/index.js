// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './App.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { QueueProvider } from './context/QueueContext';
import { BedProvider } from './context/BedContext';
import { InventoryProvider } from './context/InventoryContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AuthProvider>
      <QueueProvider>
        <BedProvider>
          <InventoryProvider>
            <App />
          </InventoryProvider>
        </BedProvider>
      </QueueProvider>
    </AuthProvider>
  </React.StrictMode>
);