import Link from "next/link";
import { listArticles, resolveLocale, type Article, type Locale } from "@dkc/content";
import {
  FeatureCard, GridCard, ListRow, SectionHead, StackCard,
} from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { HOME_SECTIONS, type HomeSection } from "@/lib/home-sections";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    essays: "最近のエッセイ",
    products: "つくっているもの",
    productsSub: "私たちの道具を試してください。",
    comingTitle: "近く増えます",
    comingBody: "次のアプリは制作ログで先に出しています。公開前に触りたい方はベータに登録してください。",
    comingCta: "ベータに登録する",
    columnists: "連載から",
    podcast: "ポッドキャスト",
    podcastSub: "作っている人と、作り方の話をします。毎週。",
    studioTitle: "AI の導入計画を立てるのをやめて、動かすところから始める。",
    studioBody: "私たちが自分たちのために作った仕組みを、そのまま持ち込みます。研修と、最初の1本の実装まで。",
    studioCta: "詳しく見る",
    launcher: "できることを一通り",
    launcherCta: "無料アカウントを作る",
  },
  en: {
    essays: "Recent essays",
    products: "What we build",
    productsSub: "Try the tools we make.",
    comingTitle: "More coming soon",
    comingBody: "The next app shows up in the Build Log first. Join the beta to use it before release.",
    comingCta: "Join the beta",
    columnists: "From our columnists",
    podcast: "Podcast",
    podcastSub: "Every week, we talk with people who build.",
    studioTitle: "Stop planning your AI strategy. Start running it.",
    studioBody: "We bring in the machinery we built for ourselves — training, plus the first implementation.",
    studioCta: "Learn more",
    launcher: "Everything you can do here",
    launcherCta: "Create a free account",
  },
} as const;

const PRODUCTS = ["[プロダクト 1]", "[プロダクト 2]", "[プロダクト 3]", "[プロダクト 4]", "[プロダクト 5]", "[プロダクト 6]"];

const EPISODES = [
  { n: 3, title: "[ゲスト名]と、作りながら考えることについて" },
  { n: 2, title: "[ゲスト名]と、やめた自動化の話" },
  { n: 1, title: "[ゲスト名]と、毎週出し続ける仕組み" },
];

const LAUNCHER = [
  "記事を読む",
  "購読者限定のコミュニティに参加する",
  "ポッドキャストを聴く",
  "[プロダクト 1] を使う",
  "[プロダクト 2] を使う",
  "チームを作る",
];

function pick(all: Article[], section: HomeSection): Article[] {
  const s = section.source;
  const matched =
    s.kind === "latest" ? all
    : s.kind === "column" ? all.filter((a) => a.column === s.column)
    : all.filter((a) => a.tags.includes(s.tag));
  return matched.slice(0, section.count);
}

function Section({ section, items, locale }: { section: HomeSection; items: Article[]; locale: Locale }) {
  return (
    <section className="frame">
      <SectionHead title={section.title[locale]} />
      {items.length === 0 ? (
        <p className="dim" style={{ margin: "0 0 2.5rem", fontSize: ".82rem" }}>{section.hint[locale]}</p>
      ) : (
        <div style={{
          display: "grid", gap: "2rem", paddingBottom: "3rem",
          gridTemplateColumns: `repeat(${section.across}, minmax(0, 1fr))`,
        }}>
          {items.map((a) => <GridCard key={a.slug} article={a} locale={locale} />)}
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

  // 冒頭の3カラム: 左に2本、中央にフィーチャー1本、右にエッセイ一覧
  const feature = all[0];
  const stack = all.slice(1, 3);
  const essays = all.filter((a) => a.column === "essay").slice(0, 4);
  const essayList = essays.length > 0 ? essays : all.slice(3, 7);

  const byAuthor = new Map<string, Article[]>();
  for (const a of all) byAuthor.set(a.author, [...(byAuthor.get(a.author) ?? []), a]);
  const [columnist, columnistArticles] =
    [...byAuthor.entries()].sort((x, y) => y[1].length - x[1].length)[0] ?? ["", []];

  return (
    <>
      <Masthead locale={locale} />

      {/* 冒頭の帯: 左に見出しと導線、右に図版と開催情報 */}
      <section className="frame" style={{ padding: "2rem 2rem 0" }}>
        <div style={{ border: "1px solid var(--rule)", display: "grid", gridTemplateColumns: "minmax(0,1.7fr) minmax(0,1fr)" }}>
          <div style={{ padding: "2.2rem 2.4rem" }}>
            <h1 style={{ margin: "0 0 .8rem", fontSize: "1.85rem", lineHeight: 1.5, textWrap: "pretty" }}>
              [今期のアンカー企画の見出し]
            </h1>
            <p className="muted" style={{ margin: "0 0 1.5rem", fontSize: ".84rem", lineHeight: 1.85, maxWidth: "52ch" }}>
              [その企画がどういうものか、1〜2文で。参考媒体ではここに年次カンファレンスが入っている]
            </p>
            <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
              <Link href={`/${locale}/columns/buildlog`} className="btn-outline"
                style={{ display: "inline-flex", alignItems: "center", gap: ".4rem", padding: ".55rem 1rem", fontSize: ".78rem" }}>
                [主たる導線] <span aria-hidden>↗</span>
              </Link>
              <Link href={`/${locale}/columns/watch`} className="btn-outline"
                style={{ display: "inline-flex", alignItems: "center", gap: ".4rem", padding: ".55rem 1rem", fontSize: ".78rem" }}>
                [副たる導線] <span aria-hidden>↗</span>
              </Link>
            </div>
          </div>
          <div style={{ position: "relative", background: "var(--surface)", borderLeft: "1px solid var(--rule)", minHeight: "13rem" }}>
            <div className="meta" style={{ position: "absolute", left: "1.2rem", bottom: "1.1rem", lineHeight: 1.7 }}>
              [日付]<br />[時間]<br />[場所]
            </div>
          </div>
        </div>
      </section>

      {/* 3カラムの冒頭グリッド。罫線で仕切る（箱を積まない） */}
      <section className="frame" style={{ padding: "2rem 2rem 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1.75fr) minmax(0,1fr)", gap: "2rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {stack.map((a) => <StackCard key={a.slug} article={a} locale={locale} />)}
          </div>

          <div style={{ borderLeft: "1px solid var(--rule)", borderRight: "1px solid var(--rule)", padding: "0 2rem" }}>
            {feature && <FeatureCard article={feature} locale={locale} />}
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "baseline", gap: ".5rem", paddingBottom: ".4rem" }}>
              <span style={{ fontSize: ".88rem", fontWeight: 700 }}>{c.essays}</span>
              <span className="sec-arrow">→</span>
            </div>
            {essayList.map((a) => <ListRow key={a.slug} article={a} locale={locale} />)}
          </div>
        </div>
      </section>

      <div className="frame" style={{ padding: "3rem 2rem 0" }} />

      {/* つくっているもの — 6件・3列 */}
      <section className="frame">
        <SectionHead title={c.products} sub={c.productsSub} href={`/${locale}/products`} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "2rem", paddingBottom: "2rem" }}>
          {PRODUCTS.map((name) => (
            <div key={name} style={{ border: "1px solid var(--rule)", background: "var(--surface)", padding: "1.4rem", display: "flex", flexDirection: "column", gap: ".6rem", minHeight: "10rem" }}>
              <div style={{ width: 30, height: 30, border: "1px solid var(--rule)", borderRadius: 3 }} />
              <div className="serif" style={{ fontSize: "1.05rem", fontWeight: 700 }}>{name}</div>
              <p className="muted" style={{ margin: 0, fontSize: ".8rem", flexGrow: 1 }}>[何をする道具か、1文で]</p>
              <Link href={`/${locale}/products`} className="dim" style={{ fontSize: ".76rem" }}>→</Link>
            </div>
          ))}
        </div>
        <div style={{ border: "1px solid var(--rule)", padding: "1.4rem 1.6rem", display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap", marginBottom: "3rem" }}>
          <div style={{ flex: 1, minWidth: "20rem" }}>
            <div className="serif" style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: ".25rem" }}>{c.comingTitle}</div>
            <p className="muted" style={{ margin: 0, fontSize: ".8rem" }}>{c.comingBody}</p>
          </div>
          <Link href={`/${locale}/products`} className="btn-outline" style={{ padding: ".55rem 1rem", fontSize: ".78rem" }}>
            {c.comingCta}
          </Link>
        </div>
      </section>

      {/* テーマ別の節 */}
      {HOME_SECTIONS.slice(2).map((s) => (
        <Section key={s.key} section={s} items={pick(all, s)} locale={locale} />
      ))}

      {/* 連載から */}
      {columnist && (
        <section className="frame">
          <SectionHead title={c.columnists} />
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,2.2fr)", gap: "2.5rem", paddingBottom: "3rem" }}>
            <div>
              <span className="avatar" style={{ width: 52, height: 52 }} />
              <div className="serif" style={{ fontSize: "1.15rem", fontWeight: 700, marginTop: ".7rem" }}>{columnist}</div>
              <p className="muted" style={{ margin: ".4rem 0 0", fontSize: ".8rem" }}>[肩書きと、何を書く人か]</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {columnistArticles.slice(0, 4).map((a) => (
                <Link key={a.slug} href={`/${locale}/articles/${a.slug}`}
                  style={{ display: "flex", gap: "1.2rem", padding: ".8rem 0", borderTop: "1px solid var(--rule-soft)" }}>
                  <span className="dim" style={{ fontSize: ".72rem", width: "5.6rem", flexShrink: 0 }}>{a.publishedAt}</span>
                  <span className="serif" style={{ fontSize: ".95rem", fontWeight: 500 }}>{a.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ポッドキャスト */}
      <section className="frame">
        <SectionHead title={c.podcast} sub={c.podcastSub} href={`/${locale}/podcast`} />
        <div style={{ display: "flex", gap: "1.2rem", paddingBottom: "1.2rem" }} className="dim">
          {["YouTube", "Spotify", "Apple Podcasts"].map((p) => (
            <span key={p} style={{ fontSize: ".76rem" }}>{p}</span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: "2rem", paddingBottom: "3rem" }}>
          {EPISODES.map((e) => (
            <article key={e.n} style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
              <div className="thumb" style={{ aspectRatio: "16 / 10", display: "flex", alignItems: "flex-end", padding: "8%" }}>
                <span className="serif" style={{ fontSize: "1.6rem", color: "var(--ink-2)" }}>
                  {locale === "ja" ? `第 ${e.n} 回` : `Ep. ${e.n}`}
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: "1rem" }}>{e.title}</h3>
            </article>
          ))}
        </div>
      </section>

      {/* 法人向け */}
      <section className="frame">
        <div style={{ borderTop: "1px solid var(--rule)", padding: "3rem 0", display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)", gap: "3rem", alignItems: "center" }}>
          <div>
            <h2 style={{ margin: "0 0 .8rem", fontSize: "1.8rem", lineHeight: 1.45 }}>{c.studioTitle}</h2>
            <p className="muted" style={{ margin: "0 0 1.3rem", fontSize: ".88rem", maxWidth: "44ch" }}>{c.studioBody}</p>
            <Link href={`/${locale}/studio`} className="btn">{c.studioCta}</Link>
          </div>
          <div style={{ border: "1px solid var(--rule)", background: "var(--surface)", aspectRatio: "4 / 3" }} />
        </div>
      </section>

      {/* 右下に常駐する導線。ここからしか入れない機能を並べる */}
      <aside style={{
        position: "fixed", right: "1.25rem", bottom: "1.25rem", width: "20rem", maxWidth: "calc(100vw - 2.5rem)",
        border: "1px solid var(--rule)", background: "var(--surface)", padding: "1rem 1.1rem", zIndex: 40,
      }}>
        <div className="meta" style={{ marginBottom: ".7rem" }}>{c.launcher}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {LAUNCHER.map((item) => (
            <span key={item} className="muted" style={{ fontSize: ".78rem", padding: ".35rem 0", borderTop: "1px solid var(--rule-soft)" }}>
              {item}
            </span>
          ))}
        </div>
        <Link href={`/${locale}/pricing`} className="btn-outline"
          style={{ display: "flex", marginTop: ".8rem", padding: ".55rem", fontSize: ".78rem" }}>
          {c.launcherCta} <span aria-hidden>→</span>
        </Link>
      </aside>

      <Footer locale={locale} />
    </>
  );
}
