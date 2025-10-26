import React from 'react';
import '../styles/Dashboard.css';

const Dashboard = ({ transactions = [], currency = 'USD' }) => {
  const calculateTotals = () => {
    const income = transactions
      .filter(t => t && t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    
    const expenses = transactions
      .filter(t => t && t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    
    const balance = income - expenses;

    return { income, expenses, balance };
  };

  const { income, expenses, balance } = calculateTotals();

  return (
    <div className="dashboard">
      <div className="dashboard-cards">
        <div className="dashboard-card balance">
          <h3>Current Balance</h3>
          <p className={`amount ${balance >= 0 ? 'positive' : 'negative'}`}>
            ${balance.toFixed(2)}
          </p>
        </div>
        
        <div className="dashboard-card income">
          <h3>Total Income</h3>
          <p className="amount positive">+${income.toFixed(2)}</p>
        </div>
        
        <div className="dashboard-card expense">
          <h3>Total Expenses</h3>
          <p className="amount negative">-${expenses.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;