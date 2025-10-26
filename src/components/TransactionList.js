import React from 'react';
import { FiEdit2 } from 'react-icons/fi'; // Remove FiTrash2 since it's not used
import TransactionItem from './TransactionItem';
import '../styles/TransactionList.css';

// ... rest of the component ...

const TransactionList = ({ transactions = [], onDelete, onEdit }) => {
  const validTransactions = transactions.filter(transaction => 
    transaction && transaction.id && transaction.description
  );

  if (validTransactions.length === 0) {
    return (
      <div className="transaction-list">
        <h2>Transactions</h2>
        <div className="empty-state">
          <div className="empty-state-icon">
            <FiEdit2 />
          </div>
          <p>No transactions found. Add your first transaction to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-list">
      <h2>Transactions</h2>
      <div className="transactions">
        {validTransactions.map(transaction => (
          <TransactionItem
            key={transaction.id}
            transaction={transaction}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </div>
    </div>
  );
};

export default TransactionList;