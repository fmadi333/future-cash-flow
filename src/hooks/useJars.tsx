import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export interface Jar {
  id: string;
  name: string;
  balance?: number;
}

export const useJars = () => {
  const [jars, setJars] = useState<Jar[]>([]);
  const { toast } = useToast();

  const fetchJars = async () => {
    try {
      console.log('Fetching jars...');
      const { data: jarsData, error: jarsError } = await supabase
        .from('jars')
        .select('*')
        .order('created_at', { ascending: true });

      if (jarsError) throw jarsError;

      if (jarsData) {
        console.log('Fetched jars:', jarsData);
        
        // Fetch transactions for each jar to calculate balances
        const jarsWithBalances = await Promise.all(
          jarsData.map(async (jar) => {
            const { data: transactions, error: transactionsError } = await supabase
              .from('transactions')
              .select('amount, description')
              .eq('jar_id', jar.id);

            if (transactionsError) {
              console.error('Error fetching transactions for jar:', jar.name, transactionsError);
              throw transactionsError;
            }

            // Calculate balance by summing all transactions
            const balance = transactions?.reduce((sum, t) => {
              const amount = Number(t.amount);
              // For transfers to jars, we need to use the absolute value since the transaction
              // is stored as negative in the main account
              if (t.description?.toLowerCase().includes('transfer to')) {
                return sum + Math.abs(amount);
              }
              return sum + amount;
            }, 0) || 0;

            console.log(`Calculated balance for jar ${jar.name}:`, balance);
            return { ...jar, balance };
          })
        );

        setJars(jarsWithBalances);
      }
    } catch (error: any) {
      console.error('Error fetching jars:', error);
      toast({
        title: "Error fetching jars",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const createJar = async (name: string) => {
    try {
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('jars')
        .insert({ 
          name,
          user_id: user.id 
        })
        .select()
        .single();

      if (error) throw error;

      if (data) {
        toast({
          title: "Jar created",
          description: `${name} jar has been created successfully.`,
        });
        await fetchJars();
      }
    } catch (error: any) {
      console.error('Error creating jar:', error);
      toast({
        title: "Error creating jar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  // Set up real-time subscription for transactions
  useEffect(() => {
    const channel = supabase
      .channel('jar-transactions')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions'
        },
        () => {
          console.log('Transaction changed, refreshing jar balances');
          fetchJars();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchJars();
  }, []);

  return {
    jars,
    createJar,
    fetchJars,
  };
};