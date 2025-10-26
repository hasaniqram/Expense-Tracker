// Utility functions for localStorage with data validation
export const getStoredTransactions = () => {
  try {
    const transactions = localStorage.getItem('expenseTrackerTransactions');
    if (!transactions) return [];
    
    const parsed = JSON.parse(transactions);
    
    // Validate that it's an array
    if (!Array.isArray(parsed)) {
      console.warn('Stored transactions is not an array, returning empty array');
      return [];
    }
    
    // Filter out invalid transactions
    return parsed.filter(transaction => 
      transaction &&
      typeof transaction === 'object' &&
      transaction.id &&
      transaction.description &&
      typeof transaction.amount === 'number' &&
      transaction.amount > 0 &&
      (transaction.type === 'income' || transaction.type === 'expense')
    );
  } catch (error) {
    console.error('Error loading transactions from localStorage:', error);
    return [];
  }
};

export const saveTransactions = (transactions) => {
  try {
    // Validate before saving
    if (!Array.isArray(transactions)) {
      console.error('Attempted to save non-array transactions');
      return;
    }
    
    // Filter out invalid transactions before saving
    const validTransactions = transactions.filter(transaction => 
      transaction &&
      typeof transaction === 'object' &&
      transaction.id &&
      transaction.description &&
      typeof transaction.amount === 'number' &&
      transaction.amount > 0 &&
      (transaction.type === 'income' || transaction.type === 'expense')
    );
    
    localStorage.setItem('expenseTrackerTransactions', JSON.stringify(validTransactions));
  } catch (error) {
    console.error('Error saving transactions to localStorage:', error);
  }
};

export const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};