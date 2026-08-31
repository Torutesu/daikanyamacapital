import Link from "next/link";
import { ORDERED_COLUMNS, type Locale } from "@dkc/content";

const COPY = {
  ja: {
    tag: "作りながら書く。ソフトウェアと、その周りのカルチャー。",
    read: "読む", make: "参加する", other: "私たちについて",
    make_items: [["saved", "保存した記事"], ["products", "プロダクト"], ["community", "コミュニティ"], ["pricing", "プラン"]] as const,
    other_items: [["about", "Daikanyama Capitalについて"], ["authors/daikanyama-editorial", "代官山Capital編集部"], ["consulting", "コンサルティング"], ["studio", "スタジオ"], ["editorial", "編集方針"], ["careers", "採用・協業"]] as const,
    disclosure: "定点観測の数字は、測定時点・分母・提携関係を必ず併記しています。",
  },
  en: {
    tag: "We build, then we write.",
    read: "Read", make: "Participate", other: "About",
    make_items: [["saved", "Saved articles"], ["products", "Products"], ["community", "Community"], ["pricing", "Pricing"]] as const,
    other_items: [["about", "About Daikanyama Capital"], ["authors/daikanyama-editorial", "Daikanyama Capital Editorial"], ["consulting", "Consulting"], ["studio", "Studio"], ["editorial", "Editorial system"], ["careers", "Careers"]] as const,
    disclosure: "Every number in The Watch carries its measurement date, denominator and any partnership.",
  },
} as const;

export function Footer({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const other = locale === "ja" ? "en" : "ja";

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="serif footer-wordmark">
              Daikanyama Capital
            </div>
            <p>{c.tag}</p>
          </div>
          <div className="footer-column">
            <div className="eyebrow">{c.read}</div>
            <div>
              {ORDERED_COLUMNS.map((col) => (
                <Link key={col.key} href={`/${locale}/columns/${col.key}`}>{col.title[locale]}</Link>
              ))}
            </div>
          </div>
          <div className="footer-column">
            <div className="eyebrow">{c.make}</div>
            <div>
              {c.make_items.map(([href, label]) => (
                <Link key={href} href={`/${locale}/${href}`}>{label}</Link>
              ))}
            </div>
          </div>
          <div className="footer-column">
            <div className="eyebrow">{c.other}</div>
            <div>
              {c.other_items.map(([href, label]) => (
                <Link key={href} href={`/${locale}/${href}`}>{label}</Link>
              ))}
              <Link href={`/${other}`}>{locale === "ja" ? "English" : "日本語"}</Link>
              <Link href={`/${locale}/account`}>{locale === "ja" ? "マイページ" : "Account"}</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>{c.disclosure}</span>
          <span>© 2026 Daikanyama Capital</span>
        </div>
      </div>
    </footer>
  );
}
