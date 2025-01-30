import React, { useState } from 'react';
import { Plus, Trash2, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Jar } from '@/hooks/useJars';
import { useToast } from "@/components/ui/use-toast";
import { supabase } from '@/integrations/supabase/client';

interface JarsListProps {
  jars: Jar[];
  onCreateJar: (name: string) => Promise<void>;
  onTransferToJar: (amount: number, jarId: string, jarName: string) => void;
}

export const JarsList: React.FC<JarsListProps> = ({ jars, onCreateJar, onTransferToJar }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newJarName, setNewJarName] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [selectedJarId, setSelectedJarId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newJarName.trim()) {
      await onCreateJar(newJarName.trim());
      setNewJarName('');
      setIsOpen(false);
    }
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedJarId && transferAmount) {
      const amount = parseFloat(transferAmount);
      const jar = jars.find(j => j.id === selectedJarId);
      if (jar) {
        try {
          // Update jar balance in the database
          const { error: updateError } = await supabase
            .from('jars')
            .update({ balance: (jar.balance || 0) + amount })
            .eq('id', selectedJarId);

          if (updateError) throw updateError;

          // Call the transfer function to create the transaction
          onTransferToJar(amount, selectedJarId, jar.name);
          setTransferAmount('');
          setSelectedJarId(null);

          toast({
            title: "Transfer successful",
            description: `Successfully transferred ${formatAmount(amount)} to ${jar.name}`,
          });
        } catch (error: any) {
          console.error('Error updating jar balance:', error);
          toast({
            title: "Transfer failed",
            description: error.message,
            variant: "destructive",
          });
        }
      }
    }
  };

  const handleDeleteJar = async (jarId: string, balance: number = 0) => {
    if (balance !== 0) {
      toast({
        title: "Cannot delete jar",
        description: "The jar must have a zero balance to be deleted.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('jars')
        .delete()
        .eq('id', jarId);

      if (error) throw error;

      toast({
        title: "Jar deleted",
        description: "The jar has been successfully deleted.",
      });
    } catch (error: any) {
      console.error('Error deleting jar:', error);
      toast({
        title: "Error deleting jar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const formatAmount = (amount: number = 0) => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Savings Jars</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Jar
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Savings Jar</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Enter jar name"
                value={newJarName}
                onChange={(e) => setNewJarName(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Create Jar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {jars.map((jar) => (
          <div
            key={jar.id}
            className="p-4 rounded-lg border border-blue-200 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-medium text-gray-900">{jar.name}</h3>
              {jar.balance === 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteJar(jar.id, jar.balance)}
                  className="h-6 w-6 -mt-1 -mr-1"
                >
                  <Trash2 className="h-4 w-4 text-gray-500 hover:text-red-500" />
                </Button>
              )}
            </div>
            <p className="text-blue-600 font-bold mb-3">{formatAmount(jar.balance)}</p>
            
            <Dialog open={selectedJarId === jar.id} onOpenChange={(open) => !open && setSelectedJarId(null)}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setSelectedJarId(jar.id)}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Money
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Money to {jar.name}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleTransferSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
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
          </div>
        ))}
      </div>
    </div>
  );
};