
import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSignOut }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold mb-0.5">Cash Flow Forecast</h1>
        <p className="text-xs sm:text-sm text-gray-600">
          Track and forecast your cash flow for the next 18 months
        </p>
      </div>
      <Button
        variant="outline"
        onClick={onSignOut}
        size="sm"
        className="border-green-500 hover:border-green-600 w-auto"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
};
