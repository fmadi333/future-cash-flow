
export type RecurrenceType = 'none' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Transaction {
  id: string;
  user_id?: string;
  date: string;
  description: string;
  amount: number;
  recurrence: RecurrenceType;
  balance: number;
  created_at?: string;
  jar_id?: string;
  credit_card_id?: string | null;
}
