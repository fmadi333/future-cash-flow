import React from 'react';

interface MonthSummaryProps {
  monthTotal: number;
  cumulativeTotal?: number;
  showCumulative?: boolean;
}

export const MonthSummary: React.FC<MonthSummaryProps> = ({ 
  monthTotal, 
  cumulativeTotal,
  showCumulative = false 
}) => {
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="text-right text-sm text-gray-600 pr-4 space-y-1">
      <div>
        Month total: <span className={`font-semibold ${monthTotal >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          ${formatAmount(monthTotal)}
        </span>
      </div>
      {showCumulative && cumulativeTotal !== undefined && (
        <div>
          Month-end balance: <span className="font-semibold text-blue-600">
            ${formatAmount(cumulativeTotal)}
          </span>
        </div>
      )}
    </div>
  );
};