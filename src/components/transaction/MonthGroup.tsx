import React from 'react';
import { Transaction } from '@/types/transaction';
import { format } from 'date-fns';
import { TransactionItem } from './TransactionItem';
import { MonthSummary } from './MonthSummary';

interface MonthGroupProps {
  monthKey: string;
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string, deleteRecurring: boolean) => void;
}

export const MonthGroup: React.FC<MonthGroupProps> = ({
  monthKey,
  transactions,
  onEdit,
  onDelete,
}) => {
  const monthDate = new Date(transactions[0].date);
  const lastTransaction = transactions[transactions.length - 1];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800 sticky top-0 bg-white py-2 z-0">
        {format(monthDate, 'MMMM yyyy')}
      </h2>
      
      {transactions.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          isLastTransaction={transaction.id === lastTransaction.id}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
      
      <MonthSummary balance={lastTransaction.balance} />
    </div>
  );
};