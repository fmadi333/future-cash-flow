import React from 'react';

interface MonthSummaryProps {
  balance: number;
}

export const MonthSummary: React.FC<MonthSummaryProps> = ({ balance }) => {
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="text-right text-sm text-gray-600 pr-4">
      Month-end balance: <span className="font-semibold text-blue-600">${formatAmount(balance)}</span>
    </div>
  );
};