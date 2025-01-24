import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Transaction, RecurrenceType } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { generateRecurringTransactions } from '@/utils/transactionUtils';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hasInitialBalance, setHasInitialBalance] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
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

  const fetchTransactions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        const mappedTransactions = data.map(t => ({
          ...t,
          amount: Number(t.amount),
          recurrence: t.recurrence as RecurrenceType,
          balance: 0,
        }));
        setTransactions(calculateBalances(mappedTransactions));
        setHasInitialBalance(true);
      }
    } catch (error: any) {
      toast({
        title: "Error fetching transactions",
        description: error.message,
        variant: "destructive",
      });
    }
  };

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

      // Ensure we're using the date as-is without any timezone conversion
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

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
  };

  const handleUpdateTransaction = async (updatedTransaction: Omit<Transaction, 'id' | 'balance'>) => {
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
      setEditingTransaction(null);
      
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
      const transaction = transactions.find(t => t.id === id);
      if (!transaction) return;

      if (transaction.recurrence !== 'none') {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('description', transaction.description)
          .gte('date', transaction.date);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('transactions')
          .delete()
          .eq('id', id);

        if (error) throw error;
      }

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

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/auth');
    } catch (error: any) {
      toast({
        title: "Error signing out",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    transactions,
    hasInitialBalance,
    editingTransaction,
    handleAddTransaction,
    handleInitialBalance,
    handleEditTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleSignOut,
  };
};