
import React from 'react';
import { JarsList } from '@/components/jars/JarsList';
import { useJars } from '@/hooks/useJars';
import { Header } from '@/components/Header';

export const Jars = () => {
  const { jars, createJar } = useJars();

  const handleTransferToJar = (amount: number, jarId: string, jarName: string) => {
    // Implementation from Index page
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Header onSignOut={() => {}} />
        
        <div className="mt-8">
          <JarsList 
            jars={jars} 
            onCreateJar={createJar}
            onTransferToJar={handleTransferToJar}
          />
        </div>
      </div>
    </div>
  );
};
