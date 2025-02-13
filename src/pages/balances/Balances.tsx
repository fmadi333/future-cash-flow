
import React from 'react';
import { Header } from '@/components/Header';
import { FinancialMetrics } from '@/components/transaction/FinancialMetrics';
import { TransactionList } from '@/components/TransactionList';
import { useTransactions } from '@/hooks/useTransactions';

export const Balances = () => {
  const {
    transactions,
    handleEditTransaction,
    handleDeleteTransaction,
  } = useTransactions();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Header onSignOut={() => {}} />
        
        <div className="mt-8">
          <FinancialMetrics transactions={transactions} />
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <TransactionList
            transactions={transactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />
        </div>
      </div>
    </div>
  );
};
