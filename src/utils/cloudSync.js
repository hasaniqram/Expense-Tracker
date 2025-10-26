// utils/cloudSync.js
export const syncToCloud = async () => {
  try {
    const allData = {};
    const keys = Object.keys(localStorage).filter(key => key.startsWith('expenseTracker'));
    
    keys.forEach(key => {
      allData[key] = localStorage.getItem(key);
    });
    
    // Here you would integrate with a cloud service
    // For now, we'll simulate it
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: localStorage.getItem('expenseTrackerUser'),
        data: allData,
        timestamp: new Date().toISOString()
      })
    });
    
    return await response.json();
  } catch (error) {
    console.error('Cloud sync failed:', error);
    throw error;
  }
};