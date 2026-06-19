import { createClient } from "@supabase/supabase-js"

// Browser Supabase client (publishable key). Persists the session in
// localStorage so auth survives reloads. Only import from client components.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
)
