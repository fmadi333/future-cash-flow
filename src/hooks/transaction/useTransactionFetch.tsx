import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Transaction, RecurrenceType } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export const useTransactionFetch = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hasInitialBalance, setHasInitialBalance] = useState(false);
  const [user, setUser] = useState<{ id: string } | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const checkUser = useCallback(async () => {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) {
        console.error('Error checking user:', error);
        throw error;
      }
      if (!user) {
        navigate('/auth');
        return;
      }
      setUser(user);
    } catch (error: any) {
      console.error('Error checking user:', error);
      if (error.status === 403 || error.message?.includes('session')) {
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError) console.error('Error signing out:', signOutError);
        navigate('/auth');
      }
    }
  }, [navigate]);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  const calculateBalances = (trans: Transaction[]): Transaction[] => {
    const sortedTransactions = [...trans].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    let runningBalance = 0;
    return sortedTransactions.map((t) => {
      runningBalance += t.amount;
      return {
        ...t,
        balance: runningBalance
      };
    });
  };

  const fetchTransactions = useCallback(async (creditCardId?: string) => {
    if (!user) return;

    try {
      console.log('Fetching transactions for:', creditCardId ? 'credit card' : 'main account');
      let query = supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true });

      if (creditCardId) {
        query = query.eq('credit_card_id', creditCardId);
      } else {
        query = query.is('credit_card_id', null);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching transactions:', error);
        if (error.status === 403 || error.message?.includes('session')) {
          await checkUser(); // Recheck user session on auth errors
        }
        throw error;
      }

      if (data && data.length > 0) {
        console.log('Fetched transactions:', data);
        const mappedTransactions = data.map(t => ({
          ...t,
          amount: Number(t.amount),
          recurrence: t.recurrence as RecurrenceType,
          balance: 0,
        }));
        setTransactions(calculateBalances(mappedTransactions));
        setHasInitialBalance(true);
      } else {
        console.log('No transactions found');
        setTransactions([]);
        setHasInitialBalance(false);
      }
    } catch (error: any) {
      console.error('Error in fetchTransactions:', error);
      toast({
        title: "Error fetching transactions",
        description: error.message,
        variant: "destructive",
      });
    }
  }, [user, checkUser, toast]);

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user, fetchTransactions]);

  return {
    transactions,
    hasInitialBalance,
    user,
    setTransactions,
    setHasInitialBalance,
    fetchTransactions
  };
};
