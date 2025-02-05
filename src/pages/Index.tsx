import React from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { InitialBalanceForm } from '@/components/InitialBalanceForm';
import { Header } from '@/components/Header';
import { FinancialMetrics } from '@/components/transaction/FinancialMetrics';
import { useTransactions } from '@/hooks/useTransactions';
import { JarsList } from '@/components/jars/JarsList';
import { useJars } from '@/hooks/useJars';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';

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

  const { jars, createJar } = useJars();

  const handleTransferToJar = (amount: number, jarId: string, jarName: string) => {
    handleAddTransaction({
      date: new Date().toISOString().split('T')[0],
      description: `Transfer to ${jarName} jar`,
      amount: -amount,
      recurrence: 'none',
      jar_id: jarId,
    });
  };

  if (!hasInitialBalance) {
    return <InitialBalanceForm onSubmit={handleInitialBalance} jars={jars} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-10 bg-gray-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:py-8">
          <div className="flex justify-between items-center">
            <Header onSignOut={handleSignOut} />
            <Link to="/credit-card">
              <Button variant="outline" className="gap-2">
                <CreditCard className="h-4 w-4" />
                Credit Card
              </Button>
            </Link>
          </div>
          
          <div className="mt-6 sm:mt-8">
            <FinancialMetrics transactions={transactions} />
          </div>

          <div className="mt-6">
            <JarsList 
              jars={jars} 
              onCreateJar={createJar}
              onTransferToJar={handleTransferToJar}
            />
          </div>
          
          <div className="mb-6 sm:mb-8">
            <TransactionForm 
              onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
              initialData={editingTransaction}
              onCancel={editingTransaction ? () => handleEditTransaction(null) : undefined}
              jars={jars}
            />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-6 sm:pb-8">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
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