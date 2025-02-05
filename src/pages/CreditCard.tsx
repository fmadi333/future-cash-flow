import React, { useEffect } from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { Header } from '@/components/Header';
import { FinancialMetrics } from '@/components/transaction/FinancialMetrics';
import { useTransactions } from '@/hooks/useTransactions';
import { useJars } from '@/hooks/useJars';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateCreditCardDialog } from '@/components/creditCard/CreateCreditCardDialog';
import { useCreditCards } from '@/hooks/useCreditCards';
import { format, addMonths } from 'date-fns';

const CreditCardPage = () => {
  const {
    transactions,
    handleAddTransaction,
    handleEditTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleSignOut,
  } = useTransactions();

  const { jars } = useJars();
  const { creditCards, createCreditCard } = useCreditCards();

  // Calculate monthly balances and create payment transactions
  useEffect(() => {
    const createMonthlyPayments = async () => {
      if (!transactions.length || !creditCards.length) return;

      // Group transactions by month
      const monthlyBalances = transactions.reduce((acc, transaction) => {
        const monthKey = format(new Date(transaction.date), 'yyyy-MM');
        if (!acc[monthKey]) {
          acc[monthKey] = 0;
        }
        acc[monthKey] += transaction.amount;
        return acc;
      }, {} as Record<string, number>);

      // Create payment transactions for each month
      Object.entries(monthlyBalances).forEach(([monthKey, balance]) => {
        if (balance === 0) return;

        const [year, month] = monthKey.split('-');
        const paymentDate = `${year}-${month}-15`; // Set payment to 15th of each month
        
        // Only create future payments
        if (new Date(paymentDate) > new Date()) {
          handleAddTransaction({
            date: paymentDate,
            description: `Credit Card Payment - ${creditCards[0]?.name || 'Card'}`,
            amount: -balance, // Negative amount as it's a payment
            recurrence: 'none',
          });
        }
      });
    };

    createMonthlyPayments();
  }, [transactions, creditCards]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-10 bg-gray-50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:py-8">
          <div className="flex justify-between items-center">
            <Header onSignOut={handleSignOut} />
            <Link to="/">
              <Button variant="outline" className="gap-2">
                <CreditCard className="h-4 w-4" />
                Main Account
              </Button>
            </Link>
          </div>
          
          {creditCards.length === 0 ? (
            <div className="mt-6 sm:mt-8 max-w-sm mx-auto">
              <CreateCreditCardDialog onCreateCard={createCreditCard} />
            </div>
          ) : (
            <>
              <div className="mt-6 sm:mt-8">
                <FinancialMetrics transactions={transactions} />
              </div>
              
              <div className="mb-6 sm:mb-8">
                <TransactionForm 
                  onSubmit={handleAddTransaction}
                  jars={jars}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {creditCards.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 pb-6 sm:pb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <TransactionList
              transactions={transactions}
              onEdit={handleEditTransaction}
              onDelete={handleDeleteTransaction}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CreditCardPage;