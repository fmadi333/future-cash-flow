
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PiggyBank } from 'lucide-react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Jar } from '@/hooks/useJars';

interface TransferToJarFormProps {
  onSubmit: (amount: number, jarId: string) => void;
  jars: Jar[];
}

export const TransferToJarForm: React.FC<TransferToJarFormProps> = ({ onSubmit, jars }) => {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [selectedJarId, setSelectedJarId] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedJarId && amount) {
      onSubmit(parseFloat(amount), selectedJarId);
      setAmount('');
      setSelectedJarId('');
      setOpen(false);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove any non-numeric characters except decimal point
    const value = e.target.value.replace(/[^\d.]/g, '');
    setAmount(value);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full gap-2 mb-2">
          <PiggyBank className="h-4 w-4" />
          Savings Goal Transfers
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer to Savings Goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="jar">Select Goal</Label>
            <Select
              value={selectedJarId}
              onValueChange={setSelectedJarId}
            >
              <SelectTrigger id="jar">
                <SelectValue placeholder="Select a goal" />
              </SelectTrigger>
              <SelectContent>
                {jars.map((jar) => (
                  <SelectItem key={jar.id} value={jar.id}>
                    {jar.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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

          <Button type="submit" className="w-full">
            Transfer
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
