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
      Month total: <span className={`font-semibold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
        ${formatAmount(balance)}
      </span>
    </div>
  );
};