
import React from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { InitialBalanceForm } from '@/components/InitialBalanceForm';
import { Header } from '@/components/Header';
import { FinancialMetrics } from '@/components/transaction/FinancialMetrics';
import { useTransactions } from '@/hooks/useTransactions';
import { JarsList } from '@/components/jars/JarsList';
import { useJars } from '@/hooks/useJars';
import { format } from 'date-fns';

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
  const [currentDate, setCurrentDate] = React.useState(new Date());

  // Update date at midnight
  React.useEffect(() => {
    const updateDate = () => setCurrentDate(new Date());
    
    // Calculate time until next midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const timeUntilMidnight = tomorrow.getTime() - now.getTime();

    // Set initial timeout to update at midnight
    const timeout = setTimeout(() => {
      updateDate();
      // After first update, set interval to update every 24 hours
      setInterval(updateDate, 24 * 60 * 60 * 1000);
    }, timeUntilMidnight);

    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const handleTransferToJar = (amount: number, jarId: string, jarName: string) => {
    handleAddTransaction({
      date: new Date().toISOString().split('T')[0],
      description: `Transfer to ${jarName} jar`,
      amount: -amount,
      recurrence: 'none',
      jar_id: jarId,
    });
  };

  const getCurrentBalance = () => {
    if (!transactions.length) return 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter transactions up to today and calculate the sum
    const currentBalance = transactions
      .filter(t => new Date(t.date) <= today)
      .reduce((sum, t) => sum + t.amount, 0);
    
    return currentBalance;
  };

  if (!hasInitialBalance) {
    return <InitialBalanceForm onSubmit={handleInitialBalance} jars={jars} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-10 bg-gray-50">
        <div className="max-w-4xl mx-auto px-2 py-1 sm:px-4 sm:py-2">
          <Header onSignOut={handleSignOut} />
          
          <div className="grid grid-cols-4 gap-2 mt-2">
            <div className="p-2 bg-white rounded-lg shadow-sm space-y-0.5 ring-2 ring-blue-200">
              <div className="text-xs text-gray-500">Today</div>
              <div className="font-bold text-blue-600 text-sm">
                ${getCurrentBalance().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-gray-400">{format(currentDate, 'MMM d, yyyy')}</div>
            </div>

            <div className="col-span-3">
              <FinancialMetrics transactions={transactions} />
            </div>
          </div>

          <div className="mt-2">
            <JarsList 
              jars={jars} 
              onCreateJar={createJar}
              onTransferToJar={handleTransferToJar}
            />
          </div>

          <div className="mt-2 bg-gray-50 border-b">
            <TransactionForm 
              onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
              initialData={editingTransaction}
              onCancel={editingTransaction ? () => handleEditTransaction(null) : undefined}
              jars={jars}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-4xl mx-auto w-full px-2 pb-4 sm:px-4 sm:pb-6" style={{ marginTop: "calc(100vh - 70vh)" }}>
        <div className="bg-white rounded-lg shadow-sm p-2">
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
