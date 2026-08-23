import Link from "next/link";
import type { Locale } from "@dkc/content";

const LABELS = {
  ja: { login: "ログイン", subscribe: "購読する", other: "EN" },
  en: { login: "Sign in", subscribe: "Subscribe", other: "日本語" },
} as const;

/**
 * ナビは4項目。参考にした媒体と同じく、テーマ別の節はナビに出さない
 * （節はホーム上の編集単位であって、行き先ではないため）。
 */
const NAV: { href: string; label: Record<Locale, string>; key: string }[] = [
  { key: "newsletter", href: "columns/buildlog", label: { ja: "ニュースレター", en: "Newsletter" } },
  { key: "podcast", href: "podcast", label: { ja: "ポッドキャスト", en: "Podcast" } },
  { key: "products", href: "products", label: { ja: "プロダクト", en: "Products" } },
  { key: "studio", href: "studio", label: { ja: "スタジオ", en: "Studio" } },
];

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
          {NAV.map((n) => (
            <Link key={n.key} href={`/${locale}/${n.href}`}
              style={{
                fontSize: ".85rem",
                fontWeight: active === n.key ? 700 : 400,
                color: active === n.key ? "var(--ink)" : "var(--ink-2)",
                borderBottom: active === n.key ? "2px solid var(--ink)" : "none",
                paddingBottom: "2px",
              }}>
              {n.label[locale]}
            </Link>
          ))}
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
