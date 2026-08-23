import Link from "next/link";
import { listArticles, resolveLocale } from "@dkc/content";
import { PLAN_DEFINITIONS } from "@dkc/entitlements";
import { track } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    lead: "作りながら書く。毎週、制作ログとAIプロダクトの定点観測を。",
    sub: "私たちが作っているソフトウェアと、その周りのカルチャー。記事・アプリ・コミュニティをひとつのサブスクに。",
    ctaApp: "無料でアプリを使う",
    ctaSub: "週次データを受け取る",
    latest: "最新の記事",
    price: (jpy: number) => `メンバー 月額 ¥${jpy.toLocaleString("ja-JP")}`,
  },
  en: {
    lead: "We build, then we write. A build log and a running watch on AI products, every week.",
    sub: "The software we make, and the culture around it. Articles, apps and community in one subscription.",
    ctaApp: "Use the apps for free",
    ctaSub: "Get the weekly data",
    latest: "Latest",
    price: (_: number) => "Member — $19 / month",
  },
} as const;

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const copy = COPY[locale];
  const articles = (await listArticles(locale)).slice(0, 5);

  // LP 到達はファネルの実入口（04-economics.md KPI 2）
  await track({ name: "lp_view", locale });

  return (
    <main className="wrap">
      <h1 style={{ fontSize: "2rem", lineHeight: 1.4 }}>{copy.lead}</h1>
      <p className="muted">{copy.sub}</p>

      {/* 選択肢は2つだけ。増やすと計測も転換も壊れる（03-distribution.md 6） */}
      <p style={{ display: "flex", gap: ".75rem", flexWrap: "wrap", margin: "2rem 0" }}>
        <a className="btn" href="#apps">{copy.ctaApp}</a>
        <Link className="btn" href={`/${locale}/pricing`}
          style={{ background: "transparent", color: "var(--accent)", border: "1px solid var(--accent)" }}>
          {copy.ctaSub}
        </Link>
      </p>

      <p className="muted">{copy.price(PLAN_DEFINITIONS.member.price.jpy ?? 0)}</p>

      <h2>{copy.latest}</h2>
      {articles.length === 0 ? (
        <p className="muted">
          {locale === "ja"
            ? `content/${locale}/articles/ に MDX を置くとここに並びます。`
            : `Drop MDX files into content/${locale}/articles/ to populate this list.`}
        </p>
      ) : (
        <ul>
          {articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/${locale}/articles/${a.slug}`}>{a.title}</Link>{" "}
              <span className="muted">— {a.summary}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
