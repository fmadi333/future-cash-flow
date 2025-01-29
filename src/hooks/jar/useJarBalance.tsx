import { supabase } from '@/integrations/supabase/client';

export const useJarBalance = () => {
  const calculateJarBalance = async (jarId: string, jarName: string) => {
    const { data: jarTransactions, error: jarTransactionsError } = await supabase
      .from('transactions')
      .select('amount, description')
      .eq('jar_id', jarId);

    if (jarTransactionsError) {
      console.error('Error fetching jar transactions:', jarTransactionsError);
      throw jarTransactionsError;
    }

    // Calculate jar balance from transactions
    const balance = jarTransactions?.reduce((sum, transaction) => {
      const amount = Number(transaction.amount);
      // For transfers to jars, use the absolute value since it's stored as negative
      // in the main account but should be positive in the jar
      if (transaction.description?.toLowerCase().includes('transfer to')) {
        return sum + Math.abs(amount);
      }
      // For regular transactions, use the amount as is
      return sum + amount;
    }, 0) || 0;

    console.log(`Calculated balance for jar ${jarName}:`, balance, 'from transactions:', jarTransactions);
    return balance;
  };

  return {
    calculateJarBalance,
  };
};