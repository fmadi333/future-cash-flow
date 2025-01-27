import React from 'react';
import { Transaction } from '@/types/transaction';
import { TransactionForm } from './TransactionForm';
import { Jar } from '@/hooks/useJars';

interface InitialBalanceFormProps {
  onSubmit: (transaction: Omit<Transaction, 'id' | 'balance'>) => void;
}

export const InitialBalanceForm: React.FC<InitialBalanceFormProps> = ({ onSubmit }) => {
  // Since this is the initial balance form, we pass an empty array for jars
  // as we don't want to allow jar selection for the initial balance
  const emptyJars: Jar[] = [];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-sm">
        <h1 className="text-2xl font-semibold text-center mb-6">
          Welcome to Cash Flow Forecast
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Let's start by setting your current balance
        </p>
        <TransactionForm onSubmit={onSubmit} isInitialBalance jars={emptyJars} />
      </div>
    </div>
  );
};