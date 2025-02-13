
import React from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { useTransactions } from '@/hooks/useTransactions';
import { useJars } from '@/hooks/useJars';
import { Header } from '@/components/Header';

export const Transfers = () => {
  const { handleAddTransaction } = useTransactions();
  const { jars } = useJars();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Header onSignOut={() => {}} />
        
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-6">Make a Transfer</h2>
            <TransactionForm 
              onSubmit={handleAddTransaction}
              jars={jars}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
