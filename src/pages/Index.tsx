import React from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { InitialBalanceForm } from '@/components/InitialBalanceForm';
import { Header } from '@/components/Header';
import { FinancialMetrics } from '@/components/transaction/FinancialMetrics';
import { useTransactions } from '@/hooks/useTransactions';

const Index = () => {
  const {
    transactions,
    hasInitialBalance,
    editingTransaction,
    handleAddTransaction,
    handleInitialBalance,
    handleEditTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleSignOut,
  } = useTransactions();

  if (!hasInitialBalance) {
    return <InitialBalanceForm onSubmit={handleInitialBalance} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-10 bg-gray-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Header onSignOut={handleSignOut} />
          
          <div className="mt-8">
            <FinancialMetrics transactions={transactions} />
          </div>
          
          <div className="mb-8">
            <TransactionForm 
              onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
              initialData={editingTransaction}
              onCancel={editingTransaction ? () => handleEditTransaction(null) : undefined}
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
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

export default Index;