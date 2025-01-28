import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

export const useJarCreation = (onSuccess: () => Promise<void>) => {
  const { toast } = useToast();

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
        await onSuccess();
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

  return {
    createJar,
  };
};