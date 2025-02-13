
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

  // Calculate month total by summing all transactions in the month
  const monthTotal = transactions.reduce((sum, t) => sum + t.amount, 0);

  // Function to extract jar index from description
  const getJarIndex = (description: string) => {
    if (!description.includes('Transfer to') || !description.includes('jar')) {
      return undefined;
    }
    const jarName = description.split('Transfer to ')[1].split(' jar')[0];
    // Find the jar index based on the jar name in the transaction description
    const allJars = document.querySelectorAll('[data-jar-name]');
    return Array.from(allJars).findIndex(jar => 
      (jar as HTMLElement).dataset.jarName === jarName
    );
  };

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold text-gray-800 sticky top-0 bg-white py-2 z-0">
        {format(monthDate, 'MMMM yyyy')}
      </h2>
      
      {transactions.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          isLastTransaction={transaction === transactions[transactions.length - 1]}
          onEdit={onEdit}
          onDelete={onDelete}
          jarIndex={getJarIndex(transaction.description)}
        />
      ))}
      
      <MonthSummary 
        monthTotal={monthTotal} 
        cumulativeTotal={lastTransaction.balance}
        showCumulative={true}
      />
    </div>
  );
};
