import { resolveLocale } from "@dkc/content";
import { remainingQuota } from "@dkc/entitlements";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { currentEntitlement } from "@/lib/entitlements";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const ja = locale === "ja";
  const session = await getSession();
  const ent = await currentEntitlement(session);

  return (
    <>
      <Masthead locale={locale} />
      <section className="wrap-narrow" style={{ padding: "3rem 4rem 0", display: "flex", flexDirection: "column", gap: "1.9rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.9rem" }}>{ja ? "マイページ" : "Account"}</h1>

        {!session ? (
          <p className="muted">
            {ja
              ? "ログインしてください。開発中は cookie `dkc_dev_plan` に free / member / all_access / team を入れると各プランの見え方を確認できます。"
              : "Sign in. In development, set the cookie `dkc_dev_plan` to free / member / all_access / team to preview each plan."}
          </p>
        ) : (
          <>
            <div style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.75rem", display: "flex", flexDirection: "column", gap: "1.2rem" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: ".75rem", flexWrap: "wrap" }}>
                <span className="serif" style={{ fontSize: "1.35rem", fontWeight: 700 }}>{ent.plan}</span>
                <span className="muted" style={{ fontSize: ".84rem" }}>({ent.status})</span>
                {ent.expiresAt && <span className="dim" style={{ fontSize: ".8rem" }}>{ent.expiresAt.slice(0, 10)}</span>}
              </div>
              {/* 使用量メーターは解約を止めるための仕掛け（01-membership.md 4） */}
              {Object.entries(ent.quotas).map(([key, q]) => (
                <div key={key}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".84rem", marginBottom: ".4rem" }}>
                    <span>{key}</span>
                    <span className="muted">{q.used} / {q.limit}（{ja ? "残り" : "left"} {remainingQuota(ent, key)}）</span>
                  </div>
                  <div style={{ height: 6, background: "var(--rule)" }}>
                    <div style={{ height: "100%", width: `${Math.min(100, (q.used / q.limit) * 100)}%`, background: "var(--ai)" }} />
                  </div>
                </div>
              ))}
            </div>

            <div>
              <div className="eyebrow" style={{ marginBottom: ".8rem" }}>{ja ? "使える機能" : "Your features"}</div>
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                {ent.features.map((f) => (
                  <span key={f} style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: ".35rem .8rem", fontSize: ".78rem" }}>{f}</span>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: ".9rem", flexWrap: "wrap", alignItems: "center" }}>
              <span className="btn btn-ghost">{ja ? "一時停止する（最大3ヶ月）" : "Pause for up to 3 months"}</span>
              <span className="dim" style={{ fontSize: ".78rem" }}>
                {ja ? "解約より先に、停止を出す。" : "We offer pause before cancel."}
              </span>
            </div>
          </>
        )}
      </section>
      <Footer locale={locale} />
    </>
  );
}
