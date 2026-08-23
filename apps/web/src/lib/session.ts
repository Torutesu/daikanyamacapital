import { cookies } from "next/headers";
import { hasSupabase } from "@dkc/db";
import { isAuthConfigured, supabaseServer } from "./supabase-server";

export type Session = { userId: string; email: string } | null;

/**
 * ログイン中の会員。
 *
 * 認証が未設定の開発時は、課金スタブの cookie があればログイン扱いにする。
 * 画面と課金導線を env なしで最後まで触れるようにするための措置で、
 * 本番では isAuthConfigured が true になるのでここは通らない。
 */
export async function getSession(): Promise<Session> {
  if (!isAuthConfigured) {
    const jar = await cookies();
    return jar.get("dkc_dev_billing") || jar.get("dkc_dev_plan")
      ? { userId: "dev-user", email: "dev@example.com" }
      : null;
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.getUser();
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
