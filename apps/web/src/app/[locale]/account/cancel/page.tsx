import Link from "next/link";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { cancelSubscription, pauseSubscription } from "@/lib/billing-actions";
import { readBillingState } from "@/lib/billing";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    title: "解約の前に",
    lead: "今は忙しいだけ、という場合は一時停止に切り替えられます。停止中は請求が止まります。会員向けの記事とアプリは、すでにお支払いいただいた期間の終わりまで読めます。期間が来ると自動で再開し、元に戻ります。",
    pause: (m: number) => `${m}ヶ月 止める`,
    or: "それでも解約する",
    reasonLabel: "差し支えなければ、理由を1つ選んでください",
    reasons: [
      "読む時間が取れなかった",
      "価格が見合わなかった",
      "欲しかった内容と違った",
      "アプリを使わなかった",
      "一時的に止めたいだけ",
      "その他",
    ],
    note: "解約しても、いま払っている期間の終わりまでは使えます。",
    confirm: "解約する",
    back: "やめる",
  },
  en: {
    title: "Before you cancel",
    lead: "If it is just bad timing, pause instead. Billing stops. Member articles and apps stay available to the end of the period you already paid for, and everything comes back when the pause ends.",
    pause: (m: number) => `Pause ${m} month${m > 1 ? "s" : ""}`,
    or: "Cancel anyway",
    reasonLabel: "If you don't mind, pick one reason",
    reasons: [
      "No time to read",
      "Too expensive",
      "Not the content I wanted",
      "Didn't use the apps",
      "Just want a break",
      "Something else",
    ],
    note: "You keep access to the end of the period you have already paid for.",
    confirm: "Cancel my membership",
    back: "Never mind",
  },
} as const;

/**
 * 解約フロー。
 * 解約より先に一時停止を提示する。ここを飛ばすと、戻ってくる人まで失う。
 */
export default async function CancelPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const session = await getSession();
  if (!session) return null;
  const billing = await readBillingState(session.userId);

  return (
    <>
      <Masthead locale={locale} />
      <section className="wrap-narrow" style={{ padding: "3rem 3rem 4rem", display: "flex", flexDirection: "column", gap: "2rem" }}>
        <div>
          <h1 style={{ margin: "0 0 .9rem", fontSize: "1.9rem" }}>{c.title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: ".95rem", maxWidth: "48ch" }}>{c.lead}</p>
        </div>

        <div style={{ border: "1px solid var(--rule)", background: "var(--surface)", padding: "1.6rem" }}>
          <form action={pauseSubscription} style={{ display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
            {[1, 2, 3].map((m) => (
              <button key={m} className="btn" name="months" value={m} type="submit"
                style={{ cursor: "pointer", fontFamily: "inherit" }}>
                {c.pause(m)}
              </button>
            ))}
          </form>
        </div>

        <form action={cancelSubscription} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="eyebrow">{c.or}</div>
          <fieldset style={{ border: "1px solid var(--rule)", padding: "1.2rem 1.4rem", margin: 0 }}>
            <legend className="dim" style={{ fontSize: ".78rem", padding: "0 .4rem" }}>{c.reasonLabel}</legend>
            <div style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
              {c.reasons.map((r, i) => (
                <label key={r} style={{ display: "flex", gap: ".6rem", alignItems: "center", fontSize: ".86rem" }}>
                  <input type="radio" name="reason" value={r} defaultChecked={i === 0} />
                  {r}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="dim" style={{ margin: 0, fontSize: ".78rem" }}>
            {c.note}
            {billing.currentPeriodEnd && `（${billing.currentPeriodEnd.slice(0, 10)}）`}
          </p>
          <div style={{ display: "flex", gap: ".8rem", alignItems: "center" }}>
            <button type="submit" className="btn-outline"
              style={{ padding: ".65rem 1.2rem", fontSize: ".82rem", cursor: "pointer", fontFamily: "inherit", borderRadius: 2, color: "var(--shu)", borderColor: "var(--shu)" }}>
              {c.confirm}
            </button>
            <Link href={`/${locale}/account`} className="muted" style={{ fontSize: ".82rem" }}>{c.back}</Link>
          </div>
        </form>
      </section>
      <Footer locale={locale} />
    </>
  );
}
