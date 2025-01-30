import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Jar } from '@/hooks/useJars';

export const useJarFetch = () => {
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
        return jarsData;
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