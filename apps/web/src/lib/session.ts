import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { hasSupabase } from "@dkc/db";

export type Session = { userId: string; email: string } | null;

/**
 * Supabase Auth のセッション。
 *
 * Supabase 未設定でもアプリが動くように、開発時は cookie でプランを差し替えられる
 * スタブに落ちる。ペイウォールの見え方を env なしで確認するための仕掛けで、
 * 本番では hasSupabase が true になるので通らない。
 */
export async function getSession(): Promise<Session> {
  if (!hasSupabase) {
    const jar = await cookies();
    // 開発時は課金スタブか旧 cookie のどちらかがあればログイン扱いにする
    return jar.get("dkc_dev_billing") || jar.get("dkc_dev_plan")
      ? { userId: "dev-user", email: "dev@example.com" }
      : null;
  }

  const jar = await cookies();
  const token = jar.get("sb-access-token")?.value;
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return { userId: data.user.id, email: data.user.email ?? "" };
}

export async function isAdmin(session: Session): Promise<boolean> {
  if (!session) return false;
  const allow = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  // 未設定なら開発中とみなし、Supabase が繋がっていない時だけ通す
  if (allow.length === 0) return !hasSupabase;
  return allow.includes(session.email);
}
