import Link from "next/link";
import { ArrowRight, EnvelopeSimple } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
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
    noAccount: "はじめての方も、同じ入口から登録できます。",
    freeNote: "無料プランはクレジットカード不要。パスワードもありません。",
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
    noAccount: "New here? The same form creates your account.",
    freeNote: "The free plan needs no credit card and no password.",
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
      <main className="auth-page">
        <section className="auth-panel">
          <EnvelopeSimple size={28} weight="duotone" />
          <h1>{c.title}</h1>

        {q.sent ? (
          <div className="auth-notice">
            <p>{c.sent(q.sent)}</p>
            <p className="dim">{c.sentNote}</p>
          </div>
        ) : (
          <>
            <p className="muted auth-lead">{c.lead}</p>
            {q.error && (
              <p className="auth-error">
                {q.error === "empty" ? c.errorEmpty : c.errorSend}
              </p>
            )}
            <form action={sendMagicLink} className="auth-form">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="next" value={q.next ?? `/${locale}/welcome`} />
              <input
                name="email" type="email" required autoComplete="email" placeholder={c.placeholder}
              />
              <button className="btn" type="submit">
                {c.submit}<ArrowRight size={15} />
              </button>
            </form>
            <p className="dim auth-note">{c.noAccount}</p>
            <p className="auth-free-note">{c.freeNote}</p>
          </>
        )}

          <Link href={`/${locale}/pricing`} className="route-text-link auth-pricing">{c.pricing}<ArrowRight size={15} /></Link>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
