"use server";

import { redirect } from "next/navigation";
import { isAuthConfigured, supabaseServer } from "@/lib/supabase-server";
import { writeDevBilling } from "@/lib/billing";

/**
 * マジックリンクを送る。
 *
 * パスワードを預からない。購読メディアの入口はメールアドレスなので、
 * 「メールを入れる」以上の手数を最初に求める理由がない。
 */
export async function sendMagicLink(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const locale = String(formData.get("locale") ?? "ja");
  const next = String(formData.get("next") ?? `/${locale}/welcome`);
  if (!email) redirect(`/${locale}/signin?error=empty`);

  if (!isAuthConfigured) {
    // 認証が未設定の開発時は、そのままログイン扱いにして画面を進める
    await writeDevBilling({ plan: "free", status: "active" });
    redirect(next);
  }

  const supabase = await supabaseServer();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}&locale=${locale}`,
      shouldCreateUser: true,
    },
  });

  if (error) redirect(`/${locale}/signin?error=send`);
  redirect(`/${locale}/signin?sent=${encodeURIComponent(email)}`);
}
