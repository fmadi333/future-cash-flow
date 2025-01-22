import React from 'react';
import { Transaction } from '@/types/transaction';
import { TransactionForm } from './TransactionForm';

interface InitialBalanceFormProps {
  onSubmit: (transaction: Omit<Transaction, 'id' | 'balance'>) => void;
}

export const InitialBalanceForm: React.FC<InitialBalanceFormProps> = ({ onSubmit }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-sm">
        <h1 className="text-2xl font-semibold text-center mb-6">
          Welcome to Cash Flow Forecast
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Let's start by setting your current balance
        </p>
        <TransactionForm onSubmit={onSubmit} isInitialBalance />
      </div>
    </div>
  );
};