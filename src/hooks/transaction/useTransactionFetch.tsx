import { useState, useEffect } from 'react';
import { Transaction } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useTransactionFetch = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hasInitialBalance, setHasInitialBalance] = useState(true);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const { toast } = useToast();

  const fetchTransactions = async () => {
    try {
      console.log('Fetching transactions...');
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.user) {
        throw new Error('No authenticated user');
      }

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', session.session.user.id)
        .is('jar_id', null)
        .not('credit_card_id', 'not.null') // Changed this filter to use credit_card_id
        .order('date', { ascending: true });

      if (error) throw error;

      console.log('Fetched transactions:', data);
      
      // Calculate running balance for each transaction
      const transactionsWithBalance = data?.map((t, index, array) => {
        const previousBalance = index > 0 ? array[index - 1].balance : 0;
        return {
          ...t,
          balance: previousBalance + t.amount
        };
      }) || [];

      setTransactions(transactionsWithBalance);

      // Check if there's an initial balance
      const hasInitial = transactionsWithBalance?.some(t => t.description === 'Initial Balance');
      setHasInitialBalance(hasInitial);
    } catch (error: any) {
      console.error('Error fetching transactions:', error);
      toast({
        title: "Error fetching transactions",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const setupUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        fetchTransactions();
      }
    };

    setupUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchTransactions();
      } else {
        setUser(null);
        setTransactions([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    transactions,
    hasInitialBalance,
    user,
    fetchTransactions,
    setHasInitialBalance,
  };
};