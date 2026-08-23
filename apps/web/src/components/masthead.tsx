import Link from "next/link";
import { ORDERED_COLUMNS, type Locale } from "@dkc/content";

const LABELS = {
  ja: { products: "つくっているもの", login: "ログイン", subscribe: "購読する", other: "EN" },
  en: { products: "Products", login: "Sign in", subscribe: "Subscribe", other: "日本語" },
} as const;

/** サイトの構造はこのナビが表している。連載が第一級で、プロダクトはその横に並ぶ。 */
export function Masthead({ locale, active }: { locale: Locale; active?: string }) {
  const l = LABELS[locale];
  const other = locale === "ja" ? "en" : "ja";

  return (
    <header style={{ borderBottom: "1px solid var(--rule)" }}>
      <div className="wrap" style={{ display: "flex", alignItems: "center", gap: "2rem", padding: "1.3rem 3.5rem", flexWrap: "wrap" }}>
        <Link href={`/${locale}`} className="serif"
          style={{ fontSize: "1.2rem", fontWeight: 800, letterSpacing: ".06em", marginRight: ".5rem" }}>
          daikanyama capital
        </Link>
        <nav style={{ display: "flex", gap: "1.6rem", alignItems: "center" }}>
          {ORDERED_COLUMNS.map((c) => (
            <Link key={c.key} href={`/${locale}/columns/${c.key}`}
              style={{
                fontSize: ".85rem",
                fontWeight: active === c.key ? 700 : 400,
                color: active === c.key ? "var(--ink)" : "var(--ink-2)",
                borderBottom: active === c.key ? "2px solid var(--ink)" : "none",
                paddingBottom: "2px",
              }}>
              {c.title[locale]}
            </Link>
          ))}
          <Link href={`/${locale}/products`}
            style={{ fontSize: ".85rem", color: active === "products" ? "var(--ink)" : "var(--ink-2)", fontWeight: active === "products" ? 700 : 400 }}>
            {l.products}
          </Link>
        </nav>
        <div style={{ marginLeft: "auto", display: "flex", gap: "1rem", alignItems: "center" }}>
          <Link href={`/${other}`} className="dim" style={{ fontSize: ".78rem", letterSpacing: ".08em" }}>{l.other}</Link>
          <Link href={`/${locale}/account`} className="muted" style={{ fontSize: ".82rem" }}>{l.login}</Link>
          <Link href={`/${locale}/pricing`} className="btn" style={{ padding: ".6rem 1.2rem", minHeight: 40, fontSize: ".8rem" }}>
            {l.subscribe}
          </Link>
        </div>
      </div>
    </header>
  );
}
