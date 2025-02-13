
import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TransferDialog } from './TransferDialog';
import { Jar } from '@/hooks/useJars';
import { getJarColor } from '@/utils/jarColors';

interface JarCardProps {
  jar: Jar;
  selectedJarId: string | null;
  transferAmount: string;
  jarIndex: number;
  onOpenTransfer: (jarId: string) => void;
  onTransferAmountChange: (amount: string) => void;
  onTransferSubmit: (e: React.FormEvent) => void;
  onDeleteJar: (jarId: string, balance: number) => void;
  formatAmount: (amount?: number) => string;
}

export const JarCard: React.FC<JarCardProps> = ({
  jar,
  selectedJarId,
  transferAmount,
  jarIndex,
  onOpenTransfer,
  onTransferAmountChange,
  onTransferSubmit,
  onDeleteJar,
  formatAmount,
}) => {
  const backgroundColor = getJarColor(jarIndex);

  return (
    <div 
      className="p-3 rounded-lg border border-blue-200 bg-white shadow-sm hover:shadow-md transition-shadow"
      style={{ backgroundColor }}
      data-jar-name={jar.name}
    >
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-medium text-sm text-gray-900">{jar.name}</h3>
        {jar.balance === 0 && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDeleteJar(jar.id, jar.balance)}
            className="h-5 w-5 -mt-1 -mr-1"
          >
            <Trash2 className="h-3 w-3 text-gray-500 hover:text-red-500" />
          </Button>
        )}
      </div>
      <p className="text-blue-600 font-bold text-sm mb-2">{formatAmount(jar.balance)}</p>
      
      <TransferDialog
        jarName={jar.name}
        isOpen={selectedJarId === jar.id}
        onOpenChange={(open) => {
          if (open) {
            onOpenTransfer(jar.id);
          } else {
            onOpenTransfer('');
          }
        }}
        transferAmount={transferAmount}
        onTransferAmountChange={onTransferAmountChange}
        onSubmit={onTransferSubmit}
      />
    </div>
  );
};
