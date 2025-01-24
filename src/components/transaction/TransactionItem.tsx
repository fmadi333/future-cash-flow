import React from 'react';
import { Transaction } from '@/types/transaction';
import { format, isLastDayOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import { Edit2, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';

interface TransactionItemProps {
  transaction: Transaction;
  isLastTransaction: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  isLastTransaction,
  onEdit,
  onDelete,
}) => {
  const isLastOfMonth = isLastDayOfMonth(new Date(transaction.date));

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-lg shadow-sm border transition-all hover:shadow-md gap-3 sm:gap-4",
        isLastOfMonth || isLastTransaction ? "border-blue-200" : "border-gray-100"
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <span className="text-sm text-gray-500">
            {format(new Date(transaction.date), 'MMM d, yyyy')}
          </span>
          <span className="text-xs sm:text-sm px-2 py-1 bg-gray-100 rounded-full">
            {transaction.recurrence !== 'none' ? transaction.recurrence : 'one-time'}
          </span>
        </div>
        <p className="mt-1 text-sm font-medium truncate">{transaction.description}</p>
      </div>
      <div className="flex items-center justify-between sm:justify-end gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <span
            className={cn(
              "text-right tabular-nums",
              transaction.amount >= 0 ? "text-green-600" : "text-red-600"
            )}
          >
            {transaction.amount >= 0 ? '+' : ''}
            ${formatAmount(Math.abs(transaction.amount))}
          </span>
          <span 
            className={cn(
              "text-right font-medium tabular-nums",
              (isLastOfMonth || isLastTransaction) && "text-blue-600 font-bold"
            )}
          >
            ${formatAmount(transaction.balance)}
          </span>
        </div>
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
};