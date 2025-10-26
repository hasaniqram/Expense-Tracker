// components/DataManager.js
import React, { useState, useEffect } from 'react';
import { backupData, restoreData } from '../utils/backupManager';
import { syncToCloud } from '../utils/cloudSync';
import { FiDownload, FiUpload, FiCloud, FiDatabase } from 'react-icons/fi';

const DataManager = () => {
  const [storageInfo, setStorageInfo] = useState({
    totalSize: 0,
    itemCount: 0,
    lastBackup: null
  });

  useEffect(() => {
    calculateStorageInfo();
  }, []);

  const calculateStorageInfo = () => {
    let totalSize = 0;
    let itemCount = 0;
    
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('expenseTracker')) {
        const item = localStorage.getItem(key);
        totalSize += new Blob([item]).size;
        itemCount++;
      }
    });
    
    const lastBackup = localStorage.getItem('expenseTrackerBackup');
    
    setStorageInfo({
      totalSize: totalSize / 1024, // Convert to KB
      itemCount,
      lastBackup: lastBackup ? JSON.parse(lastBackup).timestamp : null
    });
  };

  const handleBackup = () => {
    backupData();
    calculateStorageInfo(); // Refresh info
    alert('Backup created and downloaded successfully!');
  };

  const handleRestore = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (window.confirm('This will replace all current data. Continue?')) {
      restoreData(file)
        .then(message => {
          alert(message);
          calculateStorageInfo();
          window.location.reload(); // Refresh to show restored data
        })
        .catch(error => {
          alert('Restore failed: ' + error);
        });
    }
    
    event.target.value = ''; // Reset file input
  };

  const handleCloudSync = async () => {
    try {
      await syncToCloud();
      alert('Data synced to cloud successfully!');
    } catch (error) {
      alert('Cloud sync failed. Please try again.');
    }
  };

  const clearAllData = () => {
    if (window.confirm('This will permanently delete ALL your data. Are you sure?')) {
      Object.keys(localStorage)
        .filter(key => key.startsWith('expenseTracker'))
        .forEach(key => localStorage.removeItem(key));
      
      alert('All data cleared successfully!');
      calculateStorageInfo();
      window.location.reload();
    }
  };

  return (
    <div className="data-manager">
      <h2>Data Management & Backup</h2>
      
      {/* Storage Overview */}
      <div className="storage-overview">
        <div className="storage-card">
          <FiDatabase className="storage-icon" />
          <div className="storage-info">
            <h3>Local Storage</h3>
            <p>Used: {storageInfo.totalSize.toFixed(2)} KB</p>
            <p>Items: {storageInfo.itemCount}</p>
            {storageInfo.lastBackup && (
              <p>Last backup: {new Date(storageInfo.lastBackup).toLocaleDateString()}</p>
            )}
          </div>
        </div>
      </div>

      {/* Backup Actions */}
      <div className="backup-actions">
        <div className="action-card">
          <FiDownload className="action-icon" />
          <h4>Create Backup</h4>
          <p>Download all your data as a JSON file</p>
          <button onClick={handleBackup} className="btn btn-primary">
            Download Backup
          </button>
        </div>

        <div className="action-card">
          <FiUpload className="action-icon" />
          <h4>Restore Backup</h4>
          <p>Upload a previous backup file</p>
          <input
            type="file"
            accept=".json"
            onChange={handleRestore}
            id="restore-file"
            style={{ display: 'none' }}
          />
          <button 
            onClick={() => document.getElementById('restore-file').click()}
            className="btn btn-secondary"
          >
            Restore from File
          </button>
        </div>

        <div className="action-card">
          <FiCloud className="action-icon" />
          <h4>Cloud Sync</h4>
          <p>Sync your data to cloud storage</p>
          <button onClick={handleCloudSync} className="btn btn-primary">
            Sync to Cloud
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="data-management">
        <h3>Advanced Data Management</h3>
        <div className="management-actions">
          <button onClick={calculateStorageInfo} className="btn btn-secondary">
            Refresh Storage Info
          </button>
          <button onClick={clearAllData} className="btn btn-danger">
            Clear All Data
          </button>
        </div>
      </div>

      {/* Data Preview */}
      <div className="data-preview">
        <h3>Stored Data Preview</h3>
        <div className="preview-list">
          {Object.keys(localStorage)
            .filter(key => key.startsWith('expenseTracker'))
            .map(key => (
              <div key={key} className="data-item">
                <span className="data-key">{key}</span>
                <span className="data-size">
                  {(new Blob([localStorage.getItem(key)]).size / 1024).toFixed(2)} KB
                </span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default DataManager;