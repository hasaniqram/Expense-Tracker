// utils/backupManager.js
export const backupData = () => {
  const allData = {};
  const keys = Object.keys(localStorage).filter(key => key.startsWith('expenseTracker'));
  
  keys.forEach(key => {
    allData[key] = localStorage.getItem(key);
  });
  
  const backup = {
    timestamp: new Date().toISOString(),
    version: '1.0',
    data: allData
  };
  
  // Save backup to localStorage
  localStorage.setItem('expenseTrackerBackup', JSON.stringify(backup));
  
  // Download as file
  const dataStr = JSON.stringify(backup, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `expense-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
  
  return backup;
};

export const restoreData = (backupFile) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backup = JSON.parse(e.target.result);
        
        if (backup.data) {
          // Clear existing data
          Object.keys(localStorage)
            .filter(key => key.startsWith('expenseTracker'))
            .forEach(key => localStorage.removeItem(key));
          
          // Restore backup
          Object.entries(backup.data).forEach(([key, value]) => {
            localStorage.setItem(key, value);
          });
          
          resolve('Data restored successfully!');
        } else {
          reject('Invalid backup file format');
        }
      } catch (error) {
        reject('Error parsing backup file');
      }
    };
    reader.onerror = () => reject('Error reading file');
    reader.readAsText(backupFile);
  });
};