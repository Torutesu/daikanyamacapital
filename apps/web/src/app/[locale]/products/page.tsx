import Link from "next/link";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    title: "つくっているもの",
    lead: "アプリは全部無料で使えます。メンバーになると上限が外れ、Pro 機能が開きます。束に入るアプリは四半期に1本ずつ増えますが、購読の価格は据え置きます。",
    free: "無料", member: "メンバー", try: "使ってみる",
    bandTitle: "次のアプリは制作ログで先に見られます",
    bandBody: "作っている途中を毎週金曜に出しています。All Access のメンバーは公開前に触れます。",
    bandCta: "制作ログを読む",
  },
  en: {
    title: "What we build",
    lead: "Every app is free to use. A membership removes the limits and opens the Pro features. We add one app a quarter and hold the price.",
    free: "Free", member: "Member", try: "Try it",
    bandTitle: "The next app shows up in the Build Log first",
    bandBody: "We publish what we're building every Friday. All Access members get it before release.",
    bandCta: "Read the Build Log",
  },
} as const;

const PRODUCTS = [
  { name: "[プロダクト 1]", desc: "日々の仕事をひとつ減らす小さな道具。使い始めるのに設定が要らないことを最優先に作っています。", free: "月20回まで", pro: "上限なし・書き出し" },
  { name: "[プロダクト 2]", desc: "作り手のための道具。手元の作業に食い込む形で動きます。", free: "1プロジェクト", pro: "無制限・API" },
  { name: "[プロダクト 3]", desc: "[何をする道具か、1〜2文で]", free: "[無料枠]", pro: "[Pro で開くもの]" },
];

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];

  return (
    <>
      <Masthead locale={locale} active="products" />
      <section className="wrap" style={{ padding: "3.5rem 3.5rem 0" }}>
        <div style={{ maxWidth: "52ch", marginBottom: "2.8rem" }}>
          <h1 style={{ margin: "0 0 1rem", fontSize: "2.6rem", lineHeight: 1.35 }}>{c.title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: "1.05rem", lineHeight: 1.9 }}>{c.lead}</p>
        </div>

        <div className="grid3" style={{ gap: "1.6rem" }}>
          {PRODUCTS.map((p) => (
            <div key={p.name} style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "2rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ width: 40, height: 40, border: "1px solid var(--ink)", borderRadius: 3 }} />
              <div className="serif" style={{ fontSize: "1.4rem", fontWeight: 700 }}>{p.name}</div>
              <p className="muted" style={{ margin: 0, fontSize: ".9rem", lineHeight: 1.85 }}>{p.desc}</p>
              <hr className="rule" />
              <div style={{ display: "flex", flexDirection: "column", gap: ".6rem", fontSize: ".84rem" }}>
                <div style={{ display: "flex", gap: ".75rem" }}>
                  <span className="dim" style={{ width: "5.5em", flexShrink: 0 }}>{c.free}</span>
                  <span className="muted">{p.free}</span>
                </div>
                <div style={{ display: "flex", gap: ".75rem" }}>
                  <span style={{ width: "5.5em", flexShrink: 0, color: "var(--ai)", fontWeight: 700 }}>{c.member}</span>
                  <span>{p.pro}</span>
                </div>
              </div>
              <span className="btn btn-ghost" style={{ marginTop: ".25rem" }}>{c.try}</span>
            </div>
          ))}
        </div>

        <div style={{ border: "1px dashed var(--rule)", padding: "1.9rem", margin: "1.6rem 0 3.5rem", display: "flex", gap: "2rem", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "21rem" }}>
            <div className="serif" style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: ".4rem" }}>{c.bandTitle}</div>
            <p className="muted" style={{ margin: 0, fontSize: ".88rem" }}>{c.bandBody}</p>
          </div>
          <Link href={`/${locale}/columns/buildlog`} className="btn">{c.bandCta}</Link>
        </div>
      </section>
      <Footer locale={locale} />
    </>
  );
}
