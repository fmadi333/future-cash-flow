import { useState } from 'react';
import { Transaction } from '@/types/transaction';
import { useTransactionFetch } from './transaction/useTransactionFetch';
import { useTransactionMutations } from './transaction/useTransactionMutations';
import { useAuth } from './transaction/useAuth';

export const useTransactions = (creditCardId?: string) => {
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
  } = useTransactionMutations(user, () => fetchTransactions(creditCardId), setHasInitialBalance, creditCardId);

  const { handleSignOut } = useAuth();

  // Initialize transactions with creditCardId
  useEffect(() => {
    if (user) {
      fetchTransactions(creditCardId);
    }
  }, [creditCardId, user]);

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