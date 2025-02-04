import { useState } from 'react';
import { useToast } from "@/components/ui/use-toast";
import { supabase } from '@/integrations/supabase/client';
import { Jar } from '@/hooks/useJars';

export const useJarTransfer = (
  jars: Jar[],
  onTransferToJar: (amount: number, jarId: string, jarName: string) => void
) => {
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

  const formatAmount = (amount: number = 0) => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  return {
    transferAmount,
    selectedJarId,
    setTransferAmount,
    setSelectedJarId,
    handleTransferSubmit,
    formatAmount,
  };
};