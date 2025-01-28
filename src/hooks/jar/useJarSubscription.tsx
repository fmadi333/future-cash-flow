import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useJarSubscription = (onTransactionChange: () => Promise<void>) => {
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
        (payload) => {
          console.log('Transaction changed, refreshing jar balances:', payload);
          onTransactionChange();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [onTransactionChange]);
};