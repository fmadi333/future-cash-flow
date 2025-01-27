import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Jar } from '@/hooks/useJars';

interface JarsListProps {
  jars: Jar[];
  onCreateJar: (name: string) => Promise<void>;
}

export const JarsList: React.FC<JarsListProps> = ({ jars, onCreateJar }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [newJarName, setNewJarName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newJarName.trim()) {
      await onCreateJar(newJarName.trim());
      setNewJarName('');
      setIsOpen(false);
    }
  };

  const formatAmount = (amount: number = 0) => {
    return amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Savings Jars</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Jar
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Savings Jar</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Enter jar name"
                value={newJarName}
                onChange={(e) => setNewJarName(e.target.value)}
              />
              <Button type="submit" className="w-full">
                Create Jar
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {jars.map((jar) => (
          <div
            key={jar.id}
            className="p-4 rounded-lg border border-blue-200 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <h3 className="font-medium text-gray-900 mb-2">{jar.name}</h3>
            <p className="text-blue-600 font-bold">{formatAmount(jar.balance)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};