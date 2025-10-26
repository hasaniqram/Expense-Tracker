import React, { useState, useEffect, useMemo } from 'react';
import '../styles/Advanced.css';

const BudgetPlanner = ({ transactions = [], budgets: externalBudgets, onBudgetsChange }) => {
  const [budgets, setBudgets] = useState(externalBudgets || []);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});
  const [newBudget, setNewBudget] = useState({
    category: '',
    amount: '',
    period: 'monthly'
  });

  // Sync with external budgets if provided
  useEffect(() => {
    if (externalBudgets) {
      setBudgets(externalBudgets);
    }
  }, [externalBudgets]);

  // Save budgets through callback or internal state
  const saveBudgets = (updatedBudgets) => {
    setBudgets(updatedBudgets);
    if (onBudgetsChange) {
      onBudgetsChange(updatedBudgets);
    }
  };

  // Memoized calculation to prevent unnecessary re-renders
  const calculateCategorySpending = useMemo(() => {
    return (category) => {
      if (!transactions || !Array.isArray(transactions)) {
        return 0;
      }

      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      return transactions
        .filter(transaction => {
          if (!transaction || transaction.type !== 'expense') return false;
          if (transaction.category !== category) return false;
          
          try {
            const transDate = new Date(transaction.date);
            return transDate.getMonth() === currentMonth && 
                   transDate.getFullYear() === currentYear;
          } catch {
            return false;
          }
        })
        .reduce((sum, transaction) => {
          const amount = parseFloat(transaction.amount);
          return sum + (isNaN(amount) ? 0 : amount);
        }, 0);
    };
  }, [transactions]);

  const validateForm = () => {
    const newErrors = {};

    if (!newBudget.category || newBudget.category.trim() === '') {
      newErrors.category = 'Please select a category';
    }

    const amount = parseFloat(newBudget.amount);
    if (!newBudget.amount || isNaN(amount) || amount <= 0) {
      newErrors.amount = 'Please enter a valid positive amount';
    }

    // Check for duplicate category
    const isDuplicate = budgets.some(
      budget => budget.category === newBudget.category
    );
    if (isDuplicate) {
      newErrors.category = 'Budget for this category already exists';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addBudget = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const budget = {
      id: Date.now().toString(),
      category: newBudget.category.trim(),
      amount: parseFloat(newBudget.amount),
      period: newBudget.period,
      createdAt: new Date().toISOString()
    };
    
    saveBudgets([...budgets, budget]);
    setNewBudget({ category: '', amount: '', period: 'monthly' });
    setErrors({});
    setShowForm(false);
  };

  const deleteBudget = (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      saveBudgets(budgets.filter(budget => budget.id !== id));
    }
  };

  const getProgressColor = (spent, budget) => {
    if (budget <= 0) return '#6b7280'; // Gray for invalid budget
    
    const percentage = (spent / budget) * 100;
    if (percentage >= 100) return '#ef4444'; // Red - over budget
    if (percentage >= 90) return '#f59e0b'; // Orange - warning
    if (percentage >= 75) return '#eab308'; // Yellow - caution
    return '#10b981'; // Green - good
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBudget(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="budget-planner">
      <div className="section-header">
        <h2>Budget Planner</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
          aria-label={showForm ? 'Cancel adding budget' : 'Add new budget'}
        >
          {showForm ? 'Cancel' : 'Add Budget'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addBudget} className="budget-form" noValidate>
          <div className="form-row">
            <div className="form-group">
              <select
                name="category"
                value={newBudget.category}
                onChange={handleInputChange}
                required
                aria-label="Budget category"
                className={errors.category ? 'error' : ''}
              >
                <option value="">Select Category</option>
                <option value="Food">Food & Dining</option>
                <option value="Transportation">Transportation</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Utilities">Utilities</option>
                <option value="Shopping">Shopping</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Housing">Housing</option>
                <option value="Education">Education</option>
                <option value="Personal">Personal Care</option>
                <option value="Other">Other</option>
              </select>
              {errors.category && (
                <span className="error-text">{errors.category}</span>
              )}
            </div>
            
            <div className="form-group">
              <input
                type="number"
                name="amount"
                placeholder="Budget Amount"
                value={newBudget.amount}
                onChange={handleInputChange}
                required
                min="0.01"
                step="0.01"
                aria-label="Budget amount"
                className={errors.amount ? 'error' : ''}
              />
              {errors.amount && (
                <span className="error-text">{errors.amount}</span>
              )}
            </div>
            
            <div className="form-group">
              <select
                name="period"
                value={newBudget.period}
                onChange={handleInputChange}
                aria-label="Budget period"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary">
            Save Budget
          </button>
        </form>
      )}

      <div className="budgets-list">
        {budgets.length === 0 ? (
          <div className="empty-state">
            <p>No budgets set yet. Create your first budget to track spending!</p>
          </div>
        ) : (
          budgets.map(budget => {
            const spent = calculateCategorySpending(budget.category);
            const remaining = budget.amount - spent;
            const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
            const isOverBudget = spent > budget.amount;
            
            return (
              <div 
                key={budget.id} 
                className={`budget-item ${isOverBudget ? 'over-budget' : ''}`}
              >
                <div className="budget-info">
                  <h4>{budget.category}</h4>
                  <div className="budget-amounts">
                    <p className="spent">
                      Spent: <strong>${spent.toFixed(2)}</strong>
                    </p>
                    <p className="total">
                      Budget: <strong>${budget.amount.toFixed(2)}</strong>
                    </p>
                    <p className={`remaining ${remaining < 0 ? 'negative' : 'positive'}`}>
                      {remaining < 0 ? 'Over' : 'Remaining'}: 
                      <strong> ${Math.abs(remaining).toFixed(2)}</strong>
                    </p>
                  </div>
                </div>
                
                <div className="progress-section">
                  <div className="progress-bar" role="progressbar" 
                       aria-valuenow={Math.min(percentage, 100)} 
                       aria-valuemin="0" 
                       aria-valuemax="100">
                    <div 
                      className="progress-fill"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                        backgroundColor: getProgressColor(spent, budget.amount)
                      }}
                    ></div>
                  </div>
                  <span className="progress-text">
                    {percentage.toFixed(1)}% used
                  </span>
                </div>
                
                <button 
                  onClick={() => deleteBudget(budget.id)}
                  className="btn-delete"
                  aria-label={`Delete ${budget.category} budget`}
                >
                  Delete
                </button>
              </div>
            );
          })
        )}
      </div>

      {budgets.length > 0 && (
        <div className="budget-summary">
          <h3>Budget Summary</h3>
          <div className="summary-stats">
            <div className="stat">
              <span>Total Budgeted:</span>
              <strong>${budgets.reduce((sum, b) => sum + b.amount, 0).toFixed(2)}</strong>
            </div>
            <div className="stat">
              <span>Total Spent:</span>
              <strong>
                ${budgets.reduce((sum, b) => sum + calculateCategorySpending(b.category), 0).toFixed(2)}
              </strong>
            </div>
            <div className="stat">
              <span>Categories:</span>
              <strong>{budgets.length}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Default props
BudgetPlanner.defaultProps = {
  transactions: [],
  budgets: [],
  onBudgetsChange: null
};

export default BudgetPlanner;