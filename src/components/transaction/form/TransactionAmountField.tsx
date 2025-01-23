import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface TransactionAmountFieldProps {
  amount: string;
  onChange: (amount: string) => void;
}

export const TransactionAmountField: React.FC<TransactionAmountFieldProps> = ({ amount, onChange }) => {
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove any non-numeric characters except decimal point and minus sign
    const value = e.target.value.replace(/[^\d.-]/g, '');
    onChange(value);
  };

  return (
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
  );
};