import React, { useState, useEffect } from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { Transaction, RecurrenceType } from '@/types/transaction';
import { addDays, addMonths, addYears, isBefore } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/components/ui/use-toast';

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
        // Preserve the same day of the month
        nextDate = addMonths(currentDate, 1);
        // Ensure we keep the same day of month when possible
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
        balance: 0, // Will be calculated later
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

  const calculateBalances = (trans: Transaction[]): Transaction[] => {
    // First sort transactions by date
    const sortedTransactions = [...trans].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    // Calculate running balance for each transaction
    let runningBalance = 0;
    return sortedTransactions.map((t) => {
      runningBalance += t.amount;
      return {
        ...t,
        balance: runningBalance
      };
    });
  };

  const handleAddTransaction = (
    newTransaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
    const transaction: Transaction = {
      ...newTransaction,
      id: uuidv4(),
      balance: 0, // This will be calculated by calculateBalances
    };

    let newTransactions: Transaction[];
    if (transaction.recurrence !== 'none') {
      newTransactions = generateRecurringTransactions(transaction, 18);
    } else {
      newTransactions = [transaction];
    }

    setTransactions((prev) => {
      const updated = calculateBalances([...prev, ...newTransactions]);
      return updated;
    });

    toast({
      title: "Transaction added",
      description: "Your transaction has been successfully added.",
    });
  };

  const handleInitialBalance = (
    transaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
    const initialTransaction: Transaction = {
      ...transaction,
      id: uuidv4(),
      description: 'Initial Balance',
      recurrence: 'none',
      balance: transaction.amount,
    };

    setTransactions([initialTransaction]);
    setHasInitialBalance(true);
    
    toast({
      title: "Initial balance set",
      description: "Your initial balance has been set successfully.",
    });
  };

  const handleEditTransaction = (editedTransaction: Transaction) => {
    setEditingTransaction(editedTransaction);
  };

  const handleUpdateTransaction = (
    updatedTransaction: Omit<Transaction, 'id' | 'balance'>
  ) => {
    if (!editingTransaction) return;

    setTransactions((prev) => {
      // Remove the old transaction and its recurring instances
      const baseDate = new Date(editingTransaction.date);
      const filtered = prev.filter((t) => {
        if (t.id === editingTransaction.id) return false;
        // If it's a recurring transaction, remove future occurrences
        if (editingTransaction.recurrence !== 'none' && t.description === editingTransaction.description) {
          const tDate = new Date(t.date);
          return tDate < baseDate;
        }
        return true;
      });

      // Create the updated transaction
      const transaction: Transaction = {
        ...updatedTransaction,
        id: editingTransaction.id,
        balance: 0,
      };

      // Generate new recurring transactions if needed
      let newTransactions: Transaction[];
      if (transaction.recurrence !== 'none') {
        newTransactions = generateRecurringTransactions(transaction, 18);
      } else {
        newTransactions = [transaction];
      }

      const updated = calculateBalances([...filtered, ...newTransactions]);
      return updated;
    });

    setEditingTransaction(null);
    
    toast({
      title: "Transaction updated",
      description: "Your transaction has been successfully updated.",
    });
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => {
      const transaction = prev.find(t => t.id === id);
      if (!transaction) return prev;

      // Remove the transaction and its recurring instances
      const baseDate = new Date(transaction.date);
      const filtered = prev.filter((t) => {
        if (t.id === id) return false;
        // If it's a recurring transaction, remove future occurrences
        if (transaction.recurrence !== 'none' && t.description === transaction.description) {
          const tDate = new Date(t.date);
          return tDate < baseDate;
        }
        return true;
      });

      return calculateBalances(filtered);
    });
    
    toast({
      title: "Transaction deleted",
      description: "Your transaction has been successfully deleted.",
    });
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
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">Cash Flow Forecast</h1>
          <p className="text-gray-600">
            Track and forecast your cash flow for the next 18 months
          </p>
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