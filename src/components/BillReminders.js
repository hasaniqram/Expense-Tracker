import React, { useState, useEffect } from 'react';
import '../styles/Advanced.css';

const BillReminders = ({ onAddTransaction }) => {
  const [bills, setBills] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    dueDate: '',
    category: 'Utilities',
    isRecurring: true,
    recurrence: 'monthly'
  });

  useEffect(() => {
    const storedBills = localStorage.getItem('expenseTrackerBills');
    if (storedBills) {
      setBills(JSON.parse(storedBills));
    }
  }, []);

  const saveBills = (updatedBills) => {
    setBills(updatedBills);
    localStorage.setItem('expenseTrackerBills', JSON.stringify(updatedBills));
  };

  const addBill = (e) => {
    e.preventDefault();
    const bill = {
      id: Date.now().toString(),
      ...newBill,
      amount: parseFloat(newBill.amount),
      isPaid: false,
      createdAt: new Date().toISOString()
    };
    
    saveBills([...bills, bill]);
    setNewBill({ name: '', amount: '', dueDate: '', category: 'Utilities', isRecurring: true, recurrence: 'monthly' });
    setShowForm(false);
  };

  const markAsPaid = (billId) => {
    const bill = bills.find(b => b.id === billId);
    if (bill) {
      // Add as transaction
      onAddTransaction({
        description: bill.name,
        amount: bill.amount,
        type: 'expense',
        category: bill.category,
        date: new Date().toISOString()
      });

      // Update bill status
      const updatedBills = bills.map(b => 
        b.id === billId 
          ? { ...b, isPaid: true, paidDate: new Date().toISOString() }
          : b
      );
      saveBills(updatedBills);
    }
  };

  const getUpcomingBills = () => {
    const today = new Date();
    return bills
      .filter(bill => !bill.isPaid && new Date(bill.dueDate) >= today)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  };

  const getOverdueBills = () => {
    const today = new Date();
    return bills.filter(bill => !bill.isPaid && new Date(bill.dueDate) < today);
  };

  const upcomingBills = getUpcomingBills();
  const overdueBills = getOverdueBills();

  return (
    <div className="bills-section">
      <div className="section-header">
        <h2>Bill Reminders</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add Bill'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addBill} className="bill-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Bill name"
              value={newBill.name}
              onChange={(e) => setNewBill({...newBill, name: e.target.value})}
              required
            />
            <input
              type="number"
              placeholder="Amount"
              value={newBill.amount}
              onChange={(e) => setNewBill({...newBill, amount: e.target.value})}
              required
              min="0"
              step="0.01"
            />
            <input
              type="date"
              value={newBill.dueDate}
              onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})}
              required
            />
            <select
              value={newBill.category}
              onChange={(e) => setNewBill({...newBill, category: e.target.value})}
            >
              <option value="Utilities">Utilities</option>
              <option value="Rent">Rent/Mortgage</option>
              <option value="Insurance">Insurance</option>
              <option value="Subscription">Subscription</option>
              <option value="Loan">Loan Payment</option>
            </select>
          </div>
          <div className="form-row">
            <label>
              <input
                type="checkbox"
                checked={newBill.isRecurring}
                onChange={(e) => setNewBill({...newBill, isRecurring: e.target.checked})}
              />
              Recurring Bill
            </label>
            {newBill.isRecurring && (
              <select
                value={newBill.recurrence}
                onChange={(e) => setNewBill({...newBill, recurrence: e.target.value})}
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            )}
          </div>
          <button type="submit" className="btn btn-primary">Add Bill</button>
        </form>
      )}

      {overdueBills.length > 0 && (
        <div className="bills-group">
          <h3 className="overdue">Overdue Bills</h3>
          {overdueBills.map(bill => (
            <div key={bill.id} className="bill-item overdue">
              <div className="bill-info">
                <h4>{bill.name}</h4>
                <p>Due: {new Date(bill.dueDate).toLocaleDateString()} • ${bill.amount}</p>
              </div>
              <button 
                onClick={() => markAsPaid(bill.id)}
                className="btn btn-danger"
              >
                Mark Paid
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="bills-group">
        <h3>Upcoming Bills</h3>
        {upcomingBills.length > 0 ? (
          upcomingBills.map(bill => (
            <div key={bill.id} className="bill-item">
              <div className="bill-info">
                <h4>{bill.name}</h4>
                <p>Due: {new Date(bill.dueDate).toLocaleDateString()} • ${bill.amount}</p>
                {bill.isRecurring && <span className="recurring-badge">Recurring</span>}
              </div>
              <button 
                onClick={() => markAsPaid(bill.id)}
                className="btn btn-primary"
              >
                Mark Paid
              </button>
            </div>
          ))
        ) : (
          <p className="no-bills">No upcoming bills</p>
        )}
      </div>
    </div>
  );
};

export default BillReminders;