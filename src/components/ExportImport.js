import React, { useRef } from 'react';
import { exportToCSV, exportToJSON, importFromJSON } from '../utils/exportImport';
import '../styles/Advanced.css';

const ExportImport = ({ transactions, setTransactions }) => {
  const fileInputRef = useRef(null);

  const handleExportCSV = () => {
    exportToCSV(transactions);
  };

  const handleExportJSON = () => {
    exportToJSON(transactions);
  };

  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const importedTransactions = await importFromJSON(file);
      if (window.confirm(`Import ${importedTransactions.length} transactions? This will replace your current data.`)) {
        setTransactions(importedTransactions);
        alert('Data imported successfully!');
      }
    } catch (error) {
      alert('Error importing data: ' + error.message);
    }
    
    // Reset file input
    event.target.value = '';
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      setTransactions([]);
      localStorage.removeItem('expenseTrackerTransactions');
      alert('All data cleared successfully!');
    }
  };

  return (
    <div className="export-import-section">
      <h2>Data Management</h2>
      
      <div className="data-actions">
        <div className="action-card">
          <h3>Export Data</h3>
          <p>Download your transactions for backup or analysis</p>
          <div className="action-buttons">
            <button onClick={handleExportCSV} className="btn btn-primary">
              Export as CSV
            </button>
            <button onClick={handleExportJSON} className="btn btn-secondary">
              Export as JSON
            </button>
          </div>
        </div>

        <div className="action-card">
          <h3>Import Data</h3>
          <p>Restore your data from a previous backup</p>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-primary"
          >
            Import from JSON
          </button>
        </div>

        <div className="action-card danger">
          <h3>Danger Zone</h3>
          <p>Permanently delete all your data</p>
          <button onClick={handleClearData} className="btn btn-danger">
            Clear All Data
          </button>
        </div>
      </div>

      <div className="data-stats">
        <h3>Data Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Total Transactions</span>
            <span className="stat-value">{transactions.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Data Size</span>
            <span className="stat-value">
              {(JSON.stringify(transactions).length / 1024).toFixed(2)} KB
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Last Updated</span>
            <span className="stat-value">
              {new Date().toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportImport;