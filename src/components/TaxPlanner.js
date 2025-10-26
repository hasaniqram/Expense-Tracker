import React, { useState, useEffect, useCallback } from 'react';
import { FiFileText, FiDollarSign, FiCalendar, FiTrendingUp } from 'react-icons/fi';
import '../styles/Advanced.css';

const TaxPlanner = ({ transactions }) => {
  const [taxSettings, setTaxSettings] = useState({
    filingStatus: 'single',
    taxYear: new Date().getFullYear(),
    standardDeduction: 13850, // 2023 single
    taxBrackets: {
      single: [
        { min: 0, max: 11000, rate: 0.10 },
        { min: 11001, max: 44725, rate: 0.12 },
        { min: 44726, max: 95375, rate: 0.22 },
        { min: 95376, max: 182100, rate: 0.24 },
        { min: 182101, max: 231250, rate: 0.32 },
        { min: 231251, max: 578125, rate: 0.35 },
        { min: 578126, max: Infinity, rate: 0.37 }
      ],
      married: [
        { min: 0, max: 22000, rate: 0.10 },
        { min: 22001, max: 89450, rate: 0.12 },
        { min: 89451, max: 190750, rate: 0.22 },
        { min: 190751, max: 364200, rate: 0.24 },
        { min: 364201, max: 462500, rate: 0.32 },
        { min: 462501, max: 693750, rate: 0.35 },
        { min: 693751, max: Infinity, rate: 0.37 }
      ]
    }
  });

  const [deductions, setDeductions] = useState([]);
  const [showDeductionForm, setShowDeductionForm] = useState(false);
  const [newDeduction, setNewDeduction] = useState({
    category: '',
    amount: '',
    description: '',
    date: '',
    receipt: ''
  });

  const saveDeductions = (updatedDeductions) => {
    setDeductions(updatedDeductions);
    localStorage.setItem('expenseTrackerDeductions', JSON.stringify(updatedDeductions));
  };

  const autoCategorizeDeductions = useCallback(() => {
    const deductibleCategories = {
      'Charity': ['Donation', 'Charity', 'Non-profit'],
      'Medical': ['Medical', 'Dental', 'Vision', 'Prescription', 'Health Insurance'],
      'Education': ['Tuition', 'Student Loan Interest', 'Books', 'Course'],
      'Home Office': ['Internet', 'Phone', 'Utilities', 'Office Supplies'],
      'Business': ['Business Expense', 'Professional Development', 'Conference'],
      'Retirement': ['IRA Contribution', '401k', 'Retirement']
    };

    const autoDeductions = [];
    const currentYear = new Date().getFullYear();

    transactions.forEach(trans => {
      if (trans && trans.type === 'expense') {
        for (const [category, keywords] of Object.entries(deductibleCategories)) {
          const matchesKeyword = keywords.some(keyword => 
            trans.description.toLowerCase().includes(keyword.toLowerCase()) ||
            (trans.category && trans.category.toLowerCase().includes(keyword.toLowerCase()))
          );

          if (matchesKeyword) {
            const transDate = new Date(trans.date);
            if (transDate.getFullYear() === currentYear) {
              autoDeductions.push({
                id: `auto_${trans.id}`,
                category,
                amount: trans.amount,
                description: trans.description,
                date: trans.date,
                autoCategorized: true,
                transactionId: trans.id
              });
              break;
            }
          }
        }
      }
    });

    setDeductions(autoDeductions);
    saveDeductions(autoDeductions);
  }, [transactions]);

  // Single useEffect with proper dependencies
  useEffect(() => {
    const storedDeductions = localStorage.getItem('expenseTrackerDeductions');
    if (storedDeductions) {
      setDeductions(JSON.parse(storedDeductions));
    } else {
      // Auto-categorize deductible expenses
      autoCategorizeDeductions();
    }
  }, [autoCategorizeDeductions]); // Include the function in dependencies

  const addDeduction = (e) => {
    e.preventDefault();
    const deduction = {
      id: Date.now().toString(),
      ...newDeduction,
      amount: parseFloat(newDeduction.amount),
      date: newDeduction.date || new Date().toISOString().split('T')[0],
      autoCategorized: false
    };
    
    saveDeductions([...deductions, deduction]);
    setNewDeduction({ category: '', amount: '', description: '', date: '', receipt: '' });
    setShowDeductionForm(false);
  };

  const calculateTaxableIncome = () => {
    const yearTransactions = transactions.filter(trans => 
      trans && new Date(trans.date).getFullYear() === taxSettings.taxYear
    );

    const totalIncome = yearTransactions
      .filter(trans => trans.type === 'income')
      .reduce((sum, trans) => sum + (trans.amount || 0), 0);

    const totalDeductions = deductions
      .filter(ded => new Date(ded.date).getFullYear() === taxSettings.taxYear)
      .reduce((sum, ded) => sum + (ded.amount || 0), 0);

    const itemizedDeductions = Math.max(totalDeductions, taxSettings.standardDeduction);
    
    return Math.max(0, totalIncome - itemizedDeductions);
  };

  const calculateTaxLiability = () => {
    const taxableIncome = calculateTaxableIncome();
    const brackets = taxSettings.taxBrackets[taxSettings.filingStatus];
    
    let tax = 0;
    let remainingIncome = taxableIncome;

    for (const bracket of brackets) {
      if (remainingIncome <= 0) break;

      const bracketAmount = Math.min(
        bracket.max === Infinity ? remainingIncome : bracket.max - bracket.min + 1,
        remainingIncome
      );

      tax += bracketAmount * bracket.rate;
      remainingIncome -= bracketAmount;
    }

    return tax;
  };

  const getDeductionSummary = () => {
    const currentYearDeductions = deductions.filter(ded => 
      ded && new Date(ded.date).getFullYear() === taxSettings.taxYear
    );

    const byCategory = {};
    currentYearDeductions.forEach(ded => {
      byCategory[ded.category] = (byCategory[ded.category] || 0) + (ded.amount || 0);
    });

    const totalDeductions = currentYearDeductions.reduce((sum, ded) => sum + (ded.amount || 0), 0);

    return {
      total: totalDeductions,
      byCategory,
      standardDeduction: taxSettings.standardDeduction,
      shouldItemize: totalDeductions > taxSettings.standardDeduction
    };
  };

  const generateTaxReport = () => {
    const taxableIncome = calculateTaxableIncome();
    const taxLiability = calculateTaxLiability();
    const deductionSummary = getDeductionSummary();

    const report = {
      taxYear: taxSettings.taxYear,
      filingStatus: taxSettings.filingStatus,
      totalIncome: transactions
        .filter(trans => trans && trans.type === 'income' && new Date(trans.date).getFullYear() === taxSettings.taxYear)
        .reduce((sum, trans) => sum + (trans.amount || 0), 0),
      totalDeductions: deductionSummary.total,
      standardDeduction: taxSettings.standardDeduction,
      itemizedDeductions: deductionSummary.shouldItemize ? deductionSummary.total : 0,
      taxableIncome,
      estimatedTax: taxLiability,
      deductionBreakdown: deductionSummary.byCategory
    };

    // Download as JSON
    const dataStr = JSON.stringify(report, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tax-report-${taxSettings.taxYear}.json`;
    link.click();
    URL.revokeObjectURL(url);

    alert(`Tax report for ${taxSettings.taxYear} generated successfully!`);
  };

  const deductionSummary = getDeductionSummary();

  return (
    <div className="tax-planner">
      <div className="section-header">
        <h2>Tax Planning</h2>
        <div>
          <button 
            onClick={autoCategorizeDeductions}
            className="btn btn-secondary"
          >
            Auto-Categorize
          </button>
          <button 
            onClick={() => setShowDeductionForm(!showDeductionForm)}
            className="btn btn-primary"
          >
            Add Deduction
          </button>
        </div>
      </div>

      {/* Tax Settings */}
      <div className="tax-settings">
        <h3>Tax Settings</h3>
        <div className="settings-grid">
          <div className="setting-group">
            <label>Tax Year</label>
            <select
              value={taxSettings.taxYear}
              onChange={(e) => setTaxSettings({...taxSettings, taxYear: parseInt(e.target.value)})}
            >
              {[2023, 2024, 2025].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
          <div className="setting-group">
            <label>Filing Status</label>
            <select
              value={taxSettings.filingStatus}
              onChange={(e) => setTaxSettings({...taxSettings, filingStatus: e.target.value})}
            >
              <option value="single">Single</option>
              <option value="married">Married Filing Jointly</option>
            </select>
          </div>
          <div className="setting-group">
            <label>Standard Deduction</label>
            <input
              type="number"
              value={taxSettings.standardDeduction}
              onChange={(e) => setTaxSettings({...taxSettings, standardDeduction: parseInt(e.target.value)})}
            />
          </div>
        </div>
      </div>

      {/* Tax Summary */}
      <div className="tax-summary">
        <div className="summary-card">
          <FiTrendingUp className="summary-icon" />
          <h3>Taxable Income</h3>
          <p className="summary-amount">${calculateTaxableIncome().toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <FiDollarSign className="summary-icon" />
          <h3>Estimated Tax</h3>
          <p className="summary-amount">${calculateTaxLiability().toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <FiFileText className="summary-icon" />
          <h3>Deductions</h3>
          <p className="summary-amount">${deductionSummary.total.toFixed(2)}</p>
          <p className="summary-subtitle">
            {deductionSummary.shouldItemize ? 'Itemizing' : 'Taking Standard'}
          </p>
        </div>
        <div className="summary-card">
          <FiCalendar className="summary-icon" />
          <h3>Savings</h3>
          <p className="summary-amount positive">
            ${(deductionSummary.shouldItemize ? deductionSummary.total - taxSettings.standardDeduction : 0).toFixed(2)}
          </p>
        </div>
      </div>

      {showDeductionForm && (
        <form onSubmit={addDeduction} className="deduction-form">
          <h3>Add Tax Deduction</h3>
          <div className="form-grid">
            <select
              value={newDeduction.category}
              onChange={(e) => setNewDeduction({...newDeduction, category: e.target.value})}
              required
            >
              <option value="">Select Category</option>
              <option value="Charity">Charitable Contributions</option>
              <option value="Medical">Medical Expenses</option>
              <option value="Education">Education Expenses</option>
              <option value="Home Office">Home Office</option>
              <option value="Business">Business Expenses</option>
              <option value="Retirement">Retirement Contributions</option>
              <option value="State Taxes">State & Local Taxes</option>
              <option value="Mortgage Interest">Mortgage Interest</option>
            </select>
            <input
              type="number"
              placeholder="Amount"
              value={newDeduction.amount}
              onChange={(e) => setNewDeduction({...newDeduction, amount: e.target.value})}
              required
              step="0.01"
              min="0"
            />
            <input
              type="text"
              placeholder="Description"
              value={newDeduction.description}
              onChange={(e) => setNewDeduction({...newDeduction, description: e.target.value})}
              required
            />
            <input
              type="date"
              value={newDeduction.date}
              onChange={(e) => setNewDeduction({...newDeduction, date: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Receipt Info (optional)"
              value={newDeduction.receipt}
              onChange={(e) => setNewDeduction({...newDeduction, receipt: e.target.value})}
            />
          </div>
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setShowDeductionForm(false)}
              className="btn btn-cancel"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">Add Deduction</button>
          </div>
        </form>
      )}

      {/* Deduction Strategy */}
      <div className="deduction-strategy">
        <h3>Deduction Strategy</h3>
        <div className={`strategy-card ${deductionSummary.shouldItemize ? 'itemizing' : 'standard'}`}>
          <h4>
            {deductionSummary.shouldItemize ? 'Itemize Deductions' : 'Take Standard Deduction'}
          </h4>
          <p>
            {deductionSummary.shouldItemize 
              ? `You'll save more by itemizing ($${deductionSummary.total.toFixed(2)}) vs standard deduction ($${taxSettings.standardDeduction.toFixed(2)})`
              : `Standard deduction ($${taxSettings.standardDeduction.toFixed(2)}) is better than your itemized deductions ($${deductionSummary.total.toFixed(2)})`
            }
          </p>
          <div className="savings-amount">
            Potential Savings: ${Math.max(0, deductionSummary.total - taxSettings.standardDeduction).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Deduction Breakdown */}
      <div className="deduction-breakdown">
        <h3>Deduction Breakdown</h3>
        <div className="breakdown-chart">
          {Object.entries(deductionSummary.byCategory).map(([category, amount]) => (
            <div key={category} className="breakdown-item">
              <div className="breakdown-header">
                <span className="category-name">{category}</span>
                <span className="category-amount">${amount.toFixed(2)}</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${(amount / Math.max(deductionSummary.total, 1)) * 100}%`,
                    backgroundColor: getCategoryColor(category)
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deductions List */}
      <div className="deductions-list">
        <div className="list-header">
          <h3>Tracked Deductions</h3>
          <button onClick={generateTaxReport} className="btn btn-primary">
            <FiFileText /> Generate Tax Report
          </button>
        </div>
        {deductions
          .filter(ded => ded && new Date(ded.date).getFullYear() === taxSettings.taxYear)
          .map(deduction => (
            <div key={deduction.id} className="deduction-item">
              <div className="deduction-info">
                <h4>{deduction.description}</h4>
                <p>
                  <strong>${deduction.amount.toFixed(2)}</strong> • 
                  {deduction.category} • 
                  {new Date(deduction.date).toLocaleDateString()}
                  {deduction.autoCategorized && <span className="auto-badge">Auto</span>}
                </p>
                {deduction.receipt && <p>Receipt: {deduction.receipt}</p>}
              </div>
              <div className="deduction-actions">
                {!deduction.autoCategorized && (
                  <button 
                    onClick={() => saveDeductions(deductions.filter(d => d.id !== deduction.id))}
                    className="btn btn-danger btn-small"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      {deductions.length === 0 && (
        <div className="empty-state">
          <p>No deductions tracked yet. Add deductions or use auto-categorize to find tax-deductible expenses.</p>
        </div>
      )}
    </div>
  );
};

// Helper function for category colors
const getCategoryColor = (category) => {
  const colors = {
    'Charity': '#ef4444',
    'Medical': '#3b82f6',
    'Education': '#8b5cf6',
    'Home Office': '#10b981',
    'Business': '#f59e0b',
    'Retirement': '#6366f1',
    'State Taxes': '#ec4899',
    'Mortgage Interest': '#14b8a6'
  };
  return colors[category] || '#6b7280';
};

export default TaxPlanner;