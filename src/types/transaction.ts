export type RecurrenceType = 'none' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  recurrence: RecurrenceType;
  balance: number;
}