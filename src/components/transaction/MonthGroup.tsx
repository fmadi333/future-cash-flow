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

  // Function to extract jar index from description
  const getJarIndex = (description: string) => {
    if (!description.includes('Transfer to') || !description.includes('jar')) {
      return undefined;
    }
    const jarName = description.split('Transfer to ')[1].split(' jar')[0];
    return parseInt(jarName.split(' ')[0]) - 1; // Convert "Jar 1" to index 0, "Jar 2" to index 1, etc.
  };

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
          jarIndex={getJarIndex(transaction.description)}
        />
      ))}
      
      <MonthSummary balance={lastTransaction.balance} />
    </div>
  );
};