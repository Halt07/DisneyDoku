import { createClient, SupabaseClient } from '@supabase/supabase-js';

// The leaderboard's database. Its address and publishable key come from the environment:
// .env.local when running locally, and the repository's Actions variables when GitHub builds the site
// (see supabase/README.md). The publishable key is meant to be public: the table's rules decide what it can do.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// null when they aren't set, so the game still works and the leaderboard says it's unavailable
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
