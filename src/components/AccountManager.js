// components/AccountManager.js
import React, { useState, useEffect } from 'react';
import { FiPlus, FiCreditCard, FiTrendingUp, FiPocket } from 'react-icons/fi';
import '../styles/Advanced.css';

const AccountManager = ({ transactions, onTransactionUpdate }) => {
  const [accounts, setAccounts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [transferForm, setTransferForm] = useState({ show: false, from: '', to: '', amount: '' });
  const [newAccount, setNewAccount] = useState({
    name: '',
    type: 'checking',
    balance: '',
    currency: 'USD'
  });

  useEffect(() => {
    const storedAccounts = localStorage.getItem('expenseTrackerAccounts');
    if (storedAccounts) {
      setAccounts(JSON.parse(storedAccounts));
    }
  }, []);

  const saveAccounts = (updatedAccounts) => {
    setAccounts(updatedAccounts);
    localStorage.setItem('expenseTrackerAccounts', JSON.stringify(updatedAccounts));
  };

  const addAccount = (e) => {
    e.preventDefault();
    const account = {
      id: Date.now().toString(),
      ...newAccount,
      balance: parseFloat(newAccount.balance) || 0,
      currentBalance: parseFloat(newAccount.balance) || 0,
      createdAt: new Date().toISOString()
    };
    
    saveAccounts([...accounts, account]);
    setNewAccount({ name: '', type: 'checking', balance: '', currency: 'USD' });
    setShowForm(false);
  };

  const deleteAccount = (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      saveAccounts(accounts.filter(acc => acc.id !== id));
    }
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    const fromAccount = accounts.find(acc => acc.id === transferForm.from);
    const toAccount = accounts.find(acc => acc.id === transferForm.to);
    
    if (fromAccount.currentBalance < parseFloat(transferForm.amount)) {
      alert('Insufficient funds for transfer');
      return;
    }

    // Update account balances
    const updatedAccounts = accounts.map(acc => {
      if (acc.id === transferForm.from) {
        return { ...acc, currentBalance: acc.currentBalance - parseFloat(transferForm.amount) };
      }
      if (acc.id === transferForm.to) {
        return { ...acc, currentBalance: acc.currentBalance + parseFloat(transferForm.amount) };
      }
      return acc;
    });

    // Add transfer as transaction
    const transferTransaction = {
      id: Date.now().toString(),
      description: `Transfer to ${toAccount.name}`,
      amount: parseFloat(transferForm.amount),
      type: 'transfer',
      category: 'Transfer',
      date: new Date().toISOString(),
      fromAccount: fromAccount.name,
      toAccount: toAccount.name
    };

    saveAccounts(updatedAccounts);
    onTransactionUpdate(transferTransaction);
    setTransferForm({ show: false, from: '', to: '', amount: '' });
    alert('Transfer completed successfully!');
  };

  const getAccountIcon = (type) => {
    switch (type) {
      case 'checking': return <FiCreditCard />;
      case 'savings': return <FiTrendingUp />;
      case 'credit': return <FiPocket />;
      default: return <FiCreditCard />;
    }
  };

  const calculateTotalBalance = () => {
    return accounts.reduce((total, acc) => total + acc.currentBalance, 0);
  };

  return (
    <div className="accounts-section">
      <div className="section-header">
        <h2>Account Manager</h2>
        <div>
          <button 
            onClick={() => setTransferForm({ ...transferForm, show: true })}
            className="btn btn-secondary"
          >
            Transfer Funds
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="btn btn-primary"
          >
            <FiPlus /> Add Account
          </button>
        </div>
      </div>

      {/* Total Balance Summary */}
      <div className="total-balance-card">
        <h3>Total Balance</h3>
        <p className="total-amount">${calculateTotalBalance().toFixed(2)}</p>
        <p>Across {accounts.length} accounts</p>
      </div>

      {showForm && (
        <form onSubmit={addAccount} className="account-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Account Name"
              value={newAccount.name}
              onChange={(e) => setNewAccount({...newAccount, name: e.target.value})}
              required
            />
            <select
              value={newAccount.type}
              onChange={(e) => setNewAccount({...newAccount, type: e.target.value})}
            >
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="credit">Credit Card</option>
              <option value="investment">Investment</option>
              <option value="cash">Cash</option>
            </select>
            <input
              type="number"
              placeholder="Initial Balance"
              value={newAccount.balance}
              onChange={(e) => setNewAccount({...newAccount, balance: e.target.value})}
              step="0.01"
            />
            <select
              value={newAccount.currency}
              onChange={(e) => setNewAccount({...newAccount, currency: e.target.value})}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Create Account</button>
        </form>
      )}

      {transferForm.show && (
        <form onSubmit={handleTransfer} className="transfer-form">
          <h3>Transfer Funds</h3>
          <div className="form-grid">
            <select
              value={transferForm.from}
              onChange={(e) => setTransferForm({...transferForm, from: e.target.value})}
              required
            >
              <option value="">From Account</option>
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} (${acc.currentBalance.toFixed(2)})
                </option>
              ))}
            </select>
            <select
              value={transferForm.to}
              onChange={(e) => setTransferForm({...transferForm, to: e.target.value})}
              required
            >
              <option value="">To Account</option>
              {accounts.filter(acc => acc.id !== transferForm.from).map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={transferForm.amount}
              onChange={(e) => setTransferForm({...transferForm, amount: e.target.value})}
              required
              step="0.01"
              min="0.01"
            />
          </div>
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setTransferForm({ show: false, from: '', to: '', amount: '' })}
              className="btn btn-cancel"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">Transfer</button>
          </div>
        </form>
      )}

      <div className="accounts-grid">
        {accounts.map(account => (
          <div key={account.id} className="account-card">
            <div className="account-header">
              <div className="account-icon">
                {getAccountIcon(account.type)}
              </div>
              <div className="account-info">
                <h4>{account.name}</h4>
                <span className="account-type">{account.type}</span>
              </div>
              <button 
                onClick={() => deleteAccount(account.id)}
                className="btn-delete"
              >
                Delete
              </button>
            </div>
            <div className="account-balance">
              <span className="balance-amount">
                ${account.currentBalance.toFixed(2)}
              </span>
              <span className="balance-currency">{account.currency}</span>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="empty-state">
          <p>No accounts yet. Add your first account to get started!</p>
        </div>
      )}
    </div>
  );
};

export default AccountManager;