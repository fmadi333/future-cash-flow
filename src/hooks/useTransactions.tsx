import { useState, useEffect } from 'react';
import { Transaction } from '@/types/transaction';
import { useTransactionFetch } from './transaction/useTransactionFetch';
import { useTransactionMutations } from './transaction/useTransactionMutations';
import { useAuth } from './transaction/useAuth';

export const useTransactions = () => {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const { 
    transactions, 
    hasInitialBalance, 
    user,
    fetchTransactions,
    setHasInitialBalance 
  } = useTransactionFetch();

  const {
    handleAddTransaction,
    handleInitialBalance,
    handleUpdateTransaction,
    handleDeleteTransaction,
  } = useTransactionMutations(user, fetchTransactions);

  const { handleSignOut } = useAuth();

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user, fetchTransactions]);

  const handleEditTransaction = (transaction: Transaction | null) => {
    console.log('Editing transaction:', transaction);
    setEditingTransaction(transaction);
  };

  const handleUpdate = (updatedTransaction: Omit<Transaction, 'id' | 'balance'>) => {
    console.log('Updating transaction:', updatedTransaction);
    handleUpdateTransaction(editingTransaction, updatedTransaction);
    setEditingTransaction(null);
  };

  return {
    transactions,
    hasInitialBalance,
    editingTransaction,
    handleAddTransaction,
    handleInitialBalance,
    handleEditTransaction,
    handleUpdateTransaction: handleUpdate,
    handleDeleteTransaction,
    handleSignOut,
  };
};