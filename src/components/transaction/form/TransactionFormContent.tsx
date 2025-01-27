import React from 'react';
import { Button } from "@/components/ui/button";
import { RecurrenceType } from '@/types/transaction';
import { TransactionDateField } from './TransactionDateField';
import { TransactionDescriptionField } from './TransactionDescriptionField';
import { TransactionAmountField } from './TransactionAmountField';
import { TransactionRecurrenceField } from './TransactionRecurrenceField';
import { TransactionJarField } from './TransactionJarField';
import { Jar } from '@/hooks/useJars';

interface TransactionFormContentProps {
  date: string;
  description: string;
  amount: string;
  recurrence: RecurrenceType;
  jarId?: string;
  jars: Jar[];
  isInitialBalance?: boolean;
  onDateChange: (date: string) => void;
  onDescriptionChange: (description: string) => void;
  onAmountChange: (amount: string) => void;
  onRecurrenceChange: (recurrence: RecurrenceType) => void;
  onJarChange: (jarId: string | undefined) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel?: () => void;
}

export const TransactionFormContent: React.FC<TransactionFormContentProps> = ({
  date,
  description,
  amount,
  recurrence,
  jarId,
  jars,
  isInitialBalance,
  onDateChange,
  onDescriptionChange,
  onAmountChange,
  onRecurrenceChange,
  onJarChange,
  onSubmit,
  onCancel,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <TransactionDateField date={date} onChange={onDateChange} />
      
      {!isInitialBalance && (
        <>
          <TransactionDescriptionField 
            description={description} 
            onChange={onDescriptionChange} 
          />
          <TransactionJarField
            jarId={jarId}
            jars={jars}
            onChange={onJarChange}
          />
        </>
      )}
      
      <TransactionAmountField amount={amount} onChange={onAmountChange} />
      
      {!isInitialBalance && (
        <TransactionRecurrenceField 
          recurrence={recurrence} 
          onChange={onRecurrenceChange} 
        />
      )}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          {isInitialBalance ? 'Set Balance' : (onCancel ? 'Update' : 'Add Transaction')}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};