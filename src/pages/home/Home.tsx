
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, PiggyBank, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to Your Financial Dashboard</h1>
          <p className="text-lg text-gray-600">Manage your finances, savings, and transfers all in one place</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <BarChart2 className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold">Balances</h2>
              <p className="text-gray-600">Track your account balances and transactions</p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/balances')}
              >
                View Balances
              </Button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="bg-green-100 p-3 rounded-full">
                <PiggyBank className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold">Savings Jars</h2>
              <p className="text-gray-600">Manage your savings goals and track progress</p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/jars')}
              >
                View Savings Jars
              </Button>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="bg-purple-100 p-3 rounded-full">
                <LogOut className="h-8 w-8 text-purple-600 transform rotate-90" />
              </div>
              <h2 className="text-xl font-semibold">Transfers</h2>
              <p className="text-gray-600">Make transfers between accounts and jars</p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/transfers')}
              >
                Make Transfers
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
