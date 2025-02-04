import React from 'react';
import { Transaction } from '@/types/transaction';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Edit2, Trash2, Lock } from 'lucide-react';
import { Button } from '../ui/button';
import { getJarColor } from '@/utils/jarColors';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TransactionItemProps {
  transaction: Transaction;
  isLastTransaction: boolean;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string, deleteRecurring: boolean) => void;
  jarIndex?: number;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onEdit,
  onDelete,
  jarIndex,
}) => {
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleDelete = (deleteRecurring: boolean) => {
    onDelete(transaction.id, deleteRecurring);
  };

  const style = transaction.jar_id && jarIndex !== undefined
    ? { backgroundColor: getJarColor(jarIndex) }
    : {};

  // Check if this is a jar transfer transaction
  const isJarTransfer = transaction.description.includes('Transfer to') && 
                       transaction.description.includes('jar');

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-blue-200 transition-all hover:shadow-md gap-3 sm:gap-4"
      )}
      style={style}
    >
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <span className="text-sm text-gray-500">
            {format(new Date(transaction.date), 'MMM d, yyyy')}
          </span>
          <span className="text-xs sm:text-sm px-2 py-1 bg-gray-100 rounded-full">
            {transaction.recurrence !== 'none' ? transaction.recurrence : 'one-time'}
          </span>
          {isJarTransfer && (
            <span className="text-xs sm:text-sm px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
              Jar Transfer
            </span>
          )}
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
          <span className="text-right font-bold tabular-nums text-blue-600">
            ${formatAmount(transaction.balance)}
          </span>
        </div>
        <div className="flex gap-2">
          {isJarTransfer ? (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="h-8 w-8 flex items-center justify-center text-gray-400">
                    <Lock className="h-4 w-4" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>This transaction was created by a jar transfer and cannot be modified</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ) : (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(transaction)}
                className="h-8 w-8"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
              {transaction.recurrence !== 'none' ? (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Recurring Transaction</AlertDialogTitle>
                      <AlertDialogDescription>
                        Would you like to delete all future occurrences of this recurring transaction?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-red-600 hover:bg-red-700"
                        onClick={() => handleDelete(true)}
                      >
                        Delete All
                      </AlertDialogAction>
                      <AlertDialogAction
                        onClick={() => handleDelete(false)}
                      >
                        Delete Only This One
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(false)}
                  className="h-8 w-8 text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};