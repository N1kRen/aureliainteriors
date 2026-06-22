import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-free client for published website content.
 * Safe in generateStaticParams, metadata generation, and static builds because
 * it uses only the public key and remains constrained by Row Level Security.
 */
export function createSupabasePublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
