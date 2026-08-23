import { resolveLocale } from "@dkc/content";
import { remainingQuota } from "@dkc/entitlements";
import { currentEntitlement } from "@/lib/entitlements";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const session = await getSession();
  const ent = await currentEntitlement(session);

  if (!session) {
    return (
      <main className="wrap">
        <h1>{locale === "ja" ? "マイページ" : "Account"}</h1>
        <p className="muted">
          {locale === "ja"
            ? "ログインしてください。開発中は cookie `dkc_dev_plan` に free / member / all_access / team を入れると各プランの見え方を確認できます。"
            : "Sign in. In development, set the cookie `dkc_dev_plan` to free / member / all_access / team to preview each plan."}
        </p>
      </main>
    );
  }

  return (
    <main className="wrap">
      <h1>{locale === "ja" ? "マイページ" : "Account"}</h1>
      <div className="card">
        <p><strong>{ent.plan}</strong> <span className="muted">({ent.status})</span></p>
        {/* 使用量メーターは解約を止める仕掛け（01-membership.md 4） */}
        {Object.entries(ent.quotas).map(([key, q]) => (
          <p key={key} className="muted" style={{ margin: ".25rem 0" }}>
            {key}: {q.used} / {q.limit} — {locale === "ja" ? "残り" : "remaining"}{" "}
            {remainingQuota(ent, key)}
          </p>
        ))}
      </div>
      <h2>{locale === "ja" ? "使える機能" : "Your features"}</h2>
      <ul className="muted">{ent.features.map((f) => <li key={f}>{f}</li>)}</ul>
    </main>
  );
}
