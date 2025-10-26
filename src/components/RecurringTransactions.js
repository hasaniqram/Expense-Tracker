import React, { useState, useEffect } from 'react';
import '../styles/Advanced.css';

const RecurringTransactions = ({ onAddTransaction }) => {
  const [recurringTransactions, setRecurringTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newRecurring, setNewRecurring] = useState({
    description: '',
    amount: '',
    type: 'expense',
    category: '',
    frequency: 'monthly',
    nextDate: ''
  });

  useEffect(() => {
    const stored = localStorage.getItem('expenseTrackerRecurring');
    if (stored) {
      setRecurringTransactions(JSON.parse(stored));
    }
  }, []);

  const saveRecurring = (transactions) => {
    setRecurringTransactions(transactions);
    localStorage.setItem('expenseTrackerRecurring', JSON.stringify(transactions));
  };

  const addRecurringTransaction = (e) => {
    e.preventDefault();
    const transaction = {
      id: Date.now().toString(),
      ...newRecurring,
      amount: parseFloat(newRecurring.amount),
      nextDate: newRecurring.nextDate || new Date().toISOString().split('T')[0]
    };
    
    saveRecurring([...recurringTransactions, transaction]);
    setNewRecurring({
      description: '',
      amount: '',
      type: 'expense',
      category: '',
      frequency: 'monthly',
      nextDate: ''
    });
    setShowForm(false);
  };

  const processRecurringTransactions = () => {
    const today = new Date().toISOString().split('T')[0];
    const transactionsToAdd = [];
    const updatedRecurring = [...recurringTransactions];

    recurringTransactions.forEach((transaction, index) => {
      if (transaction.nextDate <= today) {
        // Add to current transactions
        transactionsToAdd.push({
          ...transaction,
          id: Date.now().toString() + index,
          date: new Date().toISOString()
        });

        // Calculate next date
        const nextDate = new Date(transaction.nextDate);
        if (transaction.frequency === 'monthly') {
          nextDate.setMonth(nextDate.getMonth() + 1);
        } else if (transaction.frequency === 'weekly') {
          nextDate.setDate(nextDate.getDate() + 7);
        } else if (transaction.frequency === 'yearly') {
          nextDate.setFullYear(nextDate.getFullYear() + 1);
        }

        updatedRecurring[index] = {
          ...transaction,
          nextDate: nextDate.toISOString().split('T')[0]
        };
      }
    });

    if (transactionsToAdd.length > 0) {
      transactionsToAdd.forEach(transaction => {
        onAddTransaction(transaction);
      });
      saveRecurring(updatedRecurring);
      alert(`Added ${transactionsToAdd.length} recurring transactions`);
    } else {
      alert('No recurring transactions due today');
    }
  };

  return (
    <div className="recurring-transactions">
      <div className="section-header">
        <h2>Recurring Transactions</h2>
        <div>
          <button 
            onClick={processRecurringTransactions}
            className="btn btn-secondary"
          >
            Process Due
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            Add Recurring
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={addRecurringTransaction} className="recurring-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Description"
              value={newRecurring.description}
              onChange={(e) => setNewRecurring({...newRecurring, description: e.target.value})}
              required
            />
            
            <input
              type="number"
              placeholder="Amount"
              value={newRecurring.amount}
              onChange={(e) => setNewRecurring({...newRecurring, amount: e.target.value})}
              required
              step="0.01"
            />
            
            <select
              value={newRecurring.type}
              onChange={(e) => setNewRecurring({...newRecurring, type: e.target.value})}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            
            <select
              value={newRecurring.frequency}
              onChange={(e) => setNewRecurring({...newRecurring, frequency: e.target.value})}
            >
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
            
            <input
              type="date"
              value={newRecurring.nextDate}
              onChange={(e) => setNewRecurring({...newRecurring, nextDate: e.target.value})}
              required
            />
          </div>
          
          <button type="submit" className="btn btn-primary">Save Recurring</button>
        </form>
      )}

      <div className="recurring-list">
        {recurringTransactions.map(transaction => (
          <div key={transaction.id} className="recurring-item">
            <div className="recurring-info">
              <h4>{transaction.description}</h4>
              <p>${transaction.amount} • {transaction.frequency} • Next: {transaction.nextDate}</p>
            </div>
            <span className={`type-badge ${transaction.type}`}>
              {transaction.type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecurringTransactions;