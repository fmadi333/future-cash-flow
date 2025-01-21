import React from 'react';
import { Transaction } from '@/types/transaction';
import { format } from 'date-fns';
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
  return (
    <div className="space-y-4">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-100 transition-all hover:shadow-md"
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
            <span className="text-right font-medium tabular-nums w-32">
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
      ))}
    </div>
  );
};