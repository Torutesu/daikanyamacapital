import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    title: "AI の導入計画を立てるのをやめて、動かすところから始める。",
    lead: "私たちが自分たちのために作った仕組みを、そのまま持ち込みます。毎週の配信を止めずに回すための仕掛けごと渡す、という形です。",
    offerings: [
      ["研修", "実際に使っている手順を、そちらの現場の題材で1日かけて通します。"],
      ["最初の1本の実装", "計画書ではなく、動くものを1本作って置いていきます。"],
      ["定点観測の持ち込み", "どのツールにいくら払っているかを、同じ測り方で測れる状態にします。"],
    ],
    cta: "問い合わせる",
    note: "法人プラン（Team）は席単位の購読です。ここはそれとは別の、実装まで入る形の仕事です。",
  },
  en: {
    title: "Stop planning your AI strategy. Start running it.",
    lead: "We bring in the machinery we built for ourselves — including what keeps a weekly publication from stalling.",
    offerings: [
      ["Training", "A day running our actual workflow on your material."],
      ["The first implementation", "Not a plan — one working thing, left behind."],
      ["Your own watch", "Get to a state where you can measure what you pay per tool, the same way we do."],
    ],
    cta: "Get in touch",
    note: "The Team plan is a seat-based subscription. This is separate work that includes implementation.",
  },
} as const;

export default async function StudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];

  return (
    <>
      <Masthead locale={locale} active="studio" />
      <section className="wrap" style={{ padding: "3.5rem 3.5rem 0" }}>
        <div style={{ maxWidth: "52ch", marginBottom: "2.6rem" }}>
          <h1 style={{ margin: "0 0 1rem", fontSize: "2.6rem", lineHeight: 1.35 }}>{c.title}</h1>
          <p className="muted" style={{ margin: 0, fontSize: "1.03rem", lineHeight: 1.9 }}>{c.lead}</p>
        </div>
        <div className="grid3">
          {c.offerings.map(([name, desc]) => (
            <div key={name} style={{ border: "1px solid var(--rule)", background: "var(--card)", padding: "1.7rem" }}>
              <div className="serif" style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: ".6rem" }}>{name}</div>
              <p className="muted" style={{ margin: 0, fontSize: ".88rem", lineHeight: 1.85 }}>{desc}</p>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap", margin: "2.4rem 0 3.5rem" }}>
          <span className="btn">{c.cta}</span>
          <span className="dim" style={{ fontSize: ".8rem", maxWidth: "44ch" }}>{c.note}</span>
        </div>
      </section>
      <Footer locale={locale} />
    </>
  );
}
