
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://uyysymrbkuhudfkyqnfd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5eXN5bXJia3VodWRma3lxbmZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc0Mjg4MTEsImV4cCI6MjA1MzAwNDgxMX0.maegrNNF-hAoHZ5ou1vL-CcbpLW5BQjmQWqP_Qx7jOY";

export const supabase = createClient<Database>(
  SUPABASE_URL, 
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
