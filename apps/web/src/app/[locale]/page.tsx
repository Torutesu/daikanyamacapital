import Link from "next/link";
import { listArticles, resolveLocale, type Article, type Locale } from "@dkc/content";
import { ArticleCard } from "@/components/article-card";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { HOME_SECTIONS, type HomeSection } from "@/lib/home-sections";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    products: "つくっているもの",
    comingTitle: "近く増えます",
    comingBody: "次のアプリは制作ログで先に出しています。公開前に触りたい方はベータに登録してください。",
    comingCta: "ベータに登録する",
    tryIt: "使ってみる",
    columnists: "連載から",
    columnistMore: (n: string) => `${n} の記事をもっと読む`,
    podcast: "ポッドキャスト",
    podcastLead: "毎週、作っている人と、作り方の話をします。",
    studioTitle: "AI の導入計画を立てるのをやめて、動かすところから始める。",
    studioBody: "私たちが自分たちのために作った仕組みを、そのまま持ち込みます。研修と、最初の1本の実装まで。",
    studioCta: "詳しく見る",
    episodes: "最新のエピソード",
  },
  en: {
    products: "What we build",
    comingTitle: "More coming soon",
    comingBody: "The next app shows up in the Build Log first. Join the beta to use it before release.",
    comingCta: "Join the beta",
    tryIt: "Try it",
    columnists: "From our columnists",
    columnistMore: (n: string) => `Read more from ${n}`,
    podcast: "Podcast",
    podcastLead: "Every week, we talk with people who build, about how they build.",
    studioTitle: "Stop planning your AI strategy. Start running it.",
    studioBody: "We bring in the machinery we built for ourselves — training, plus the first implementation.",
    studioCta: "Learn more",
    episodes: "Latest episodes",
  },
} as const;

const PRODUCTS = [
  "[プロダクト 1]", "[プロダクト 2]", "[プロダクト 3]",
  "[プロダクト 4]", "[プロダクト 5]", "[プロダクト 6]",
];

const EPISODES = [
  { n: "第 3 回", title: "[ゲスト名]と、作りながら考えることについて" },
  { n: "第 2 回", title: "[ゲスト名]と、やめた自動化の話" },
  { n: "第 1 回", title: "[ゲスト名]と、毎週出し続ける仕組み" },
];

function pick(all: Article[], section: HomeSection): Article[] {
  const s = section.source;
  const matched =
    s.kind === "latest" ? all
    : s.kind === "column" ? all.filter((a) => a.column === s.column)
    : all.filter((a) => a.tags.includes(s.tag));
  return matched.slice(0, section.count);
}

function Section({
  section, items, locale,
}: { section: HomeSection; items: Article[]; locale: Locale }) {
  return (
    <section className="wrap" style={{ padding: "0 3.5rem 3.4rem" }}>
      <div className="sec-head">
        <span className="sec-title">{section.title[locale]}</span>
      </div>
      {items.length === 0 ? (
        <p className="dim" style={{ margin: 0, fontSize: ".84rem" }}>{section.hint[locale]}</p>
      ) : (
        <div style={{ display: "grid", gap: "1.75rem", gridTemplateColumns: `repeat(${section.across}, minmax(0, 1fr))` }}>
          {items.map((a) => (
            <ArticleCard key={a.slug} article={a} locale={locale} size={section.across === 5 ? "s" : "m"} />
          ))}
        </div>
      )}
    </section>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const all = await listArticles(locale);

  await track({ name: "lp_view", locale });

  // 連載から: いちばん本数の多い書き手を出す
  const byAuthor = new Map<string, Article[]>();
  for (const a of all) byAuthor.set(a.author, [...(byAuthor.get(a.author) ?? []), a]);
  const [columnist, columnistArticles] =
    [...byAuthor.entries()].sort((x, y) => y[1].length - x[1].length)[0] ?? ["", []];

  return (
    <>
      <Masthead locale={locale} />

      {/* 1. アンカー企画 — 2件・2列 */}
      <section className="wrap" style={{ padding: "3.2rem 3.5rem 3rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.35fr) minmax(0,1fr)", gap: "3.5rem", alignItems: "center" }}>
          <div>
            <h1 style={{ margin: "0 0 1rem", fontSize: "3rem", lineHeight: 1.3, textWrap: "pretty" }}>
              [今期のアンカー企画の見出し]
            </h1>
            <p className="muted" style={{ margin: "0 0 1.6rem", fontSize: "1.05rem", lineHeight: 1.85, maxWidth: "46ch" }}>
              [その企画がどういうものか、1〜2文で。参考媒体では年次カンファレンスがここに入っている]
            </p>
            <div style={{ display: "flex", gap: ".8rem", flexWrap: "wrap" }}>
              <Link href={`/${locale}/columns/buildlog`} className="btn">[主たる導線]</Link>
              <Link href={`/${locale}/columns/watch`} className="btn btn-ghost">[副たる導線]</Link>
            </div>
            <p className="dim" style={{ margin: "1.1rem 0 0", fontSize: ".8rem", letterSpacing: ".04em" }}>
              [日付] | [時間] | [場所]
            </p>
          </div>
          <div style={{ border: "1px solid var(--rule)", background: "var(--paper-2)", aspectRatio: "4 / 3" }} />
        </div>
      </section>

      {/* 2-3. 最新 / 最新のエッセイ */}
      {HOME_SECTIONS.slice(0, 2).map((s) => (
        <Section key={s.key} section={s} items={pick(all, s)} locale={locale} />
      ))}

      {/* 4. プロダクト — 6件・3列 */}
      <section className="wrap" style={{ padding: "0 3.5rem 2rem" }}>
        <div className="sec-head">
          <Link href={`/${locale}/products`} className="sec-title">{c.products}</Link>
        </div>
        <div className="grid3">
          {PRODUCTS.map((name) => (
            <div key={name} style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.5rem", display: "flex", flexDirection: "column", gap: ".7rem", minHeight: "11rem" }}>
              <div style={{ width: 32, height: 32, border: "1px solid var(--ink)", borderRadius: 3 }} />
              <div className="serif" style={{ fontSize: "1.1rem", fontWeight: 700 }}>{name}</div>
              <p className="muted" style={{ margin: 0, fontSize: ".82rem", flexGrow: 1 }}>[何をする道具か、1文で]</p>
              <Link href={`/${locale}/products`} style={{ fontSize: ".78rem", fontWeight: 700, borderBottom: "1px solid var(--ink)", alignSelf: "flex-start" }}>
                {c.tryIt}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 近日公開 / ベータ募集 */}
      <section className="wrap" style={{ padding: "0 3.5rem 3.4rem" }}>
        <div style={{ border: "1px dashed var(--rule)", padding: "1.8rem", display: "flex", gap: "2rem", alignItems: "center", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "21rem" }}>
            <div className="serif" style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: ".35rem" }}>{c.comingTitle}</div>
            <p className="muted" style={{ margin: 0, fontSize: ".86rem" }}>{c.comingBody}</p>
          </div>
          <Link href={`/${locale}/products`} className="btn btn-ghost">{c.comingCta}</Link>
        </div>
      </section>

      {/* 6-10. テーマ別の節 */}
      {HOME_SECTIONS.slice(2).map((s) => (
        <Section key={s.key} section={s} items={pick(all, s)} locale={locale} />
      ))}

      {/* 11. 連載から */}
      {columnist && (
        <section className="wrap" style={{ padding: "0 3.5rem 3.4rem" }}>
          <div className="sec-head"><span className="sec-title">{c.columnists}</span></div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)", gap: "3rem", alignItems: "start" }}>
            <div style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.5rem" }}>
              <span className="avatar" style={{ width: 56, height: 56 }} />
              <div className="serif" style={{ fontSize: "1.2rem", fontWeight: 700, marginTop: ".8rem" }}>{columnist}</div>
              <p className="muted" style={{ margin: ".5rem 0 0", fontSize: ".84rem" }}>[肩書きと、何を書く人か]</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {columnistArticles.slice(0, 4).map((a) => (
                <Link key={a.slug} href={`/${locale}/articles/${a.slug}`}
                  style={{ display: "flex", gap: "1.2rem", padding: ".85rem 0", borderTop: "1px solid var(--rule-soft)" }}>
                  <span className="dim" style={{ fontSize: ".76rem", width: "5.5rem", flexShrink: 0 }}>{a.publishedAt}</span>
                  <span className="serif" style={{ fontSize: ".98rem", fontWeight: 500 }}>{a.title}</span>
                </Link>
              ))}
              <Link href={`/${locale}/columns/buildlog`} style={{ fontSize: ".82rem", fontWeight: 700, marginTop: "1rem", borderBottom: "1px solid var(--ink)", alignSelf: "flex-start" }}>
                {c.columnistMore(columnist)}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 12. ポッドキャスト — 3件 */}
      <section className="wrap" style={{ padding: "0 3.5rem 3.4rem" }}>
        <div className="sec-head">
          <Link href={`/${locale}/podcast`} className="sec-title">{c.podcast}</Link>
          <span className="sec-note">{c.podcastLead}</span>
        </div>
        <div style={{ display: "flex", gap: "1.2rem", marginBottom: "1.4rem" }} className="dim">
          {["YouTube", "Spotify", "Apple Podcasts"].map((p) => (
            <span key={p} style={{ fontSize: ".78rem", borderBottom: "1px solid var(--rule)" }}>{p}</span>
          ))}
        </div>
        <div className="grid3">
          {EPISODES.map((e) => (
            <article key={e.n} style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
              <div className="cover" style={{ background: "var(--paper-2)" }}>
                <div className="serif" style={{ fontSize: "1.6rem" }}>{e.n}</div>
              </div>
              <h3 style={{ margin: 0, fontSize: "1rem" }}>{e.title}</h3>
            </article>
          ))}
        </div>
      </section>

      {/* 13. 法人向け */}
      <section style={{ borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)", background: "var(--paper-2)" }}>
        <div className="wrap" style={{ padding: "3rem 3.5rem", display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: "3rem", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: "0 0 .8rem", fontSize: "1.9rem", lineHeight: 1.4 }}>{c.studioTitle}</h2>
            <p className="muted" style={{ margin: "0 0 1.3rem", fontSize: ".95rem", maxWidth: "44ch" }}>{c.studioBody}</p>
            <Link href={`/${locale}/studio`} className="btn">{c.studioCta}</Link>
          </div>
          <div style={{ border: "1px solid var(--rule)", background: "var(--card)", aspectRatio: "4 / 3" }} />
        </div>
      </section>

      <Footer locale={locale} />
    </>
  );
}
