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
        .is('jar_id', null) // Only get transactions not associated with jars
        .exists('credit_cards', { // Only get transactions where a credit card exists for the user
          count: 'exact'
        })
        .order('date', { ascending: true });

      if (error) throw error;

      console.log('Fetched credit card transactions:', data);
      return data || [];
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