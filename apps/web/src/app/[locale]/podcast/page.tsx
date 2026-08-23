import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    tagline: "作っている人と、作り方の話をします。毎週。",
    sort: ["人気", "新着", "古い順"],
    next: "次へ »",
  },
  en: {
    tagline: "Every week, we talk with people who build, about how they build.",
    sort: ["Popular", "Newest", "Oldest"],
    next: "Next »",
  },
} as const;

const EPISODES = [
  { n: 3, title: "作りながら考えることについて", guest: "[ゲスト名]", role: "[所属・肩書き]" },
  { n: 2, title: "やめた自動化の話", guest: "[ゲスト名]", role: "[所属・肩書き]" },
  { n: 1, title: "毎週出し続ける仕組み", guest: "[ゲスト名]", role: "[所属・肩書き]" },
];

/** 参考媒体のポッドキャスト面と同じ構成: 見出し＋配信先＋並べ替え＋縦積みの一覧＋次へ */
export default async function PodcastPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];

  return (
    <>
      <Masthead locale={locale} active="podcast" />
      <section className="wrap" style={{ padding: "3.2rem 3.5rem 0" }}>
        <div style={{ paddingBottom: "1.8rem", borderBottom: "2px solid var(--ink)" }}>
          <h1 style={{ margin: "0 0 .7rem", fontSize: "2.7rem", letterSpacing: ".02em" }}>[番組名]</h1>
          <p className="muted" style={{ margin: "0 0 1.2rem", fontSize: "1.05rem", maxWidth: "46ch" }}>{c.tagline}</p>
          <div style={{ display: "flex", gap: "1.2rem" }} className="dim">
            {["YouTube", "Spotify", "Apple Podcasts"].map((p) => (
              <span key={p} style={{ fontSize: ".8rem", borderBottom: "1px solid var(--rule)" }}>{p}</span>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: "1.2rem", padding: "1.1rem 0 .6rem" }}>
          {c.sort.map((s, i) => (
            <span key={s} style={{
              fontSize: ".8rem",
              fontWeight: i === 1 ? 700 : 400,
              color: i === 1 ? "var(--ink)" : "var(--ink-2)",
              borderBottom: i === 1 ? "2px solid var(--ink)" : "none",
              paddingBottom: "2px",
            }}>{s}</span>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {EPISODES.map((e) => (
            <div key={e.n} style={{
              display: "grid", gridTemplateColumns: "200px minmax(0,1fr)", gap: "1.75rem",
              padding: "1.5rem 0", borderTop: "1px solid var(--rule-soft)", alignItems: "start",
            }}>
              <div className="cover" style={{ background: "var(--paper-2)" }}>
                <div className="serif" style={{ fontSize: "1.5rem" }}>
                  {locale === "ja" ? `第 ${e.n} 回` : `Episode ${e.n}`}
                </div>
              </div>
              <div>
                <div className="kicker">{locale === "ja" ? `第 ${e.n} 回` : `Episode ${e.n}`}</div>
                <h3 style={{ margin: ".5rem 0 .4rem", fontSize: "1.3rem" }}>{e.title}</h3>
                <p className="muted" style={{ margin: 0, fontSize: ".86rem" }}>{e.guest}／{e.role}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: "2rem 0 3rem" }}>
          <span className="muted" style={{ fontSize: ".85rem" }}>{c.next}</span>
        </div>
      </section>
      <Footer locale={locale} />
    </>
  );
}
