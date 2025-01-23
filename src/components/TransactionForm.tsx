import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RecurrenceType, Transaction } from '@/types/transaction';
import { PlusCircle } from 'lucide-react';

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
    // Remove any existing commas before parsing
    const cleanAmount = amount.replace(/,/g, '');
    onSubmit({
      date,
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

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove any non-numeric characters except decimal point and minus sign
    const value = e.target.value.replace(/[^\d.-]/g, '');
    setAmount(value);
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>
      {!isInitialBalance && (
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter description"
            required
          />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          value={amount}
          onChange={handleAmountChange}
          placeholder="Enter amount"
          required
        />
      </div>
      {!isInitialBalance && (
        <div className="space-y-2">
          <Label>Recurrence</Label>
          <Select value={recurrence} onValueChange={(value: RecurrenceType) => setRecurrence(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select recurrence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">One-time</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="biweekly">Biweekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
              <SelectItem value="yearly">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          {isInitialBalance ? 'Set Balance' : (initialData ? 'Update' : 'Add Transaction')}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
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
