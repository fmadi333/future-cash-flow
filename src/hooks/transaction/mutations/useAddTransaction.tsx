import { Transaction, RecurrenceType } from '@/types/transaction';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { generateRecurringTransactions } from '@/utils/transactionUtils';

export const useAddTransaction = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>,
  setHasInitialBalance: (value: boolean) => void
) => {
  const { toast } = useToast();

  const createCreditCardPaymentTransaction = async (amount: number, date: string, creditCardName: string) => {
    if (!user) return;

    try {
      console.log('Creating credit card payment transaction:', {
        amount,
        date,
        creditCardName
      });

      const transaction: Transaction = {
        id: uuidv4(),
        date,
        description: `Credit Card Payment - ${creditCardName}`,
        amount: -Math.abs(amount), // Ensure it's negative as it's a payment
        recurrence: 'none' as RecurrenceType,
        balance: 0,
        user_id: user.id,
      };

      const { error } = await supabase
        .from('transactions')
        .insert({
          date: transaction.date,
          description: transaction.description,
          amount: transaction.amount,
          recurrence: transaction.recurrence,
          user_id: user.id,
        });

      if (error) {
        console.error('Error creating credit card payment transaction:', error);
        throw error;
      }

      await fetchTransactions();
      
      console.log('Credit card payment transaction created successfully');
    } catch (error: any) {
      console.error('Credit card payment transaction error:', error);
      toast({
        title: "Error creating credit card payment",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleAddTransaction = async (newTransaction: Omit<Transaction, 'id' | 'balance'>) => {
    if (!user) return;

    try {
      console.log('Adding transaction with exact date:', newTransaction.date);

      const transaction: Transaction = {
        ...newTransaction,
        id: uuidv4(),
        balance: 0,
        user_id: user.id,
      };

      let transactionsToInsert: Transaction[];
      if (transaction.recurrence !== 'none') {
        transactionsToInsert = generateRecurringTransactions(transaction, 18);
      } else {
        transactionsToInsert = [transaction];
      }

      console.log('Transactions to be inserted:', transactionsToInsert.map(t => ({
        date: t.date,
        description: t.description,
        recurrence: t.recurrence
      })));

      const { error } = await supabase
        .from('transactions')
        .insert(transactionsToInsert.map(t => ({
          date: t.date,
          description: t.description,
          amount: t.amount,
          recurrence: t.recurrence,
          user_id: user.id,
          jar_id: t.jar_id,
        })));

      if (error) {
        console.error('Error adding transaction:', error);
        throw error;
      }

      await fetchTransactions();
      
      toast({
        title: "Transaction added",
        description: "Your transaction has been successfully added.",
      });
    } catch (error: any) {
      console.error('Transaction error:', error);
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
      console.log('Setting initial balance with date:', transaction.date);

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
      console.error('Initial balance error:', error);
      toast({
        title: "Error setting initial balance",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    handleAddTransaction,
    handleInitialBalance,
    createCreditCardPaymentTransaction,
  };
};