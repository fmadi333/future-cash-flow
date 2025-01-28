import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Jar } from '@/hooks/useJars';
import { useJarBalance } from './useJarBalance';

export const useJarFetch = () => {
  const { toast } = useToast();
  const { calculateJarBalance } = useJarBalance();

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
            const balance = await calculateJarBalance(jar.id, jar.name);
            return { ...jar, balance };
          })
        );

        return jarsWithBalances;
      }
      return [];
    } catch (error: any) {
      console.error('Error fetching jars:', error);
      toast({
        title: "Error fetching jars",
        description: error.message,
        variant: "destructive",
      });
      return [];
    }
  };

  return {
    fetchJars,
  };
};