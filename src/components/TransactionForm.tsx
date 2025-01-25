import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RecurrenceType, Transaction } from '@/types/transaction';
import { PlusCircle } from 'lucide-react';
import { TransactionFormContent } from './transaction/form/TransactionFormContent';

interface TransactionFormProps {
  onSubmit: (transaction: Omit<Transaction, 'id' | 'balance'>) => void;
  isInitialBalance?: boolean;
  initialData?: Transaction | null;
  onCancel?: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onSubmit, 
  isInitialBalance,
  initialData,
  onCancel 
}) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setDescription(initialData.description);
      setAmount(initialData.amount.toString());
      setRecurrence(initialData.recurrence);
      setOpen(true);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = amount.replace(/,/g, '');
    
    // Submit the date exactly as entered, without any timezone conversion
    onSubmit({
      date: date,
      description: description || 'Initial Balance',
      amount: parseFloat(cleanAmount),
      recurrence,
    });
    
    if (!isInitialBalance) {
      setDate(new Date().toISOString().split('T')[0]);
      setDescription('');
      setAmount('');
      setRecurrence('none');
    }
    setOpen(false);
  };

  const handleCancel = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setAmount('');
    setRecurrence('none');
    setOpen(false);
    if (onCancel) {
      onCancel();
    }
  };

  const formContent = (
    <TransactionFormContent
      date={date}
      description={description}
      amount={amount}
      recurrence={recurrence}
      isInitialBalance={isInitialBalance}
      onDateChange={setDate}
      onDescriptionChange={setDescription}
      onAmountChange={setAmount}
      onRecurrenceChange={setRecurrence}
      onSubmit={handleSubmit}
      onCancel={onCancel ? handleCancel : undefined}
    />
  );

  if (initialData) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Edit Transaction
            </DialogTitle>
          </DialogHeader>
          {formContent}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2">
          <PlusCircle className="h-4 w-4" />
          {isInitialBalance ? 'Set Initial Balance' : 'Add Transaction'}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isInitialBalance ? 'Set Initial Balance' : 'Add New Transaction'}
          </DialogTitle>
        </DialogHeader>
        {formContent}
      </DialogContent>
    </Dialog>
  );
};