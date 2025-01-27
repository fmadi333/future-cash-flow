import { Transaction } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { generateRecurringTransactions } from '@/utils/transactionUtils';

export const useUpdateTransaction = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>
) => {
  const { toast } = useToast();

  const handleUpdateTransaction = async (
    editingTransaction: Transaction | null,
    updatedTransaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
    if (!editingTransaction || !user) return;

    try {
      console.log('Updating transaction with date:', updatedTransaction.date);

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
      console.error('Update error:', error);
      toast({
        title: "Error updating transaction",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    handleUpdateTransaction,
  };
};