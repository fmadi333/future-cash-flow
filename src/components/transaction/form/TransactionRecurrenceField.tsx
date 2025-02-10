
import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RecurrenceType } from '@/types/transaction';

interface TransactionRecurrenceFieldProps {
  recurrence: RecurrenceType;
  onChange: (recurrence: RecurrenceType) => void;
}

export const TransactionRecurrenceField: React.FC<TransactionRecurrenceFieldProps> = ({ 
  recurrence, 
  onChange 
}) => {
  return (
    <div className="space-y-2">
      <Label>Recurrence</Label>
      <Select value={recurrence} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select recurrence" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">One-time</SelectItem>
          <SelectItem value="weekly">Weekly</SelectItem>
          <SelectItem value="biweekly">Biweekly</SelectItem>
          <SelectItem value="monthly">Monthly</SelectItem>
          <SelectItem value="quarterly">Quarterly</SelectItem>
          <SelectItem value="yearly">Yearly</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
