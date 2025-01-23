import React from 'react';

interface MonthSummaryProps {
  balance: number;
}

export const MonthSummary: React.FC<MonthSummaryProps> = ({ balance }) => {
  return (
    <div className="text-right text-sm text-gray-600 pr-4">
      Month-end balance: <span className="font-semibold text-blue-600">${balance.toFixed(2)}</span>
    </div>
  );
};