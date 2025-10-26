import React, { useState, useEffect } from "react";
import {
  FiPieChart,
  FiBarChart2,
  FiDollarSign,
  FiTarget,
  FiCalendar,
  FiTrendingUp,
  FiRepeat,
  FiDownload,
  
  FiLogOut,
  FiSearch,
  FiCreditCard,
  FiDatabase,
  FiTrendingDown,
  FiFileText,
  FiUser,
  FiHome,
} from "react-icons/fi";

import Dashboard from "./components/Dashboard";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import Charts from "./components/Charts";
import Analytics from "./components/Analytics";
import BudgetPlanner from "./components/BudgetPlanner";
import RecurringTransactions from "./components/RecurringTransactions";
import ExportImport from "./components/ExportImport";
import FinancialGoals from "./components/FinancialGoals";
import BillReminders from "./components/BillReminders";
import InvestmentTracker from "./components/InvestmentTracker";
import { getStoredTransactions, saveTransactions } from "./utils/storage";
import { AuthProvider, useAuth } from "./components/Auth";
import AccountManager from "./components/AccountManager";
import AdvancedReports from "./components/AdvancedReports";
import DebtManager from './components/DebtManager';
import TaxPlanner from './components/TaxPlanner';
import DataManager from './components/DataManager';
import "./styles/App.css";
import "./styles/Advanced.css";

// Login Component
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, password);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <FiHome className="login-icon" />
          <h2>Welcome to Expense Tracker</h2>
          <p>Take control of your financial future</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Get Started"}
          </button>
        </form>

        <div className="login-demo">
          <p>
            <strong>Demo Access:</strong> Use any email and password
          </p>
        </div>
      </div>
    </div>
  );
}

// Main App Component wrapped with Auth
function AppContent() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [currency, setCurrency] = useState("USD");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const { user, logout } = useAuth();

  // Load transactions from localStorage on component mount
  useEffect(() => {
    const storedTransactions = getStoredTransactions();
    setTransactions(storedTransactions);
  }, []);

  // Save transactions to localStorage whenever transactions change
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: editingTransaction ? editingTransaction.id : Date.now().toString(),
      date: editingTransaction
        ? editingTransaction.date
        : new Date().toISOString(),
    };

    if (editingTransaction) {
      // Update existing transaction
      setTransactions(
        transactions.map((t) =>
          t.id === editingTransaction.id ? newTransaction : t
        )
      );
      setEditingTransaction(null);
    } else {
      // Add new transaction
      setTransactions([newTransaction, ...transactions]);
    }
  };

  const deleteTransaction = (id) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      setTransactions(transactions.filter((t) => t.id !== id));
    }
  };

  const editTransaction = (transaction) => {
    setEditingTransaction(transaction);
  };

  const cancelEdit = () => {
    setEditingTransaction(null);
  };

  // Enhanced filtering with search and date filters
  const filteredTransactions = transactions.filter((transaction) => {
    if (!transaction) return false;

    // Search filter
    const matchesSearch =
      searchTerm === "" ||
      transaction.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (transaction.category &&
        transaction.category.toLowerCase().includes(searchTerm.toLowerCase()));

    // Type filter
    const matchesType =
      filter === "all" ||
      (filter === "income" && transaction.type === "income") ||
      (filter === "expense" && transaction.type === "expense") ||
      transaction.category === filter;

    // Date filter
    const transactionDate = new Date(transaction.date);
    const today = new Date();
    const matchesDate =
      dateFilter === "all" ||
      (dateFilter === "today" &&
        transactionDate.toDateString() === today.toDateString()) ||
      (dateFilter === "week" &&
        today - transactionDate < 7 * 24 * 60 * 60 * 1000) ||
      (dateFilter === "month" &&
        transactionDate.getMonth() === today.getMonth() &&
        transactionDate.getFullYear() === today.getFullYear());

    return matchesSearch && matchesType && matchesDate;
  });

  const categories = [
    ...new Set(transactions.map((t) => t.category).filter(Boolean)),
  ];

  const getFinancialSummary = () => {
    const income = transactions
      .filter((t) => t && t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

    const expenses = transactions
      .filter((t) => t && t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      transactionCount: transactions.length,
    };
  };

  const renderMainContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <>
            <Dashboard transactions={transactions} currency={currency} />
            <Charts transactions={transactions} />
            <div className="filters-section">
              <div className="filters-row">
                <div className="search-filter">
                  <FiSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Transactions</option>
                  <option value="income">Income</option>
                  <option value="expense">Expenses</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <TransactionList
              transactions={filteredTransactions}
              onDelete={deleteTransaction}
              onEdit={editTransaction}
            />
          </>
        );
      case "analytics":
        return <Analytics transactions={transactions} />;
      case "budget":
        return <BudgetPlanner transactions={transactions} />;
      case "goals":
        return <FinancialGoals transactions={transactions} />;
      case "bills":
        return <BillReminders onAddTransaction={addTransaction} />;
      case "investments":
        return <InvestmentTracker />;
      case "recurring":
        return <RecurringTransactions onAddTransaction={addTransaction} />;
      case "debt":
        return <DebtManager transactions={transactions} onAddTransaction={addTransaction} />;
      case "tax":
        return <TaxPlanner transactions={transactions} />;
      case "data":
        return <DataManager />;
      case "export":
        return (
          <ExportImport
            transactions={transactions}
            setTransactions={setTransactions}
          />
        );
      case "accounts":
        return (
          <AccountManager
            transactions={transactions}
            onTransactionUpdate={addTransaction}
          />
        );
      case "reports":
        return <AdvancedReports transactions={transactions} />;
      default:
        return (
          <>
            <Dashboard transactions={transactions} currency={currency} />
            <Charts transactions={transactions} />
          </>
        );
    }
  };

  if (!user) {
    return <Login />;
  }

  const navigationTabs = [
    { id: "dashboard", label: "Dashboard", icon: <FiPieChart /> },
    { id: "analytics", label: "Analytics", icon: <FiBarChart2 /> },
    { id: "budget", label: "Budget", icon: <FiDollarSign /> },
    { id: "goals", label: "Goals", icon: <FiTarget /> },
    { id: "bills", label: "Bills", icon: <FiCalendar /> },
    { id: "investments", label: "Investments", icon: <FiTrendingUp /> },
    { id: "recurring", label: "Recurring", icon: <FiRepeat /> },
    { id: "accounts", label: "Accounts", icon: <FiCreditCard /> },
    { id: "reports", label: "Reports", icon: <FiFileText /> },
    { id: "debt", label: "Debt Manager", icon: <FiTrendingDown /> },
    { id: "tax", label: "Tax Planner", icon: <FiFileText /> },
    { id: "data", label: "Data Manager", icon: <FiDatabase /> },
    { id: "export", label: "Export/Import", icon: <FiDownload /> },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Expense Tracker Pro</h1>
            <p>Smart financial management for everyone</p>
          </div>
          <div className="header-controls">
            <div className="currency-selector">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="currency-select"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="JPY">JPY (¥)</option>
                <option value="SEK">SEK (kr)</option>
              </select>
            </div>
            <div className="user-menu">
              <FiUser className="user-icon" />
              <span className="user-greeting">Hello, {user.name}!</span>
              <button onClick={logout} className="btn btn-logout">
                <FiLogOut className="btn-icon" />
                Logout
              </button>
            </div>
          </div>
        </div>

        <nav className="app-nav">
          {navigationTabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
              title={tab.label}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <div className="app-container">
        <div className="app-sidebar">
          <div className="sidebar-stats">
            <div className="stat-card">
              <h3>Quick Stats</h3>
              <div className="stat-item">
                <span>Balance:</span>
                <span
                  className={`stat-amount ${
                    getFinancialSummary().balance >= 0 ? "positive" : "negative"
                  }`}
                >
                  ${getFinancialSummary().balance.toFixed(2)}
                </span>
              </div>
              <div className="stat-item">
                <span>Transactions:</span>
                <span>{getFinancialSummary().transactionCount}</span>
              </div>
              <div className="stat-item">
                <span>This Month:</span>
                <span>${getFinancialSummary().income.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <TransactionForm
            onSubmit={addTransaction}
            editingTransaction={editingTransaction}
            onCancel={cancelEdit}
            categories={categories}
          />
        </div>

        <div className="app-main">{renderMainContent()}</div>
      </div>

    </div>
  );
}

// Main App wrapped with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;