
import React from 'react';
import { CreateJarDialog } from './CreateJarDialog';

interface JarsHeaderProps {
  onCreateJar: (name: string) => Promise<void>;
}

export const JarsHeader: React.FC<JarsHeaderProps> = ({ onCreateJar }) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-semibold">Savings Goals</h2>
      <CreateJarDialog onCreateJar={onCreateJar} />
    </div>
  );
};
