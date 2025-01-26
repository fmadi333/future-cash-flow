import React from 'react';
import { Transaction } from '@/types/transaction';
import { format } from 'date-fns';
import { MonthGroup } from './transaction/MonthGroup';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string, deleteRecurring: boolean) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onEdit,
  onDelete,
}) => {
  // Group transactions by month
  const groupedTransactions = transactions.reduce((groups, transaction) => {
    const monthKey = format(new Date(transaction.date), 'yyyy-MM');
    if (!groups[monthKey]) {
      groups[monthKey] = [];
    }
    groups[monthKey].push(transaction);
    return groups;
  }, {} as Record<string, Transaction[]>);

  return (
    <div className="space-y-8">
      {Object.entries(groupedTransactions).map(([monthKey, monthTransactions]) => (
        <MonthGroup
          key={monthKey}
          monthKey={monthKey}
          transactions={monthTransactions}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};