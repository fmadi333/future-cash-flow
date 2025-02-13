
import React from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, Home } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSignOut }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold mb-1 sm:mb-2">Cash Flow Forecast</h1>
        <p className="text-sm sm:text-base text-gray-600">
          Track and forecast your cash flow for the next 18 months
        </p>
      </div>
      <div className="flex gap-2">
        {location.pathname !== '/' && (
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
        )}
        <Button
          variant="outline"
          onClick={onSignOut}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};
