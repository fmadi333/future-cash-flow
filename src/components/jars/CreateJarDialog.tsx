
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

interface CreateJarDialogProps {
  onCreateJar: (name: string) => Promise<void>;
}

export const CreateJarDialog: React.FC<CreateJarDialogProps> = ({ onCreateJar }) => {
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

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="border-green-500 hover:border-green-600"
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Savings Goal
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Savings Goal</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Enter goal name"
            value={newJarName}
            onChange={(e) => setNewJarName(e.target.value)}
          />
          <Button type="submit" className="w-full">
            Create Goal
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
