export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
/** When the anon key is not configured the app runs in DEMO mode with sample data. */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);
