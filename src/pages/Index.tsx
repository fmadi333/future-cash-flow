import React, { useState, useEffect } from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { Transaction, RecurrenceType } from '@/types/transaction';
import { addDays, addMonths, addYears, isBefore } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const generateRecurringTransactions = (
  transaction: Transaction,
  months: number
): Transaction[] => {
  const transactions: Transaction[] = [transaction];
  const endDate = addMonths(new Date(), months);
  let currentDate = new Date(transaction.date);

  while (isBefore(currentDate, endDate)) {
    let nextDate: Date;
    const currentDay = currentDate.getDate();
    
    switch (transaction.recurrence) {
      case 'weekly':
        nextDate = addDays(currentDate, 7);
        break;
      case 'biweekly':
        nextDate = addDays(currentDate, 14);
        break;
      case 'monthly':
        nextDate = addMonths(currentDate, 1);
        if (nextDate.getDate() !== currentDay) {
          nextDate.setDate(currentDay);
        }
        break;
      case 'yearly':
        nextDate = addYears(currentDate, 1);
        break;
      default:
        return transactions;
    }

    if (isBefore(nextDate, endDate)) {
      currentDate = nextDate;
      transactions.push({
        ...transaction,
        id: uuidv4(),
        date: nextDate.toISOString().split('T')[0],
        balance: 0,
      });
    } else {
      break;
    }
  }

  return transactions;
};

const Index = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [hasInitialBalance, setHasInitialBalance] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [user, setUser] = useState<{ id: string } | null>(null);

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
          balance: 0, // We'll calculate this next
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

  const handleAddTransaction = async (
    newTransaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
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

  const handleInitialBalance = async (
    transaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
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

  const handleUpdateTransaction = async (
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

  if (!hasInitialBalance) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-sm">
          <h1 className="text-2xl font-semibold text-center mb-6">
            Welcome to Cash Flow Forecast
          </h1>
          <p className="text-gray-600 text-center mb-6">
            Let's start by setting your current balance
          </p>
          <TransactionForm onSubmit={handleInitialBalance} isInitialBalance />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Cash Flow Forecast</h1>
            <p className="text-gray-600">
              Track and forecast your cash flow for the next 18 months
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleSignOut}
            className="gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
        
        <div className="mb-8">
          <TransactionForm 
            onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
            initialData={editingTransaction}
            onCancel={editingTransaction ? () => setEditingTransaction(null) : undefined}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <TransactionList
            transactions={transactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />
        </div>
      </div>
    </div>
  );
};

export default Index;