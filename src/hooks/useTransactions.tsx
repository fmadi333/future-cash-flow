import { useState } from 'react';
import { Transaction } from '@/types/transaction';
import { useTransactionFetch } from './transaction/useTransactionFetch';
import { useTransactionMutations } from './transaction/useTransactionMutations';
import { useAuth } from './transaction/useAuth';
import { supabase } from '@/integrations/supabase/client';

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
  } = useTransactionMutations(user, fetchTransactions, setHasInitialBalance);

  const { handleSignOut } = useAuth();

  const handleEditTransaction = (transaction: Transaction | null) => {
    console.log('Editing transaction:', transaction);
    setEditingTransaction(transaction);
  };

  const handleUpdate = (updatedTransaction: Omit<Transaction, 'id' | 'balance'>) => {
    console.log('Updating transaction:', updatedTransaction);
    handleUpdateTransaction(editingTransaction, updatedTransaction);
    setEditingTransaction(null);
  };

  const fetchCreditCardTransactions = async () => {
    try {
      console.log('Fetching credit card transactions...');
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.user) {
        throw new Error('No authenticated user');
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', session.session.user.id)
        .is('jar_id', null)
        .not('credit_card_id', 'is.null') // Changed this filter to use credit_card_id
        .order('date', { ascending: true });

      if (error) throw error;

      console.log('Fetched credit card transactions:', data);
      
      // Calculate running balance for each transaction
      const transactionsWithBalance = data?.map((t, index, array) => {
        const previousBalance = index > 0 ? array[index - 1].balance : 0;
        return {
          ...t,
          balance: previousBalance + t.amount
        };
      }) || [];

      return transactionsWithBalance;
    } catch (error) {
      console.error('Error fetching credit card transactions:', error);
      return [];
    }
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
    fetchCreditCardTransactions,
  };
};