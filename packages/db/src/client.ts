import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase が未設定でもアプリが起動するようにする。
 * `pnpm dev` が env なしで動くことは、スキャフォールドの要件そのもの。
 */
export const hasSupabase = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);

let cached: SupabaseClient | null = null;

/** service role クライアント。サーバ側でのみ使う（RLS を越える） */
export function serviceClient(): SupabaseClient {
  if (!hasSupabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  cached ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  return cached;
}
