import type { Locale } from "@dkc/content";

export const EDITORIAL_PROFILE_SLUG = "daikanyama-editorial";

export const EDITORIAL_PROFILE = {
  name: {
    ja: "代官山Capital編集部",
    en: "Daikanyama Capital Editorial",
  },
  role: {
    ja: "AI・ソフトウェアの実装と運用を記録する編集チーム",
    en: "The editorial team documenting practical AI and software operations",
  },
  bio: {
    ja: "代官山Capital編集部は、AIツールの導入、評価、自動化、プロダクト運用を実際の仕事で試し、その条件・失敗・判断を公開します。記事の問い、取材、検証、最終判断、訂正には人が責任を持ちます。",
    en: "Daikanyama Capital Editorial tests AI adoption, evaluation, automation, and product operations in real work, then publishes the conditions, failures, and decisions. People remain accountable for the question, reporting, verification, final judgment, and corrections.",
  },
  expertise: {
    ja: ["AI導入と運用設計", "AIエージェントの品質評価", "プロダクト開発", "編集ワークフロー", "価格・性能の定点観測"],
    en: ["AI adoption and operations", "AI agent evaluation", "Product development", "Editorial workflows", "Pricing and performance measurement"],
  },
  email: "hello@daikanyamacapital.com",
} as const satisfies {
  name: Record<Locale, string>;
  role: Record<Locale, string>;
  bio: Record<Locale, string>;
  expertise: Record<Locale, readonly string[]>;
  email: string;
};

export function editorialProfilePath(locale: Locale, slug = EDITORIAL_PROFILE_SLUG) {
  return `/${locale}/authors/${slug}`;
}
