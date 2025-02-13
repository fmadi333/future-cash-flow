import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

interface HeaderProps {
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSignOut }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold mb-1 sm:mb-2">Cash Flow Forecast</h1>
        <p className="text-sm sm:text-base text-gray-600">
          Track and forecast your cash flow for the next 18 months
        </p>
      </div>
      <Button
        variant="outline"
        onClick={onSignOut}
        className="gap-2 w-full sm:w-auto"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </Button>
    </div>
  );
};