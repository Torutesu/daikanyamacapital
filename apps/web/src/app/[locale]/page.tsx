import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  ChartLineUp,
  FlowArrow,
  NotePencil,
  Pulse,
  Sparkle,
  Star,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react/ssr";
import { listArticles, resolveLocale, type Article, type Locale } from "@dkc/content";
import { FeatureCard, GridCard, ListRow, SectionHead, StackCard } from "@/components/cards";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { HOME_SECTIONS, type HomeSection } from "@/lib/home-sections";
import { PRODUCTS } from "@/lib/product-catalog";
import { track } from "@/lib/analytics";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, title: "Daikanyama Capital", description: locale === "ja" ? "AIの実装、運用、価格を実際の仕事で測る。制作ログ、定点観測、プロダクト、導入支援を公開します。" : "Evidence-led reporting, products, and consulting for teams implementing and operating AI." });
}

const COPY = {
  ja: {
    heroKicker: "DAIKANYAMA THESIS · 2026",
    heroTitle: ["自動化の次に", "来るものは何か。"],
    heroBody: "AIを動かすだけでなく、判断し、測り、改善する人のための実践を毎週届けます。",
    heroPrimary: "制作ログを読む",
    heroSecondary: "定点観測を見る",
    heroMeta: ["2026年9月12日", "代官山・東京", "オンライン同時配信"],
    featured: "今週の主役",
    featuredLogs: "注目の制作ログ",
    essays: "最近のエッセイ",
    toolGuide: "プロダクト / ツールを探す",
    seeAll: "すべて見る",
    products: "仕事を前に進める、実験済みの道具",
    productsSub: "私たちが毎週の仕事で使い、検証したものだけを紹介します。",
    cultureEyebrow: "Culture × Tech = Tokyo",
    cultureBody: "代官山から、思考の熱量を届けるメディア＆メンバーシップ。",
    cultureNote: "無料メンバー登録で、すべての記事と定点観測を受け取れます。",
    cultureCta: "無料で始める",
    comingTitle: "次につくるものも、制作途中から公開します。",
    comingBody: "Builderメンバーは、正式公開前のプロダクトを試してフィードバックできます。",
    comingCta: "制作ログを読む",
    participation: "読む、参加する、つくる",
    participationSub: "コンテンツを入口に、検証と実装が循環する仕組みを公開しています。",
    participationItems: [
      ["editorial", "編集システム", "問いを定点観測、実践記事、プロダクトへ育てる方法。"],
      ["community", "コミュニティ", "成果物・失敗・数字を持ち寄る週次ラボ。"],
      ["careers", "採用・協業", "リサーチ、編集、実装を一緒につくる。"],
    ],
    columnists: "連載から",
    columnistRole: "AIとソフトウェアの実装を、現場から記録する編集チーム。",
    studioTitle: "AI の導入計画を立てるのをやめて、動かすところから始める。",
    studioBody: "私たちが自分たちのために作った仕組みを、そのまま持ち込みます。研修と、最初の1本の実装まで。",
    studioCta: "支援メニューを見る",
  },
  en: {
    heroKicker: "DAIKANYAMA THESIS · 2026",
    heroTitle: ["What comes after", "automation?"],
    heroBody: "A weekly field guide for people who run AI, make decisions, measure outcomes, and improve the system.",
    heroPrimary: "Read the Build Log",
    heroSecondary: "Explore The Watch",
    heroMeta: ["September 12, 2026", "Daikanyama, Tokyo", "Streaming worldwide"],
    featured: "This week’s lead",
    featuredLogs: "Featured build logs",
    essays: "Recent essays",
    toolGuide: "Find products / tools",
    seeAll: "See all",
    products: "Tools tested in the work itself",
    productsSub: "We only feature products we use and evaluate in our own weekly practice.",
    cultureEyebrow: "Culture × Tech = Tokyo",
    cultureBody: "A media brand and membership carrying ideas from Daikanyama to the world.",
    cultureNote: "Free members receive every story and edition of The Watch.",
    cultureCta: "Start free",
    comingTitle: "The next product ships in public, too.",
    comingBody: "Builder members can try new products before release and shape what comes next.",
    comingCta: "Read the Build Log",
    participation: "Read, participate, build",
    participationSub: "See the system that turns public reporting into shared experiments and working products.",
    participationItems: [
      ["editorial", "Editorial system", "How a question becomes a benchmark, a practice, and a product."],
      ["community", "Community", "A weekly lab for work, failures, and evidence."],
      ["careers", "Careers and collaborations", "Build research, editorial work, and products with us."],
    ],
    columnists: "From our columnists",
    columnistRole: "An editorial team documenting AI and software from the work itself.",
    studioTitle: "Stop planning your AI strategy. Start running it.",
    studioBody: "We bring in the systems we built for ourselves — training plus the first implementation.",
    studioCta: "See consulting services",
  },
} as const;

function ProductIcon({ slug }: { slug: string }) {
  if (slug === "chart-press") return <ChartLineUp size={25} weight="duotone" />;
  if (slug === "agent-ledger") return <FlowArrow size={25} weight="duotone" />;
  return <Pulse size={25} weight="duotone" />;
}

function pick(all: Article[], section: HomeSection): Article[] {
  const source = section.source;
  const matched = source.kind === "latest"
    ? all
    : source.kind === "column"
      ? all.filter((article) => article.column === source.column)
      : all.filter((article) => article.tags.includes(source.tag));
  return matched.slice(0, section.count);
}

function EditorialSection({ section, items, locale }: { section: HomeSection; items: Article[]; locale: Locale }) {
  return (
    <section className="home-frame editorial-section">
      <SectionHead title={section.title[locale]} />
      {items.length === 0 ? (
        <p className="section-empty">{section.hint[locale]}</p>
      ) : (
        <div className={`section-grid section-grid--${Math.min(section.across, 4)}`}>
          {items.map((article) => <GridCard key={article.slug} article={article} locale={locale} />)}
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

  const feature = all.find((article) => article.column === "buildlog") ?? all[0];
  const stack = all.filter((article) => article.slug !== feature?.slug).slice(0, 2);
  const essays = all.filter((article) => article.column === "essay");
  const essayList = (essays.length > 0 ? essays : all.filter((article) => article.slug !== feature?.slug)).slice(0, 4);

  const byAuthor = new Map<string, Article[]>();
  for (const article of all) byAuthor.set(article.author, [...(byAuthor.get(article.author) ?? []), article]);
  const [columnist, columnistArticles] = [...byAuthor.entries()].sort((a, b) => b[1].length - a[1].length)[0] ?? ["", []];

  return (
    <>
      <Masthead locale={locale} />

      <main>
        <section className="home-frame anchor-story">
          <Image className="anchor-story__art" src="/editorial/home-hero-culture-pop.png" alt="" fill priority sizes="(max-width: 760px) calc(100vw - 24px), min(calc(100vw - 64px), 1424px)" />
          <Image className="anchor-story__seal" src="/editorial/home-culture-seal.png" alt="" width={512} height={512} loading="eager" sizes="118px" />
          <Image className="anchor-story__note" src="/editorial/home-culture-note.png" alt="" width={640} height={420} loading="eager" sizes="132px" />
          <div className="anchor-story__copy">
            <div className="eyebrow">{c.heroKicker}</div>
            <h1>{c.heroTitle.map((line) => <span key={line}>{line}</span>)}</h1>
            <p>{c.heroBody}</p>
            <div className="anchor-story__actions">
              <Link href={`/${locale}/columns/buildlog`} className="btn">{c.heroPrimary}<ArrowRight size={15} /></Link>
              <Link href={`/${locale}/columns/watch`} className="btn btn-ghost">{c.heroSecondary}<ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="anchor-story__meta">
            {c.heroMeta.map((line) => <span key={line}>{line}</span>)}
          </div>
          <div className="anchor-story__mobile-art">
            <Image src="/editorial/home-hero-culture-pop.png" alt="" fill priority sizes="calc(100vw - 24px)" />
          </div>
        </section>

        <section className="home-frame lead-grid" aria-label={locale === "ja" ? "最新の記事" : "Latest stories"}>
          <div className="lead-grid__stack">
            <div className="mini-section-title lead-grid__stack-head"><span><Star size={16} />{c.featuredLogs}</span></div>
            {stack.map((article, index) => <StackCard key={article.slug} article={article} locale={locale} eager={index === 0} index={index} />)}
          </div>
          <div className="lead-grid__feature">
            {feature && <FeatureCard article={feature} locale={locale} label={c.featured} />}
          </div>
          <div className="lead-grid__list">
            <div className="mini-section-title"><span>{c.essays}</span><ArrowRight size={15} /></div>
            {essayList.map((article) => <ListRow key={article.slug} article={article} locale={locale} />)}
            <div className="lead-product-guide">
              <div className="mini-section-title">
                <span>{c.toolGuide}</span>
                <Link href={`/${locale}/products`}>{c.seeAll}<ArrowRight size={13} /></Link>
              </div>
              <div>
                {PRODUCTS.map((product) => (
                  <Link key={product.slug} href={`/${locale}/products/${product.slug}`}>
                    <ProductIcon slug={product.slug} />
                    <span>{product.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="culture-band">
          <Image src="/editorial/home-membership-culture-pop.png" alt="" fill sizes="100vw" />
          <div className="culture-band__inner">
            <div>
              <div className="culture-band__eyebrow"><Sparkle size={16} weight="fill" />{c.cultureEyebrow}</div>
              <p>{c.cultureBody}</p>
            </div>
            <div className="culture-band__action">
              <span>{c.cultureNote}</span>
              <Link href={`/${locale}/signin?next=/${locale}/welcome`} className="btn">{c.cultureCta}<ArrowRight size={16} /></Link>
            </div>
          </div>
        </section>

        <section className="home-frame products-section">
          <SectionHead title={c.products} sub={c.productsSub} href={`/${locale}/products`} />
          <div className="product-strip">
            {PRODUCTS.map((product) => (
              <Link key={product.slug} href={`/${locale}/products/${product.slug}`} className="product-card">
                <ProductIcon slug={product.slug} />
                <div className="serif product-card__name">{product.name}</div>
                <p>{product.summary[locale]}</p>
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
          <div className="coming-band">
            <div>
              <div className="serif coming-band__title">{c.comingTitle}</div>
              <p>{c.comingBody}</p>
            </div>
            <Link href={`/${locale}/columns/buildlog`} className="btn btn-ghost">{c.comingCta}<ArrowRight size={15} /></Link>
          </div>
        </section>

        <section className="home-frame participation-section">
          <SectionHead title={c.participation} sub={c.participationSub} />
          <div className="participation-grid">
            {c.participationItems.map(([href, title, body], index) => {
              const Icon = index === 0 ? NotePencil : index === 1 ? UsersThree : Briefcase;
              return (
                <Link key={href} href={`/${locale}/${href}`}>
                  <Icon size={25} weight="duotone" />
                  <div><h2>{title}</h2><p>{body}</p></div>
                  <ArrowRight size={15} />
                </Link>
              );
            })}
          </div>
        </section>

        {HOME_SECTIONS.filter((section) => ["watch", "practice", "building"].includes(section.key)).map((section) => (
          <EditorialSection key={section.key} section={section} items={pick(all, section)} locale={locale} />
        ))}

        {columnist && (
          <section className="home-frame columnist-section">
            <SectionHead title={c.columnists} />
            <div className="columnist-layout">
              <div className="columnist-profile">
                <UserCircle size={46} weight="duotone" />
                <div className="serif">{columnist}</div>
                <p>{c.columnistRole}</p>
              </div>
              <div className="columnist-links">
                {columnistArticles.slice(0, 4).map((article) => (
                  <Link key={article.slug} href={`/${locale}/articles/${article.slug}`}>
                    <time>{article.publishedAt}</time>
                    <span className="serif">{article.title}</span>
                    <ArrowRight size={14} />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="studio-band">
          <div className="home-frame studio-band__inner">
            <div>
              <h2>{c.studioTitle}</h2>
              <p>{c.studioBody}</p>
              <Link href={`/${locale}/consulting`} className="btn">{c.studioCta}<ArrowRight size={15} /></Link>
            </div>
            <div className="studio-band__image">
              <Image src="/editorial/chart-pipeline.png" alt="" fill sizes="(max-width: 680px) 100vw, 340px" />
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}
