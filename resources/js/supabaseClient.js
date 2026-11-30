import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    || document.querySelector('meta[name="supabase-url"]')?.content;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
    || document.querySelector('meta[name="supabase-anon-key"]')?.content;

export const supabase = supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
