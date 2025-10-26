import React, { useState, useEffect } from 'react';
import '../styles/Advanced.css';

const InvestmentTracker = () => {
  const [investments, setInvestments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newInvestment, setNewInvestment] = useState({
    name: '',
    type: 'stocks',
    amount: '',
    purchaseDate: '',
    currentValue: ''
  });

  useEffect(() => {
    const storedInvestments = localStorage.getItem('expenseTrackerInvestments');
    if (storedInvestments) {
      setInvestments(JSON.parse(storedInvestments));
    }
  }, []);

  const saveInvestments = (updatedInvestments) => {
    setInvestments(updatedInvestments);
    localStorage.setItem('expenseTrackerInvestments', JSON.stringify(updatedInvestments));
  };

  const addInvestment = (e) => {
    e.preventDefault();
    const investment = {
      id: Date.now().toString(),
      ...newInvestment,
      amount: parseFloat(newInvestment.amount),
      currentValue: parseFloat(newInvestment.currentValue || newInvestment.amount),
      purchaseDate: newInvestment.purchaseDate || new Date().toISOString().split('T')[0]
    };
    
    saveInvestments([...investments, investment]);
    setNewInvestment({ name: '', type: 'stocks', amount: '', purchaseDate: '', currentValue: '' });
    setShowForm(false);
  };

  const updateInvestmentValue = (id, newValue) => {
    const updatedInvestments = investments.map(inv => 
      inv.id === id ? { ...inv, currentValue: parseFloat(newValue) } : inv
    );
    saveInvestments(updatedInvestments);
  };

  const calculateTotalReturn = () => {
    return investments.reduce((total, inv) => {
      return total + (inv.currentValue - inv.amount);
    }, 0);
  };

  const calculateTotalReturnPercentage = () => {
    const totalInvested = investments.reduce((total, inv) => total + inv.amount, 0);
    const totalReturn = calculateTotalReturn();
    return totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;
  };

  return (
    <div className="investments-section">
      <div className="section-header">
        <h2>Investment Portfolio</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add Investment'}
        </button>
      </div>

      <div className="investment-summary">
        <div className="summary-card">
          <h3>Total Invested</h3>
          <p className="summary-amount">
            ${investments.reduce((sum, inv) => sum + inv.amount, 0).toFixed(2)}
          </p>
        </div>
        <div className="summary-card">
          <h3>Current Value</h3>
          <p className="summary-amount">
            ${investments.reduce((sum, inv) => sum + inv.currentValue, 0).toFixed(2)}
          </p>
        </div>
        <div className={`summary-card ${calculateTotalReturn() >= 0 ? 'positive' : 'negative'}`}>
          <h3>Total Return</h3>
          <p className="summary-amount">
            {calculateTotalReturn() >= 0 ? '+' : ''}${calculateTotalReturn().toFixed(2)}
          </p>
          <p className="summary-percentage">
            ({calculateTotalReturnPercentage().toFixed(2)}%)
          </p>
        </div>
      </div>

      {showForm && (
        <form onSubmit={addInvestment} className="investment-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Investment name"
              value={newInvestment.name}
              onChange={(e) => setNewInvestment({...newInvestment, name: e.target.value})}
              required
            />
            <select
              value={newInvestment.type}
              onChange={(e) => setNewInvestment({...newInvestment, type: e.target.value})}
            >
              <option value="stocks">Stocks</option>
              <option value="crypto">Cryptocurrency</option>
              <option value="bonds">Bonds</option>
              <option value="real-estate">Real Estate</option>
              <option value="mutual-funds">Mutual Funds</option>
            </select>
            <input
              type="number"
              placeholder="Invested amount"
              value={newInvestment.amount}
              onChange={(e) => setNewInvestment({...newInvestment, amount: e.target.value})}
              required
              min="0"
              step="0.01"
            />
            <input
              type="number"
              placeholder="Current value"
              value={newInvestment.currentValue}
              onChange={(e) => setNewInvestment({...newInvestment, currentValue: e.target.value})}
              min="0"
              step="0.01"
            />
            <input
              type="date"
              value={newInvestment.purchaseDate}
              onChange={(e) => setNewInvestment({...newInvestment, purchaseDate: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary">Add Investment</button>
        </form>
      )}

      <div className="investments-list">
        {investments.map(investment => {
          const returnAmount = investment.currentValue - investment.amount;
          const returnPercentage = (returnAmount / investment.amount) * 100;
          
          return (
            <div key={investment.id} className="investment-item">
              <div className="investment-info">
                <h4>{investment.name}</h4>
                <p className="investment-type">{investment.type}</p>
                <div className="investment-values">
                  <span>Invested: ${investment.amount.toFixed(2)}</span>
                  <span>Current: ${investment.currentValue.toFixed(2)}</span>
                </div>
              </div>
              
              <div className={`investment-return ${returnAmount >= 0 ? 'positive' : 'negative'}`}>
                <span className="return-amount">
                  {returnAmount >= 0 ? '+' : ''}${returnAmount.toFixed(2)}
                </span>
                <span className="return-percentage">
                  ({returnPercentage.toFixed(2)}%)
                </span>
              </div>

              <div className="investment-actions">
                <input
                  type="number"
                  placeholder="Update value"
                  onBlur={(e) => updateInvestmentValue(investment.id, e.target.value)}
                  className="value-input"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InvestmentTracker;