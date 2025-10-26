import React, { useState, useEffect } from 'react';
import '../styles/Advanced.css';

const FinancialGoals = ({ transactions }) => {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: '',
    category: 'savings'
  });

  useEffect(() => {
    const storedGoals = localStorage.getItem('expenseTrackerGoals');
    if (storedGoals) {
      setGoals(JSON.parse(storedGoals));
    }
  }, []);

  const saveGoals = (updatedGoals) => {
    setGoals(updatedGoals);
    localStorage.setItem('expenseTrackerGoals', JSON.stringify(updatedGoals));
  };

  const addGoal = (e) => {
    e.preventDefault();
    const goal = {
      id: Date.now().toString(),
      ...newGoal,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: parseFloat(newGoal.currentAmount),
      createdAt: new Date().toISOString()
    };
    
    saveGoals([...goals, goal]);
    setNewGoal({ name: '', targetAmount: '', currentAmount: '0', deadline: '', category: 'savings' });
    setShowForm(false);
  };

  const updateGoalProgress = (goalId, amount) => {
    const updatedGoals = goals.map(goal => {
      if (goal.id === goalId) {
        return {
          ...goal,
          currentAmount: Math.min(goal.currentAmount + amount, goal.targetAmount)
        };
      }
      return goal;
    });
    saveGoals(updatedGoals);
  };

  const deleteGoal = (id) => {
    saveGoals(goals.filter(goal => goal.id !== id));
  };

  const calculateProgress = (goal) => {
    return (goal.currentAmount / goal.targetAmount) * 100;
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const targetDate = new Date(deadline);
    const diffTime = targetDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="goals-section">
      <div className="section-header">
        <h2>Financial Goals</h2>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'Cancel' : 'Add Goal'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={addGoal} className="goal-form">
          <div className="form-grid">
            <input
              type="text"
              placeholder="Goal name"
              value={newGoal.name}
              onChange={(e) => setNewGoal({...newGoal, name: e.target.value})}
              required
            />
            <input
              type="number"
              placeholder="Target amount"
              value={newGoal.targetAmount}
              onChange={(e) => setNewGoal({...newGoal, targetAmount: e.target.value})}
              required
              min="1"
            />
            <input
              type="date"
              value={newGoal.deadline}
              onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})}
              required
            />
            <select
              value={newGoal.category}
              onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
            >
              <option value="savings">Savings</option>
              <option value="debt">Debt Payment</option>
              <option value="investment">Investment</option>
              <option value="purchase">Major Purchase</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Create Goal</button>
        </form>
      )}

      <div className="goals-grid">
        {goals.map(goal => {
          const progress = calculateProgress(goal);
          const daysRemaining = getDaysRemaining(goal.deadline);
          
          return (
            <div key={goal.id} className="goal-card">
              <div className="goal-header">
                <h3>{goal.name}</h3>
                <span className={`goal-category ${goal.category}`}>{goal.category}</span>
              </div>
              
              <div className="goal-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  <span>${goal.currentAmount.toFixed(2)}</span>
                  <span>${goal.targetAmount.toFixed(2)}</span>
                </div>
                <div className="progress-percentage">{progress.toFixed(1)}%</div>
              </div>

              <div className="goal-meta">
                <span>Due in {daysRemaining} days</span>
                <div className="goal-actions">
                  <button 
                    onClick={() => updateGoalProgress(goal.id, 100)}
                    className="btn btn-small"
                  >
                    +$100
                  </button>
                  <button 
                    onClick={() => deleteGoal(goal.id)}
                    className="btn btn-danger btn-small"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FinancialGoals;