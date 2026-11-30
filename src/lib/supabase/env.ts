export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False until Supabase env vars are set. The public site then shows sample content. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
