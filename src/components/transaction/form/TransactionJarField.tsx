import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Jar } from '@/hooks/useJars';

interface TransactionJarFieldProps {
  jarId?: string;
  jars: Jar[];
  onChange: (jarId: string | undefined) => void;
}

export const TransactionJarField: React.FC<TransactionJarFieldProps> = ({
  jarId,
  jars,
  onChange,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="jar">Savings Jar (optional)</Label>
      <Select
        value={jarId || ""}
        onValueChange={(value) => onChange(value || undefined)}
      >
        <SelectTrigger id="jar">
          <SelectValue placeholder="Select a jar" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">None</SelectItem>
          {jars.map((jar) => (
            <SelectItem key={jar.id} value={jar.id}>
              {jar.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};