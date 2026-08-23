import Link from "next/link";
import { ORDERED_COLUMNS, type Locale } from "@dkc/content";

const COPY = {
  ja: {
    tag: "作りながら書く。ソフトウェアと、その周りのカルチャー。",
    read: "読む", make: "つくる", other: "その他",
    make_items: [["products", "プロダクト一覧"], ["pricing", "プラン"]] as const,
    disclosure: "定点観測の数字は、測定時点・分母・提携関係を必ず併記しています。",
  },
  en: {
    tag: "We build, then we write.",
    read: "Read", make: "Make", other: "More",
    make_items: [["products", "Products"], ["pricing", "Pricing"]] as const,
    disclosure: "Every number in The Watch carries its measurement date, denominator and any partnership.",
  },
} as const;

export function Footer({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const other = locale === "ja" ? "en" : "ja";

  return (
    <footer style={{ borderTop: "1px solid var(--rule)", marginTop: "3rem" }}>
      <div className="wrap" style={{ padding: "2.6rem 3.5rem 3rem" }}>
        <div style={{ display: "flex", gap: "2.5rem", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ marginRight: "auto", maxWidth: "22rem" }}>
            <div className="serif" style={{ fontSize: "1.05rem", fontWeight: 800, letterSpacing: ".06em" }}>
              daikanyama capital
            </div>
            <p className="dim" style={{ margin: ".5rem 0 0", fontSize: ".8rem" }}>{c.tag}</p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: ".7rem" }}>{c.read}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: ".4rem", fontSize: ".82rem" }} className="muted">
              {ORDERED_COLUMNS.map((col) => (
                <Link key={col.key} href={`/${locale}/columns/${col.key}`}>{col.title[locale]}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: ".7rem" }}>{c.make}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: ".4rem", fontSize: ".82rem" }} className="muted">
              {c.make_items.map(([href, label]) => (
                <Link key={href} href={`/${locale}/${href}`}>{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: ".7rem" }}>{c.other}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: ".4rem", fontSize: ".82rem" }} className="muted">
              <Link href={`/${other}`}>{locale === "ja" ? "English" : "日本語"}</Link>
              <Link href={`/${locale}/account`}>{locale === "ja" ? "マイページ" : "Account"}</Link>
            </div>
          </div>
        </div>
        <div className="dim" style={{ marginTop: "2.2rem", paddingTop: "1.2rem", borderTop: "1px solid var(--rule-soft)", display: "flex", gap: "1.2rem", flexWrap: "wrap" }}>
          <span style={{ fontSize: ".72rem" }}>{c.disclosure}</span>
          <span style={{ fontSize: ".72rem", marginLeft: "auto" }}>© 2026 daikanyama capital</span>
        </div>
      </div>
    </footer>
  );
}
