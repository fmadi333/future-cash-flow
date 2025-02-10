
import React from 'react';
import { Transaction } from '@/types/transaction';
import { format } from 'date-fns';

interface FinancialMetricsProps {
  transactions: Transaction[];
}

export const FinancialMetrics: React.FC<FinancialMetricsProps> = ({ transactions }) => {
  const metrics = React.useMemo(() => {
    if (!transactions.length) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter transactions to only include those after today
    const futureTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate > today;
    });

    if (futureTransactions.length === 0) {
      return {
        highest: { balance: 0, date: today.toISOString().split('T')[0] },
        lowest: { balance: 0, date: today.toISOString().split('T')[0] },
        average: 0,
      };
    }

    let highest = { balance: -Infinity, date: '' };
    let lowest = { balance: Infinity, date: '' };
    let sum = 0;
    let count = 0;

    futureTransactions.forEach((transaction) => {
      // Update highest balance
      if (transaction.balance > highest.balance) {
        highest = {
          balance: transaction.balance,
          date: transaction.date,
        };
      }

      // Update lowest balance
      if (transaction.balance < lowest.balance) {
        lowest = {
          balance: transaction.balance,
          date: transaction.date,
        };
      }

      sum += transaction.balance;
      count++;
    });

    return {
      highest,
      lowest,
      average: sum / count,
    };
  }, [transactions]);

  if (!metrics) return null;

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM d, yyyy');
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <div className="p-4 bg-white rounded-lg shadow-sm space-y-1">
        <div className="text-sm text-gray-500">Highest Balance</div>
        <div className="font-semibold text-green-600">${formatAmount(metrics.highest.balance)}</div>
        <div className="text-xs text-gray-400">{formatDate(metrics.highest.date)}</div>
      </div>
      
      <div className="p-4 bg-white rounded-lg shadow-sm space-y-1">
        <div className="text-sm text-gray-500">Lowest Balance</div>
        <div className="font-semibold text-red-600">${formatAmount(metrics.lowest.balance)}</div>
        <div className="text-xs text-gray-400">{formatDate(metrics.lowest.date)}</div>
      </div>
      
      <div className="p-4 bg-white rounded-lg shadow-sm space-y-1">
        <div className="text-sm text-gray-500">Average Balance</div>
        <div className="font-semibold text-blue-600">${formatAmount(metrics.average)}</div>
        <div className="text-xs text-gray-400">Over next 18 months</div>
      </div>
    </div>
  );
};
