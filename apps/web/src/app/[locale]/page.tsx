import Link from "next/link";
import { COLUMNS, ORDERED_COLUMNS, listArticles, listByColumn, resolveLocale } from "@dkc/content";
import { PLAN_DEFINITIONS } from "@dkc/entitlements";
import { ArticleCard } from "@/components/article-card";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    floors: "毎週かならず届く2本",
    floorNote: "その上に、実践（月2）と批評（月1）。乗せ物が書けない週があっても、床は落ちない。",
    products: "つくっているもの",
    productsNote: "アプリは無料。メンバーは全部の Pro 機能が使える",
    writers: "書き手",
    more: "もっと読む",
    bandTitle: "記事とアプリとコミュニティを、ひとつの購読に。",
    bandBody: "制作ログは誰でも全文読めます。有料になるのは、定点観測の全順位と時系列、アプリの Pro 機能、コミュニティ。",
    perMonth: "/ 月",
    annual: (n: number) => `年払いなら ¥${n.toLocaleString("ja-JP")}（実質2ヶ月ぶん無料）`,
    subscribe: "購読する",
    cancel: "月払いはいつでも停止できます",
    empty: "記事を content/ 配下に置くとここに並びます。",
  },
  en: {
    floors: "Two things, every week",
    floorNote: "Practice (twice a month) and Essays (monthly) sit on top. The floor never drops.",
    products: "What we build",
    productsNote: "The apps are free. Members get every Pro feature.",
    writers: "Writers",
    more: "Read more",
    bandTitle: "Articles, apps and community — one subscription.",
    bandBody: "The Build Log is always free. What's paid: full rankings and history, Pro features, and the community.",
    perMonth: "/ mo",
    annual: () => "Billed annually at $190",
    subscribe: "Subscribe",
    cancel: "Cancel any time on monthly",
    empty: "Drop MDX files under content/ to populate this page.",
  },
} as const;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const copy = COPY[locale];
  const all = await listArticles(locale);
  const lead = all[0];

  // JSX の中で await しない。連載ごとの記事は先に揃えてから描く
  const sections = await Promise.all(
    ORDERED_COLUMNS.map(async (column) => ({
      column,
      items: (await listByColumn(locale, column.key)).slice(0, 4),
    })),
  );

  await track({ name: "lp_view", locale });

  return (
    <>
      <Masthead locale={locale} />

      {/* 1画面目は編集面。SaaS の LP ではなく、出版物の1面として組む */}
      {lead && (
        <section className="wrap" style={{ padding: "3.5rem 3.5rem 3rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.55fr) minmax(0,1fr)", gap: "3.5rem", alignItems: "start" }}>
            <div>
              <span className="kicker">{COLUMNS[lead.column].title[locale]}</span>
              <h1 style={{ margin: ".8rem 0 1rem", fontSize: "2.9rem", lineHeight: 1.32, textWrap: "pretty" }}>
                <Link href={`/${locale}/articles/${lead.slug}`}>{lead.title}</Link>
              </h1>
              <p className="muted" style={{ margin: "0 0 1.3rem", fontSize: "1.05rem", lineHeight: 1.85, maxWidth: "44ch" }}>
                {lead.summary}
              </p>
              <div className="byline" style={{ fontSize: ".85rem" }}>
                <span className="avatar" style={{ width: 30, height: 30 }} />
                <span style={{ fontWeight: 700, color: "var(--ink)" }}>{lead.author}</span>
                <span className="dim">{lead.publishedAt} · {lead.readingMinutes} min</span>
              </div>
            </div>

            <aside style={{ borderLeft: "1px solid var(--rule)", paddingLeft: "2.2rem" }}>
              <div className="eyebrow" style={{ marginBottom: "1rem" }}>{copy.floors}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.3rem" }}>
                {ORDERED_COLUMNS.slice(0, 2).map((c) => (
                  <div key={c.key}>
                    <div className="serif" style={{ fontSize: "1.05rem", fontWeight: 700 }}>
                      <Link href={`/${locale}/columns/${c.key}`}>{c.title[locale]}</Link>
                      <span className="dim" style={{ fontFamily: "var(--sans)", fontSize: ".7rem", fontWeight: 400, letterSpacing: ".1em", marginLeft: ".6rem" }}>
                        {c.cadence[locale]}
                      </span>
                    </div>
                    <p className="muted" style={{ margin: ".3rem 0 0", fontSize: ".82rem" }}>{c.tagline[locale]}</p>
                  </div>
                ))}
                <hr className="rule" />
                <p className="dim" style={{ margin: 0, fontSize: ".78rem", lineHeight: 1.8 }}>{copy.floorNote}</p>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* 連載ごとのセクション。構造は columns.ts が決めている */}
      {sections.map(({ column, items }) =>
        items.length === 0 ? null : (
          <section key={column.key} className="wrap" style={{ padding: "0 3.5rem 3.8rem" }}>
            <div className="sec-head">
              <Link href={`/${locale}/columns/${column.key}`} className="sec-title">{column.title[locale]}</Link>
              <span className="sec-note">{column.cadence[locale]}</span>
            </div>
            <div className="grid4">
              {items.map((a) => <ArticleCard key={a.slug} article={a} locale={locale} />)}
            </div>
          </section>
        ),
      )}

      {all.length === 0 && <p className="wrap muted" style={{ padding: "0 3.5rem 3rem" }}>{copy.empty}</p>}

      <section className="wrap" style={{ padding: "0 3.5rem 3.8rem" }}>
        <div className="sec-head">
          <Link href={`/${locale}/products`} className="sec-title">{copy.products}</Link>
          <span className="sec-note">{copy.productsNote}</span>
        </div>
        <div className="grid3">
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.6rem", display: "flex", flexDirection: "column", gap: ".7rem", minHeight: "13rem" }}>
              <div style={{ width: 34, height: 34, border: "1px solid var(--ink)", borderRadius: 3 }} />
              <div className="serif" style={{ fontSize: "1.2rem", fontWeight: 700 }}>[プロダクト {i}]</div>
              <p className="muted" style={{ margin: 0, fontSize: ".84rem", flexGrow: 1 }}>[何をする道具か、1〜2文で]</p>
              <Link href={`/${locale}/products`} style={{ fontSize: ".8rem", fontWeight: 700, borderBottom: "1px solid var(--ink)", alignSelf: "flex-start" }}>
                {locale === "ja" ? "使ってみる" : "Try it"}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap" style={{ padding: "0 3.5rem 4rem" }}>
        <div style={{ border: "2px solid var(--ink)", padding: "2.6rem", display: "grid", gridTemplateColumns: "minmax(0,1.2fr) minmax(0,1fr)", gap: "3rem", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: "0 0 .7rem", fontSize: "1.9rem", lineHeight: 1.4 }}>{copy.bandTitle}</h2>
            <p className="muted" style={{ margin: 0, fontSize: ".95rem", maxWidth: "46ch" }}>{copy.bandBody}</p>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: ".5rem", marginBottom: ".3rem" }}>
              <span className="serif" style={{ fontSize: "2.4rem", fontWeight: 800 }}>
                {locale === "ja" ? `¥${PLAN_DEFINITIONS.member.price.jpy?.toLocaleString("ja-JP")}` : `$${PLAN_DEFINITIONS.member.price.usd}`}
              </span>
              <span className="muted" style={{ fontSize: ".85rem" }}>{copy.perMonth}</span>
            </div>
            <p className="dim" style={{ margin: "0 0 1.2rem", fontSize: ".8rem" }}>{copy.annual(24800)}</p>
            <Link href={`/${locale}/pricing`} className="btn" style={{ width: "100%" }}>{copy.subscribe}</Link>
            <p className="dim" style={{ margin: ".7rem 0 0", fontSize: ".72rem", textAlign: "center" }}>{copy.cancel}</p>
          </div>
        </div>
      </section>

      <Footer locale={locale} />
    </>
  );
}
