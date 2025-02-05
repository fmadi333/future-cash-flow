import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from './use-toast';

export interface CreditCard {
  id: string;
  name: string;
  created_at: string;
}

export const useCreditCards = () => {
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCreditCards = async () => {
    try {
      console.log('Fetching credit cards...');
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.user) {
        throw new Error('No authenticated user');
      }

      const { data, error } = await supabase
        .from('credit_cards')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;

      console.log('Fetched credit cards:', data);
      setCreditCards(data || []);
    } catch (error: any) {
      console.error('Error fetching credit cards:', error);
      toast({
        title: "Error fetching credit cards",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createCreditCard = async (name: string) => {
    try {
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session?.user) {
        throw new Error('No authenticated user');
      }

      const { data, error } = await supabase
        .from('credit_cards')
        .insert([{ 
          name,
          user_id: session.session.user.id 
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Credit card created",
        description: "Your credit card has been created successfully.",
      });

      await fetchCreditCards();
      return data;
    } catch (error: any) {
      console.error('Error creating credit card:', error);
      toast({
        title: "Error creating credit card",
        description: error.message,
        variant: "destructive",
      });
      return null;
    }
  };

  useEffect(() => {
    fetchCreditCards();
  }, []);

  return {
    creditCards,
    loading,
    createCreditCard,
    fetchCreditCards,
  };
};