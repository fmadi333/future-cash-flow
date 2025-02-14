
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
      if (transaction.balance > highest.balance) {
        highest = { balance: transaction.balance, date: transaction.date };
      }
      if (transaction.balance < lowest.balance) {
        lowest = { balance: transaction.balance, date: transaction.date };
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
    <div className="grid grid-cols-3 gap-2">
      <div className="p-2 bg-white rounded-lg shadow-sm space-y-0.5">
        <div className="text-xs text-gray-500">Highest</div>
        <div className="font-semibold text-green-600 text-sm">${formatAmount(metrics.highest.balance)}</div>
        <div className="text-[10px] text-gray-400">{formatDate(metrics.highest.date)}</div>
      </div>
      
      <div className="p-2 bg-white rounded-lg shadow-sm space-y-0.5">
        <div className="text-xs text-gray-500">Lowest</div>
        <div className="font-semibold text-red-600 text-sm">${formatAmount(metrics.lowest.balance)}</div>
        <div className="text-[10px] text-gray-400">{formatDate(metrics.lowest.date)}</div>
      </div>
      
      <div className="p-2 bg-white rounded-lg shadow-sm space-y-0.5">
        <div className="text-xs text-gray-500">Average</div>
        <div className="font-semibold text-blue-600 text-sm">${formatAmount(metrics.average)}</div>
        <div className="text-[10px] text-gray-400">18mo avg</div>
      </div>
    </div>
  );
};
