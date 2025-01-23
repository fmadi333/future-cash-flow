import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface TransactionDescriptionFieldProps {
  description: string;
  onChange: (description: string) => void;
}

export const TransactionDescriptionField: React.FC<TransactionDescriptionFieldProps> = ({ 
  description, 
  onChange 
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="description">Description</Label>
      <Input
        id="description"
        value={description}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter description"
        required
      />
    </div>
  );
};