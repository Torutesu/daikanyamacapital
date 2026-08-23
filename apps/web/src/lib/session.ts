import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { hasSupabase } from "@dkc/db";
import type { Plan } from "@dkc/entitlements";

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
    return jar.get("dkc_dev_plan") ? { userId: "dev-user", email: "dev@example.com" } : null;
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

/** 開発用: cookie で見たいプランを切り替える */
export async function devPlanOverride(): Promise<Plan | null> {
  if (hasSupabase) return null;
  const jar = await cookies();
  const raw = jar.get("dkc_dev_plan")?.value;
  return (["free", "member", "all_access", "team"] as const).includes(raw as Plan)
    ? (raw as Plan)
    : null;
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
