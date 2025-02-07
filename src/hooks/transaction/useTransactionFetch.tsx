import { useState, useEffect } from 'react';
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

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/auth');
        return;
      }
      setUser(user);
    } catch (error: any) {
      console.error('Error checking user:', error);
      navigate('/auth');
    }
  };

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

  const fetchTransactions = async (creditCardId?: string) => {
    if (!user) return;

    try {
      console.log('Fetching transactions for:', creditCardId ? 'credit card' : 'main account');
      let query = supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: true });

      // If creditCardId is provided, fetch transactions for that credit card
      // Otherwise, fetch main account transactions (where credit_card_id is null)
      if (creditCardId) {
        query = query.eq('credit_card_id', creditCardId);
      } else {
        query = query.is('credit_card_id', null);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching transactions:', error);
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
  };

  return {
    transactions,
    hasInitialBalance,
    user,
    setTransactions,
    setHasInitialBalance,
    fetchTransactions
  };
};
