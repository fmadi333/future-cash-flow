import React from 'react';
import { TransactionForm } from '@/components/TransactionForm';
import { TransactionList } from '@/components/TransactionList';
import { Header } from '@/components/Header';
import { useTransactions } from '@/hooks/useTransactions';
import { useJars } from '@/hooks/useJars';
import { Button } from '@/components/ui/button';
import { CreditCard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateCreditCardDialog } from '@/components/creditCard/CreateCreditCardDialog';
import { useCreditCards } from '@/hooks/useCreditCards';

const CreditCardPage = () => {
  const {
    transactions,
    handleAddTransaction,
    handleEditTransaction,
    handleUpdateTransaction,
    handleDeleteTransaction,
    handleSignOut,
    fetchCreditCardTransactions, // We'll add this to useTransactions
  } = useTransactions();

  const { jars } = useJars();
  const { creditCards, createCreditCard } = useCreditCards();

  // Use credit card specific transactions
  const [creditCardTransactions, setCreditCardTransactions] = React.useState([]);

  React.useEffect(() => {
    const loadCreditCardTransactions = async () => {
      const transactions = await fetchCreditCardTransactions();
      setCreditCardTransactions(transactions);
    };
    
    loadCreditCardTransactions();
  }, [fetchCreditCardTransactions]);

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
            <div className="mb-6 sm:mb-8">
              <TransactionForm 
                onSubmit={handleAddTransaction}
                jars={jars}
              />
            </div>
          )}
        </div>
      </div>

      {creditCards.length > 0 && (
        <div className="max-w-4xl mx-auto px-4 pb-6 sm:pb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
            <TransactionList
              transactions={creditCardTransactions}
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