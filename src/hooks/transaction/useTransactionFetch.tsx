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
        .is('jar_id', null) // Only get transactions not associated with jars
        .not('credit_cards', { // Only get transactions where no credit card exists for the user
          count: 'exact'
        })
        .order('date', { ascending: true });

      if (error) throw error;

      console.log('Fetched transactions:', data);
      setTransactions(data || []);

      // Check if there's an initial balance
      const hasInitial = data?.some(t => t.description === 'Initial Balance');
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