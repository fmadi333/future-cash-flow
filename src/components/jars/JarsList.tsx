import React from 'react';
import { Jar } from '@/hooks/useJars';
import { JarsHeader } from './JarsHeader';
import { JarCard } from './JarCard';
import { useJarTransfer } from './useJarTransfer';
import { useJarDeletion } from './useJarDeletion';

interface JarsListProps {
  jars: Jar[];
  onCreateJar: (name: string) => Promise<void>;
  onTransferToJar: (amount: number, jarId: string, jarName: string) => void;
}

export const JarsList: React.FC<JarsListProps> = ({ 
  jars, 
  onCreateJar, 
  onTransferToJar 
}) => {
  const {
    transferAmount,
    selectedJarId,
    setTransferAmount,
    setSelectedJarId,
    handleTransferSubmit,
    formatAmount,
  } = useJarTransfer(jars, onTransferToJar);

  const { handleDeleteJar } = useJarDeletion();

  return (
    <div className="mb-6">
      <JarsHeader onCreateJar={onCreateJar} />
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