// components/AdvancedReports.js
import React, { useState } from 'react';
import { FiDownload, FiFileText, FiPieChart } from 'react-icons/fi';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import '../styles/Advanced.css';

const AdvancedReports = ({ transactions }) => {
  const [reportType, setReportType] = useState('monthly');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });

  const generatePDFReport = () => {
    const doc = new jsPDF();
    const filteredTransactions = filterTransactionsByDate();
    
    // Title
    doc.setFontSize(20);
    doc.text('Financial Report', 105, 15, { align: 'center' });
    
    // Summary Section
    doc.setFontSize(12);
    doc.text(`Period: ${dateRange.start} to ${dateRange.end}`, 14, 25);
    doc.text(`Total Transactions: ${filteredTransactions.length}`, 14, 32);
    
    const summary = calculateFinancialSummary(filteredTransactions);
    doc.text(`Total Income: $${summary.income.toFixed(2)}`, 14, 39);
    doc.text(`Total Expenses: $${summary.expenses.toFixed(2)}`, 14, 46);
    doc.text(`Net Balance: $${summary.balance.toFixed(2)}`, 14, 53);
    
    // Transactions Table
    doc.autoTable({
      startY: 60,
      head: [['Date', 'Description', 'Amount', 'Type', 'Category']],
      body: filteredTransactions.map(trans => [
        new Date(trans.date).toLocaleDateString(),
        trans.description,
        `$${trans.amount.toFixed(2)}`,
        trans.type,
        trans.category || 'Uncategorized'
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [66, 135, 245] }
    });
    
    // Category Breakdown
    const categoryData = getCategoryBreakdown(filteredTransactions);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 10,
      head: [['Category', 'Amount', 'Percentage']],
      body: categoryData.map(item => [
        item.name,
        `$${item.value.toFixed(2)}`,
        `${((item.value / summary.expenses) * 100).toFixed(1)}%`
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [76, 175, 80] }
    });
    
    doc.save(`financial-report-${dateRange.start}-to-${dateRange.end}.pdf`);
  };

  const exportToExcel = () => {
    const filteredTransactions = filterTransactionsByDate();
    const workbook = XLSX.utils.book_new();
    
    // Main Transactions Sheet
    const transactionsData = filteredTransactions.map(trans => ({
      Date: new Date(trans.date).toLocaleDateString(),
      Description: trans.description,
      Amount: trans.amount,
      Type: trans.type,
      Category: trans.category || 'Uncategorized',
      'Account': trans.account || 'Default'
    }));
    
    const transactionSheet = XLSX.utils.json_to_sheet(transactionsData);
    XLSX.utils.book_append_sheet(workbook, transactionSheet, 'Transactions');
    
    // Summary Sheet
    const summary = calculateFinancialSummary(filteredTransactions);
    const categoryData = getCategoryBreakdown(filteredTransactions);
    
    const summaryData = [
      ['Financial Summary', ''],
      ['Period', `${dateRange.start} to ${dateRange.end}`],
      ['Total Transactions', filteredTransactions.length],
      ['Total Income', summary.income],
      ['Total Expenses', summary.expenses],
      ['Net Balance', summary.balance],
      ['', ''],
      ['Category Breakdown', '']
    ];
    
    categoryData.forEach(item => {
      summaryData.push([item.name, item.value]);
    });
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Pivot Table - Monthly Summary
    const monthlyData = getMonthlySummary(filteredTransactions);
    const monthlySheet = XLSX.utils.json_to_sheet(monthlyData);
    XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Summary');
    
    XLSX.writeFile(workbook, `financial-report-${dateRange.start}-to-${dateRange.end}.xlsx`);
  };

  const filterTransactionsByDate = () => {
    return transactions.filter(trans => {
      const transDate = new Date(trans.date).toISOString().split('T')[0];
      return transDate >= dateRange.start && transDate <= dateRange.end;
    });
  };

  const calculateFinancialSummary = (transList) => {
    const income = transList
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transList
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expenses, balance: income - expenses };
  };

  const getCategoryBreakdown = (transList) => {
    const categoryMap = {};
    transList
      .filter(t => t.type === 'expense' && t.category)
      .forEach(t => {
        categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
      });
    
    return Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  const getMonthlySummary = (transList) => {
    const monthlyMap = {};
    transList.forEach(trans => {
      const date = new Date(trans.date);
      const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!monthlyMap[monthKey]) {
        monthlyMap[monthKey] = { month: monthKey, income: 0, expenses: 0 };
      }
      
      if (trans.type === 'income') {
        monthlyMap[monthKey].income += trans.amount;
      } else {
        monthlyMap[monthKey].expenses += trans.amount;
      }
    });
    
    return Object.values(monthlyMap).map(month => ({
      Month: month.month,
      Income: month.income,
      Expenses: month.expenses,
      'Net Balance': month.income - month.expenses
    }));
  };

  return (
    <div className="reports-section">
      <h2>Advanced Reports</h2>
      
      <div className="report-controls">
        <div className="control-group">
          <label>Report Type:</label>
          <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        
        <div className="control-group">
          <label>Date Range:</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
          />
          <span>to</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
          />
        </div>
      </div>

      <div className="report-actions">
        <div className="action-card">
          <FiFileText className="action-icon" />
          <h3>PDF Report</h3>
          <p>Comprehensive financial report with charts and tables</p>
          <button onClick={generatePDFReport} className="btn btn-primary">
            <FiDownload /> Generate PDF
          </button>
        </div>
        
        <div className="action-card">
          <FiPieChart className="action-icon" />
          <h3>Excel Export</h3>
          <p>Detailed Excel file with multiple sheets and pivot tables</p>
          <button onClick={exportToExcel} className="btn btn-secondary">
            <FiDownload /> Export to Excel
          </button>
        </div>
      </div>

      <div className="report-preview">
        <h3>Report Preview</h3>
        <div className="preview-stats">
          <div className="preview-stat">
            <span>Transactions</span>
            <strong>{filterTransactionsByDate().length}</strong>
          </div>
          <div className="preview-stat">
            <span>Total Income</span>
            <strong className="positive">
              ${calculateFinancialSummary(filterTransactionsByDate()).income.toFixed(2)}
            </strong>
          </div>
          <div className="preview-stat">
            <span>Total Expenses</span>
            <strong className="negative">
              ${calculateFinancialSummary(filterTransactionsByDate()).expenses.toFixed(2)}
            </strong>
          </div>
          <div className="preview-stat">
            <span>Net Balance</span>
            <strong className={
              calculateFinancialSummary(filterTransactionsByDate()).balance >= 0 ? 'positive' : 'negative'
            }>
              ${calculateFinancialSummary(filterTransactionsByDate()).balance.toFixed(2)}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedReports;