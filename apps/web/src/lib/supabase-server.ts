import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { hasSupabase } from "@dkc/db";

export const isAuthConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/**
 * サーバー側の Supabase クライアント。
 *
 * セッションは cookie に載る。Server Component からは cookie を書けない場面があるので、
 * 書き込みの失敗は握りつぶす（middleware 側で必ず更新されるため）。
 */
export async function supabaseServer() {
  const jar = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (list) => {
          try {
            for (const { name, value, options } of list) jar.set(name, value, options);
          } catch {
            /* Server Component からは書けない。middleware が更新する */
          }
        },
      },
    },
  );
}

export { hasSupabase };
