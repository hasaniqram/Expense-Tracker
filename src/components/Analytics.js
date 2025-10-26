import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '../styles/Advanced.css';

const Analytics = ({ transactions = [] }) => {
  const [timeFrame, setTimeFrame] = useState('monthly');

  const calculateSavingsRate = () => {
    const totalIncome = transactions
      .filter(t => t && t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    
    const totalExpenses = transactions
      .filter(t => t && t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    
    return totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0;
  };

  const getCategoryData = () => {
    const categoryMap = {};
    
    transactions.forEach(transaction => {
      if (transaction && transaction.type === 'expense' && transaction.category) {
        const category = transaction.category;
        categoryMap[category] = (categoryMap[category] || 0) + parseFloat(transaction.amount || 0);
      }
    });

    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  };

  const getMonthlyData = () => {
    const monthlyData = {};
    
    transactions.forEach(transaction => {
      if (transaction && transaction.date) {
        const date = new Date(transaction.date);
        const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        
        if (!monthlyData[monthYear]) {
          monthlyData[monthYear] = { income: 0, expenses: 0 };
        }
        
        if (transaction.type === 'income') {
          monthlyData[monthYear].income += parseFloat(transaction.amount || 0);
        } else {
          monthlyData[monthYear].expenses += parseFloat(transaction.amount || 0);
        }
      }
    });

    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        month: `${month.split('-')[1]}/${month.split('-')[0].slice(2)}`,
        income: parseFloat(data.income.toFixed(2)),
        expenses: parseFloat(data.expenses.toFixed(2))
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  };

  const categoryData = getCategoryData();
  const monthlyData = getMonthlyData();
  const savingsRate = calculateSavingsRate();

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (transactions.length === 0) {
    return (
      <div className="analytics-section">
        <h2>Analytics</h2>
        <div className="empty-state">
          <p>Add some transactions to see analytics and insights!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-section">
      <h2>Financial Analytics</h2>
      
      <div className="analytics-controls">
        <label>Time Frame:</label>
        <select value={timeFrame} onChange={(e) => setTimeFrame(e.target.value)}>
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Savings Rate</h3>
          <p className="metric-value">{savingsRate}%</p>
        </div>
        
        <div className="metric-card">
          <h3>Total Transactions</h3>
          <p className="metric-value">{transactions.length}</p>
        </div>
        
        <div className="metric-card">
          <h3>Active Categories</h3>
          <p className="metric-value">{new Set(transactions.map(t => t.category).filter(Boolean)).size}</p>
        </div>
      </div>

      <div className="charts-grid">
        {categoryData.length > 0 && (
          <div className="chart-container">
            <h3>Spending by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {monthlyData.length > 0 && (
          <div className="chart-container">
            <h3>Income vs Expenses</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                <Legend />
                <Bar dataKey="income" fill="#4CAF50" name="Income" />
                <Bar dataKey="expenses" fill="#F44336" name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;