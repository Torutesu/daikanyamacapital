import Link from "next/link";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { isAuthConfigured } from "@/lib/supabase-server";
import { sendMagicLink } from "./actions";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    title: "サインイン",
    lead: "メールアドレスを入れてください。ログイン用のリンクをお送りします。パスワードはありません。",
    placeholder: "you@example.com",
    submit: "リンクを送る",
    sent: (email: string) => `${email} にリンクを送りました。メールを開いて、リンクを押してください。`,
    sentNote: "届かない場合は迷惑メールをご確認ください。5分ほど待っても届かなければ、もう一度お試しください。",
    errorEmpty: "メールアドレスを入れてください。",
    errorSend: "送信できませんでした。しばらく置いてからもう一度お試しください。",
    dev: "認証が未設定のため、送信するとそのままログイン状態になります。",
    noAccount: "はじめての方も、同じ入口から登録できます。",
    pricing: "プランを見る",
  },
  en: {
    title: "Sign in",
    lead: "Enter your email and we'll send you a sign-in link. No password.",
    placeholder: "you@example.com",
    submit: "Send the link",
    sent: (email: string) => `We sent a link to ${email}. Open your email and follow it.`,
    sentNote: "Check your spam folder if it doesn't arrive. Try again if nothing shows up in five minutes.",
    errorEmpty: "Please enter an email address.",
    errorSend: "We couldn't send it. Please try again in a moment.",
    dev: "Auth is not configured, so submitting will sign you in directly.",
    noAccount: "New here? The same form creates your account.",
    pricing: "See plans",
  },
} as const;

export default async function SignInPage({
  params, searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sent?: string; error?: string; next?: string }>;
}) {
  const locale = resolveLocale((await params).locale);
  const q = await searchParams;
  const c = COPY[locale];

  return (
    <>
      <Masthead locale={locale} />
      <section className="wrap-narrow" style={{ padding: "3.5rem 3rem 5rem", maxWidth: "34rem" }}>
        <h1 style={{ margin: "0 0 1rem", fontSize: "1.9rem" }}>{c.title}</h1>

        {q.sent ? (
          <div style={{ border: "1px solid var(--rule)", background: "var(--surface)", padding: "1.4rem" }}>
            <p style={{ margin: "0 0 .7rem", fontSize: ".95rem" }}>{c.sent(q.sent)}</p>
            <p className="dim" style={{ margin: 0, fontSize: ".8rem" }}>{c.sentNote}</p>
          </div>
        ) : (
          <>
            <p className="muted" style={{ margin: "0 0 1.6rem", fontSize: ".95rem" }}>{c.lead}</p>
            {q.error && (
              <p style={{ color: "var(--shu)", fontSize: ".85rem", margin: "0 0 1rem" }}>
                {q.error === "empty" ? c.errorEmpty : c.errorSend}
              </p>
            )}
            <form action={sendMagicLink} style={{ display: "flex", flexDirection: "column", gap: ".9rem" }}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="next" value={q.next ?? `/${locale}/account`} />
              <input
                name="email" type="email" required autoComplete="email" placeholder={c.placeholder}
                style={{
                  background: "var(--bg)", border: "1px solid var(--rule)", color: "var(--ink)",
                  padding: ".85rem 1rem", fontSize: "1rem", fontFamily: "inherit", borderRadius: 2,
                }}
              />
              <button className="btn" type="submit" style={{ cursor: "pointer", fontFamily: "inherit" }}>
                {c.submit}
              </button>
            </form>
            <p className="dim" style={{ margin: "1rem 0 0", fontSize: ".8rem" }}>{c.noAccount}</p>
            {!isAuthConfigured && (
              <p className="dim" style={{ margin: ".6rem 0 0", fontSize: ".78rem" }}>{c.dev}</p>
            )}
          </>
        )}

        <p style={{ marginTop: "2.5rem" }}>
          <Link href={`/${locale}/pricing`} className="muted" style={{ fontSize: ".85rem" }}>{c.pricing}</Link>
        </p>
      </section>
      <Footer locale={locale} />
    </>
  );
}
