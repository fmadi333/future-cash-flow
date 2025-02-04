import React, { useState } from 'react';
import { useToast } from "@/components/ui/use-toast";
import { Jar } from '@/hooks/useJars';
import { supabase } from '@/integrations/supabase/client';
import { CreateJarDialog } from './CreateJarDialog';
import { JarCard } from './JarCard';

interface JarsListProps {
  jars: Jar[];
  onCreateJar: (name: string) => Promise<void>;
  onTransferToJar: (amount: number, jarId: string, jarName: string) => void;
}

export const JarsList: React.FC<JarsListProps> = ({ jars, onCreateJar, onTransferToJar }) => {
  const [transferAmount, setTransferAmount] = useState('');
  const [selectedJarId, setSelectedJarId] = useState<string | null>(null);
  const { toast } = useToast();

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedJarId && transferAmount) {
      const amount = parseFloat(transferAmount);
      const jar = jars.find(j => j.id === selectedJarId);
      if (jar) {
        try {
          const { error: updateError } = await supabase
            .from('jars')
            .update({ balance: (jar.balance || 0) + amount })
            .eq('id', selectedJarId);

          if (updateError) throw updateError;

          // Update the description to include the jar index for color matching
          const jarIndex = jars.findIndex(j => j.id === selectedJarId);
          onTransferToJar(amount, selectedJarId, `Jar ${jarIndex + 1}`);
          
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
        <CreateJarDialog onCreateJar={onCreateJar} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {jars.map((jar, index) => (
          <JarCard
            key={jar.id}
            jar={jar}
            jarIndex={index}
            selectedJarId={selectedJarId}
            transferAmount={transferAmount}
            onOpenTransfer={(jarId) => setSelectedJarId(jarId)}
            onTransferAmountChange={setTransferAmount}
            onTransferSubmit={handleTransferSubmit}
            onDeleteJar={handleDeleteJar}
            formatAmount={formatAmount}
          />
        ))}
      </div>
    </div>
  );
};