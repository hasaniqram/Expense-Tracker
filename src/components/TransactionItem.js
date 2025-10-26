import React from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const TransactionItem = ({ transaction, onDelete, onEdit }) => {
  if (!transaction) {
    return null;
  }

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const { 
    id = '', 
    description = 'No description', 
    amount = 0, 
    type = 'expense', 
    category = '',
    date = new Date().toISOString()
  } = transaction;

  return (
    <div className={`transaction-item ${type}`}>
      <div className="transaction-info">
        <div className="transaction-main">
          <h4 className="transaction-description">{description}</h4>
          <div className="transaction-meta">
            {category && (
              <span className="transaction-category">{category}</span>
            )}
            <span className="transaction-date">{formatDate(date)}</span>
          </div>
        </div>
        
        <div className="transaction-amount">
          <span className={`amount ${type}`}>
            {type === 'income' ? '+' : '-'}${parseFloat(amount).toFixed(2)}
          </span>
        </div>
      </div>
      
      <div className="transaction-actions">
        <button 
          onClick={() => onEdit(transaction)}
          className="btn-edit"
          aria-label="Edit transaction"
        >
          <FiEdit2 />
        </button>
        <button 
          onClick={() => onDelete(id)}
          className="btn-delete"
          aria-label="Delete transaction"
        >
          <FiTrash2 />
        </button>
      </div>
    </div>
  );
};

export default TransactionItem;