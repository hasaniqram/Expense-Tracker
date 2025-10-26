// components/DebtManager.js
import React, { useState, useEffect } from 'react';
import { FiPlus, FiTrendingDown, FiCalendar, FiTarget } from 'react-icons/fi';
import '../styles/Advanced.css';

const DebtManager = ({ transactions, onAddTransaction }) => {
  const [debts, setDebts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ show: false, debtId: '', amount: '', date: '' });
  const [strategy, setStrategy] = useState('snowball');
  const [newDebt, setNewDebt] = useState({
    name: '',
    type: 'credit-card',
    initialBalance: '',
    currentBalance: '',
    interestRate: '',
    minimumPayment: '',
    dueDate: ''
  });

  useEffect(() => {
    const storedDebts = localStorage.getItem('expenseTrackerDebts');
    if (storedDebts) {
      setDebts(JSON.parse(storedDebts));
    }
  }, []);

  const saveDebts = (updatedDebts) => {
    setDebts(updatedDebts);
    localStorage.setItem('expenseTrackerDebts', JSON.stringify(updatedDebts));
  };

  const addDebt = (e) => {
    e.preventDefault();
    const debt = {
      id: Date.now().toString(),
      ...newDebt,
      initialBalance: parseFloat(newDebt.initialBalance),
      currentBalance: parseFloat(newDebt.currentBalance || newDebt.initialBalance),
      interestRate: parseFloat(newDebt.interestRate),
      minimumPayment: parseFloat(newDebt.minimumPayment),
      createdAt: new Date().toISOString(),
      payments: []
    };
    
    saveDebts([...debts, debt]);
    setNewDebt({
      name: '', type: 'credit-card', initialBalance: '', currentBalance: '', 
      interestRate: '', minimumPayment: '', dueDate: ''
    });
    setShowForm(false);
  };

  const makePayment = (e) => {
    e.preventDefault();
    const debt = debts.find(d => d.id === paymentForm.debtId);
    if (!debt) return;

    const paymentAmount = parseFloat(paymentForm.amount);
    if (paymentAmount > debt.currentBalance) {
      alert('Payment amount cannot exceed current balance');
      return;
    }

    const updatedDebts = debts.map(d => {
      if (d.id === paymentForm.debtId) {
        const newBalance = d.currentBalance - paymentAmount;
        const payment = {
          id: Date.now().toString(),
          amount: paymentAmount,
          date: paymentForm.date || new Date().toISOString().split('T')[0],
          previousBalance: d.currentBalance,
          newBalance: newBalance
        };

        // Add as transaction
        onAddTransaction({
          description: `Debt Payment - ${d.name}`,
          amount: paymentAmount,
          type: 'expense',
          category: 'Debt Payment',
          date: paymentForm.date || new Date().toISOString()
        });

        return {
          ...d,
          currentBalance: newBalance,
          payments: [...d.payments, payment],
          paidOff: newBalance <= 0
        };
      }
      return d;
    });

    saveDebts(updatedDebts);
    setPaymentForm({ show: false, debtId: '', amount: '', date: '' });
    alert('Payment recorded successfully!');
  };

  const calculatePayoffPlan = (debt, extraPayment = 0) => {
    const monthlyRate = debt.interestRate / 100 / 12;
    const monthlyPayment = debt.minimumPayment + extraPayment;
    
    if (monthlyPayment <= debt.currentBalance * monthlyRate) {
      return { months: Infinity, totalInterest: Infinity };
    }

    let balance = debt.currentBalance;
    let months = 0;
    let totalInterest = 0;

    while (balance > 0 && months < 600) { // 50 years max
      const interest = balance * monthlyRate;
      const principal = monthlyPayment - interest;
      
      totalInterest += interest;
      balance -= principal;
      months++;
      
      if (balance < 0) balance = 0;
    }

    return { months, totalInterest };
  };

  const getSnowballPlan = () => {
    const activeDebts = debts.filter(debt => debt.currentBalance > 0);
    const sortedDebts = strategy === 'snowball' 
      ? [...activeDebts].sort((a, b) => a.currentBalance - b.currentBalance) // Snowball: smallest balance first
      : [...activeDebts].sort((a, b) => b.interestRate - a.interestRate); // Avalanche: highest interest first

    return sortedDebts.map((debt, index) => {
      const extraPayment = index === 0 ? 300 : 0; // Put extra payment toward first debt
      const payoff = calculatePayoffPlan(debt, extraPayment);
      
      return {
        ...debt,
        payoffMonths: payoff.months,
        totalInterest: payoff.totalInterest,
        recommendedPayment: debt.minimumPayment + (index === 0 ? 300 : 0)
      };
    });
  };

  const calculateTotalDebt = () => {
    return debts.reduce((sum, debt) => sum + debt.currentBalance, 0);
  };

  const calculateMonthlyDebtPayment = () => {
    return debts.reduce((sum, debt) => sum + debt.minimumPayment, 0);
  };

  const getDebtProgress = () => {
    const totalInitial = debts.reduce((sum, debt) => sum + debt.initialBalance, 0);
    const totalCurrent = calculateTotalDebt();
    return totalInitial > 0 ? ((totalInitial - totalCurrent) / totalInitial) * 100 : 0;
  };

  const snowballPlan = getSnowballPlan();

  return (
    <div className="debt-manager">
      <div className="section-header">
        <h2>Debt Management</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          <FiPlus /> Add Debt
        </button>
      </div>

      {/* Debt Summary */}
      <div className="debt-summary">
        <div className="summary-card">
          <h3>Total Debt</h3>
          <p className="summary-amount">${calculateTotalDebt().toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Monthly Payments</h3>
          <p className="summary-amount">${calculateMonthlyDebtPayment().toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Progress</h3>
          <p className="summary-amount">{getDebtProgress().toFixed(1)}%</p>
        </div>
        <div className="summary-card">
          <h3>Active Debts</h3>
          <p className="summary-count">
            {debts.filter(d => d.currentBalance > 0).length}
          </p>
        </div>
      </div>

      {/* Payoff Strategy */}
      <div className="strategy-section">
        <h3>Payoff Strategy</h3>
        <div className="strategy-selector">
          <label>
            <input
              type="radio"
              value="snowball"
              checked={strategy === 'snowball'}
              onChange={(e) => setStrategy(e.target.value)}
            />
            Debt Snowball (Smallest Balance First)
          </label>
          <label>
            <input
              type="radio"
              value="avalanche"
              checked={strategy === 'avalanche'}
              onChange={(e) => setStrategy(e.target.value)}
            />
            Debt Avalanche (Highest Interest First)
          </label>
        </div>

        {snowballPlan.length > 0 && (
          <div className="payoff-plan">
            <h4>Recommended Payoff Order</h4>
            {snowballPlan.map((debt, index) => (
              <div key={debt.id} className="payoff-item">
                <div className="payoff-rank">#{index + 1}</div>
                <div className="payoff-info">
                  <h5>{debt.name}</h5>
                  <p>Balance: ${debt.currentBalance.toFixed(2)} • Interest: {debt.interestRate}%</p>
                  <p>Payoff: {debt.payoffMonths === Infinity ? 'Never' : `${debt.payoffMonths} months`}</p>
                </div>
                <div className="payoff-action">
                  <button 
                    onClick={() => setPaymentForm({ 
                      show: true, 
                      debtId: debt.id, 
                      amount: debt.recommendedPayment.toFixed(2),
                      date: '' 
                    })}
                    className="btn btn-primary"
                  >
                    Pay ${debt.recommendedPayment.toFixed(2)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <form onSubmit={addDebt} className="debt-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Debt Name (e.g., Credit Card, Car Loan)"
              value={newDebt.name}
              onChange={(e) => setNewDebt({...newDebt, name: e.target.value})}
              required
            />
            <select
              value={newDebt.type}
              onChange={(e) => setNewDebt({...newDebt, type: e.target.value})}
            >
              <option value="credit-card">Credit Card</option>
              <option value="student-loan">Student Loan</option>
              <option value="mortgage">Mortgage</option>
              <option value="car-loan">Car Loan</option>
              <option value="personal-loan">Personal Loan</option>
              <option value="medical">Medical Debt</option>
            </select>
            <input
              type="number"
              placeholder="Initial Balance"
              value={newDebt.initialBalance}
              onChange={(e) => setNewDebt({...newDebt, initialBalance: e.target.value})}
              required
              step="0.01"
              min="0"
            />
            <input
              type="number"
              placeholder="Current Balance"
              value={newDebt.currentBalance}
              onChange={(e) => setNewDebt({...newDebt, currentBalance: e.target.value})}
              step="0.01"
              min="0"
            />
            <input
              type="number"
              placeholder="Interest Rate (%)"
              value={newDebt.interestRate}
              onChange={(e) => setNewDebt({...newDebt, interestRate: e.target.value})}
              required
              step="0.01"
              min="0"
              max="100"
            />
            <input
              type="number"
              placeholder="Minimum Payment"
              value={newDebt.minimumPayment}
              onChange={(e) => setNewDebt({...newDebt, minimumPayment: e.target.value})}
              required
              step="0.01"
              min="0"
            />
            <input
              type="date"
              placeholder="Due Date"
              value={newDebt.dueDate}
              onChange={(e) => setNewDebt({...newDebt, dueDate: e.target.value})}
            />
          </div>
          <button type="submit" className="btn btn-primary">Add Debt</button>
        </form>
      )}

      {paymentForm.show && (
        <form onSubmit={makePayment} className="payment-form">
          <h3>Make Payment</h3>
          <div className="form-grid">
            <select
              value={paymentForm.debtId}
              onChange={(e) => setPaymentForm({...paymentForm, debtId: e.target.value})}
              required
            >
              <option value="">Select Debt</option>
              {debts.filter(d => d.currentBalance > 0).map(debt => (
                <option key={debt.id} value={debt.id}>
                  {debt.name} (${debt.currentBalance.toFixed(2)})
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Payment Amount"
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
              required
              step="0.01"
              min="0.01"
            />
            <input
              type="date"
              value={paymentForm.date}
              onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
            />
          </div>
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setPaymentForm({ show: false, debtId: '', amount: '', date: '' })}
              className="btn btn-cancel"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">Record Payment</button>
          </div>
        </form>
      )}

      {/* Debt List */}
      <div className="debts-list">
        <h3>Your Debts</h3>
        {debts.map(debt => {
          const payoff = calculatePayoffPlan(debt);
          const progress = (debt.initialBalance - debt.currentBalance) / debt.initialBalance * 100;
          
          return (
            <div key={debt.id} className={`debt-item ${debt.paidOff ? 'paid-off' : ''}`}>
              <div className="debt-info">
                <div className="debt-header">
                  <h4>{debt.name}</h4>
                  <span className={`debt-type ${debt.type}`}>{debt.type}</span>
                  {debt.paidOff && <span className="paid-badge">Paid Off! 🎉</span>}
                </div>
                <div className="debt-details">
                  <p>
                    <FiTrendingDown /> Balance: <strong>${debt.currentBalance.toFixed(2)}</strong> • 
                    Interest: <strong>{debt.interestRate}%</strong> • 
                    Min Payment: <strong>${debt.minimumPayment.toFixed(2)}</strong>
                  </p>
                  {debt.dueDate && (
                    <p><FiCalendar /> Due: {new Date(debt.dueDate).toLocaleDateString()}</p>
                  )}
                  {!debt.paidOff && (
                    <p>
                      <FiTarget /> Payoff: {payoff.months === Infinity ? 'Never' : `${payoff.months} months`} • 
                      Total Interest: ${payoff.totalInterest === Infinity ? '∞' : payoff.totalInterest.toFixed(2)}
                    </p>
                  )}
                </div>
                {!debt.paidOff && (
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                )}
              </div>
              {!debt.paidOff && (
                <div className="debt-actions">
                  <button 
                    onClick={() => setPaymentForm({ 
                      show: true, 
                      debtId: debt.id, 
                      amount: debt.minimumPayment.toFixed(2),
                      date: '' 
                    })}
                    className="btn btn-primary"
                  >
                    Pay ${debt.minimumPayment.toFixed(2)}
                  </button>
                  <button 
                    onClick={() => setPaymentForm({ 
                      show: true, 
                      debtId: debt.id, 
                      amount: '',
                      date: '' 
                    })}
                    className="btn btn-secondary"
                  >
                    Custom Payment
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {debts.length === 0 && (
        <div className="empty-state">
          <p>No debts tracked yet. Add your first debt to get started!</p>
        </div>
      )}
    </div>
  );
};

export default DebtManager;