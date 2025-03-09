
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RecurrenceType, Transaction } from '@/types/transaction';
import { PlusCircle } from 'lucide-react';
import { TransactionFormContent } from './transaction/form/TransactionFormContent';
import { Jar } from '@/hooks/useJars';

interface TransactionFormProps {
  onSubmit: (transaction: Omit<Transaction, 'id' | 'balance'>) => void;
  isInitialBalance?: boolean;
  initialData?: Transaction | null;
  onCancel?: () => void;
  jars: Jar[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onSubmit, 
  isInitialBalance,
  initialData,
  onCancel,
  jars
}) => {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('none');
  const [jarId, setJarId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setDescription(initialData.description);
      setAmount(initialData.amount.toString());
      setRecurrence(initialData.recurrence);
      setJarId(initialData.jar_id || undefined);
      setOpen(true);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = amount.replace(/,/g, '');
    
    onSubmit({
      date: date,
      description: description || 'Initial Balance',
      amount: parseFloat(cleanAmount),
      recurrence,
      jar_id: jarId,
    });
    
    if (!isInitialBalance) {
      setDate(new Date().toISOString().split('T')[0]);
      setDescription('');
      setAmount('');
      setRecurrence('none');
      setJarId(undefined);
    }
    setOpen(false);
  };

  const handleCancel = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setAmount('');
    setRecurrence('none');
    setJarId(undefined);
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
      jarId={jarId}
      jars={jars}
      isInitialBalance={isInitialBalance}
      onDateChange={setDate}
      onDescriptionChange={setDescription}
      onAmountChange={setAmount}
      onRecurrenceChange={setRecurrence}
      onJarChange={setJarId}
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
        <Button 
          variant="outline" 
          size="sm"
          className="w-full gap-2 border-green-500 hover:border-green-600"
        >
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
