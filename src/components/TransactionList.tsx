import React from 'react';
import { Transaction } from '@/types/transaction';
import { format, isSameMonth, isLastDayOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import { Edit2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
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
      {Object.entries(groupedTransactions).map(([monthKey, monthTransactions]) => {
        const monthDate = new Date(monthTransactions[0].date);
        const lastTransaction = monthTransactions[monthTransactions.length - 1];
        
        return (
          <div key={monthKey} className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-800 sticky top-0 bg-white py-2 z-10">
              {format(monthDate, 'MMMM yyyy')}
            </h2>
            
            {monthTransactions.map((transaction) => {
              const isLastOfMonth = isLastDayOfMonth(new Date(transaction.date));
              const isLastTransaction = transaction.id === lastTransaction.id;
              
              return (
                <div
                  key={transaction.id}
                  className={cn(
                    "flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border transition-all hover:shadow-md",
                    isLastOfMonth || isLastTransaction ? "border-blue-200" : "border-gray-100"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">
                        {format(new Date(transaction.date), 'MMM d, yyyy')}
                      </span>
                      <span className="text-sm px-2 py-1 bg-gray-100 rounded-full">
                        {transaction.recurrence !== 'none' ? transaction.recurrence : 'one-time'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium truncate">{transaction.description}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={cn(
                        "text-right tabular-nums",
                        transaction.amount >= 0 ? "text-green-600" : "text-red-600"
                      )}
                    >
                      {transaction.amount >= 0 ? '+' : ''}
                      ${transaction.amount.toFixed(2)}
                    </span>
                    <span 
                      className={cn(
                        "text-right font-medium tabular-nums w-32",
                        (isLastOfMonth || isLastTransaction) && "text-blue-600 font-bold"
                      )}
                    >
                      ${transaction.balance.toFixed(2)}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(transaction)}
                        className="h-8 w-8"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(transaction.id)}
                        className="h-8 w-8 text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Month-end balance summary */}
            <div className="text-right text-sm text-gray-600 pr-4">
              Month-end balance: <span className="font-semibold text-blue-600">${lastTransaction.balance.toFixed(2)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};