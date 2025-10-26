import React from 'react';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/Advanced.css';

const Charts = ({ transactions }) => {
  const calculateCategoryData = () => {
    const categoryMap = {};
    
    transactions.forEach(transaction => {
      if (transaction.type === 'expense') {
        const category = transaction.category || 'Uncategorized';
        categoryMap[category] = (categoryMap[category] || 0) + parseFloat(transaction.amount);
      }
    });

    return Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2))
    }));
  };

  const calculateMonthlyData = () => {
    const monthlyMap = {};
    
    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthYear = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      if (!monthlyMap[monthYear]) {
        monthlyMap[monthYear] = { income: 0, expenses: 0 };
      }
      
      if (transaction.type === 'income') {
        monthlyMap[monthYear].income += parseFloat(transaction.amount);
      } else {
        monthlyMap[monthYear].expenses += parseFloat(transaction.amount);
      }
    });

    return Object.entries(monthlyMap).map(([month, data]) => ({
      month,
      income: parseFloat(data.income.toFixed(2)),
      expenses: parseFloat(data.expenses.toFixed(2))
    }));
  };

  const categoryData = calculateCategoryData();
  const monthlyData = calculateMonthlyData();

  if (transactions.length === 0) {
    return (
      <div className="charts-section">
        <h2>Financial Overview</h2>
        <div className="empty-charts">
          <p>Add transactions to see charts and insights</p>
        </div>
      </div>
    );
  }

  return (
    <div className="charts-section">
      <h2>Financial Overview</h2>
      
      <div className="charts-grid">
        {categoryData.length > 0 && (
          <div className="chart-container">
            <h3>Expenses by Category</h3>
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

export default Charts;