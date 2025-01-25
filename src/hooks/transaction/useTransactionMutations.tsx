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
      const transaction: Transaction = {
        ...newTransaction,
        id: uuidv4(),
        balance: 0,
        user_id: user.id,
      };

      let newTransactions: Transaction[];
      if (transaction.recurrence !== 'none') {
        newTransactions = generateRecurringTransactions(transaction, 18);
      } else {
        newTransactions = [transaction];
      }

      const { error } = await supabase
        .from('transactions')
        .insert(newTransactions.map(t => ({
          date: t.date,
          description: t.description,
          amount: t.amount,
          recurrence: t.recurrence,
          user_id: user.id,
        })));

      if (error) throw error;

      await fetchTransactions();

      toast({
        title: "Transaction added",
        description: "Your transaction has been successfully added.",
      });
    } catch (error: any) {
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
      const initialTransaction = {
        date: transaction.date,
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

      const { error: insertError } = await supabase
        .from('transactions')
        .insert(newTransactions.map(t => ({
          date: t.date,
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