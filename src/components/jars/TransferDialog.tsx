
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface TransferDialogProps {
  jarName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  transferAmount: string;
  onTransferAmountChange: (amount: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const TransferDialog: React.FC<TransferDialogProps> = ({
  jarName,
  isOpen,
  onOpenChange,
  transferAmount,
  onTransferAmountChange,
  onSubmit,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="icon"
          className="h-10 w-10 rounded-full border-2 border-green-500 bg-white hover:bg-white hover:border-green-600 p-0 relative"
          onClick={() => onOpenChange(true)}
        >
          <div className="flex items-center justify-center gap-0.5">
            <span className="text-black font-medium text-sm">+/-</span>
            <span className="text-green-500 font-bold text-lg">$</span>
          </div>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Money to {jarName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={transferAmount}
              onChange={(e) => onTransferAmountChange(e.target.value)}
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
