import { Transaction, RecurrenceType } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { generateRecurringTransactions } from '@/utils/transactionUtils';

export const useTransactionMutations = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>,
  setHasInitialBalance: (value: boolean) => void
) => {
  const { toast } = useToast();

  const handleAddTransaction = async (newTransaction: Omit<Transaction, 'id' | 'balance'>) => {
    if (!user) return;

    try {
      console.log('Adding transaction with exact date:', newTransaction.date);

      const transaction: Transaction = {
        ...newTransaction,
        id: uuidv4(),
        balance: 0,
        user_id: user.id,
      };

      let transactionsToInsert: Transaction[];
      if (transaction.recurrence !== 'none') {
        transactionsToInsert = generateRecurringTransactions(transaction, 18);
      } else {
        transactionsToInsert = [transaction];
      }

      console.log('Transactions to be inserted:', transactionsToInsert.map(t => ({
        date: t.date,
        description: t.description,
        recurrence: t.recurrence
      })));

      const { error } = await supabase
        .from('transactions')
        .insert(transactionsToInsert.map(t => ({
          date: t.date, // Use the exact date string
          description: t.description,
          amount: t.amount,
          recurrence: t.recurrence,
          user_id: user.id,
        })));

      if (error) {
        console.error('Error adding transaction:', error);
        throw error;
      }

      await fetchTransactions();
      
      toast({
        title: "Transaction added",
        description: "Your transaction has been successfully added.",
      });
    } catch (error: any) {
      console.error('Transaction error:', error);
      toast({
        title: "Error adding transaction",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleInitialBalance = async (transaction: Omit<Transaction, 'id' | 'balance'>) => {
    if (!user) return;

    try {
      console.log('Setting initial balance with date:', transaction.date); // Debug log

      const initialTransaction = {
        date: transaction.date, // This is already in YYYY-MM-DD format
        description: 'Initial Balance',
        amount: transaction.amount,
        recurrence: 'none' as RecurrenceType,
        user_id: user.id,
      };

      const { error } = await supabase
        .from('transactions')
        .insert(initialTransaction);

      if (error) throw error;

      await fetchTransactions();
      setHasInitialBalance(true);
      
      toast({
        title: "Initial balance set",
        description: "Your initial balance has been set successfully.",
      });
    } catch (error: any) {
      console.error('Initial balance error:', error); // Debug log
      toast({
        title: "Error setting initial balance",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleUpdateTransaction = async (
    editingTransaction: Transaction | null,
    updatedTransaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
    if (!editingTransaction || !user) return;

    try {
      console.log('Updating transaction with date:', updatedTransaction.date); // Debug log

      if (editingTransaction.recurrence !== 'none') {
        const { error: deleteError } = await supabase
          .from('transactions')
          .delete()
          .eq('description', editingTransaction.description)
          .gte('date', editingTransaction.date);

        if (deleteError) throw deleteError;
      } else {
        const { error: deleteError } = await supabase
          .from('transactions')
          .delete()
          .eq('id', editingTransaction.id);

        if (deleteError) throw deleteError;
      }

      const transaction: Transaction = {
        ...updatedTransaction,
        id: editingTransaction.id,
        balance: 0,
        user_id: user.id,
      };

      let newTransactions: Transaction[];
      if (transaction.recurrence !== 'none') {
        newTransactions = generateRecurringTransactions(transaction, 18);
      } else {
        newTransactions = [transaction];
      }

      // Ensure we're using the date exactly as entered without any timezone conversion
      const { error: insertError } = await supabase
        .from('transactions')
        .insert(newTransactions.map(t => ({
          date: t.date, // This is already in YYYY-MM-DD format
          description: t.description,
          amount: t.amount,
          recurrence: t.recurrence,
          user_id: user.id,
        })));

      if (insertError) throw insertError;

      await fetchTransactions();
      
      toast({
        title: "Transaction updated",
        description: "Your transaction has been successfully updated.",
      });
    } catch (error: any) {
      console.error('Update error:', error); // Debug log
      toast({
        title: "Error updating transaction",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await fetchTransactions();
      
      toast({
        title: "Transaction deleted",
        description: "Your transaction has been successfully deleted.",
      });
    } catch (error: any) {
      console.error('Delete error:', error); // Debug log
      toast({
        title: "Error deleting transaction",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    handleAddTransaction,
    handleInitialBalance,
    handleUpdateTransaction,
    handleDeleteTransaction,
  };
};