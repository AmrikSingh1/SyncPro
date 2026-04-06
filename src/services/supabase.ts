import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nnxnaymejmutoynjbean.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ueG5heW1lam11dG95bmpiZWFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0OTIyNjgsImV4cCI6MjA5MTA2ODI2OH0.Mlpa0AybTYvLamnKHe68siyZGnjT9921BHPfxd0JZ80';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
