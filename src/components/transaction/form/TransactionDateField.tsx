import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface TransactionDateFieldProps {
  date: string;
  onChange: (date: string) => void;
}

export const TransactionDateField: React.FC<TransactionDateFieldProps> = ({ date, onChange }) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="date">Date</Label>
      <Input
        id="date"
        type="date"
        value={date}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  );
};