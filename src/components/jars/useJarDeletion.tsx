import { useToast } from "@/components/ui/use-toast";
import { supabase } from '@/integrations/supabase/client';

export const useJarDeletion = () => {
  const { toast } = useToast();

  const handleDeleteJar = async (jarId: string, balance: number = 0) => {
    if (balance !== 0) {
      toast({
        title: "Cannot delete jar",
        description: "The jar must have a zero balance to be deleted.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('jars')
        .delete()
        .eq('id', jarId);

      if (error) throw error;

      toast({
        title: "Jar deleted",
        description: "The jar has been successfully deleted.",
      });
    } catch (error: any) {
      console.error('Error deleting jar:', error);
      toast({
        title: "Error deleting jar",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return { handleDeleteJar };
};