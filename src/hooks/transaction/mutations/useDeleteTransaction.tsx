import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useDeleteTransaction = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>
) => {
  const { toast } = useToast();

  const handleDeleteTransaction = async (id: string, deleteRecurring: boolean) => {
    if (!user) return;

    try {
      let query = supabase
        .from('transactions')
        .delete();

      if (deleteRecurring) {
        const { data: transactionData, error: fetchError } = await supabase
          .from('transactions')
          .select('*')
          .eq('id', id)
          .single();

        if (fetchError) throw fetchError;

        if (transactionData) {
          query = query
            .eq('description', transactionData.description)
            .gte('date', transactionData.date);
        }
      } else {
        query = query.eq('id', id);
      }

      const { error } = await query;

      if (error) throw error;

      await fetchTransactions();
      
      toast({
        title: "Transaction deleted",
        description: deleteRecurring 
          ? "All future occurrences of this transaction have been deleted."
          : "The transaction has been deleted.",
      });
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: "Error deleting transaction",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    handleDeleteTransaction,
  };
};