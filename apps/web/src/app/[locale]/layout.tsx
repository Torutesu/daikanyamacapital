import type { ReactNode } from "react";
import { LOCALES } from "@dkc/content";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * ヘッダーとフッターはページ側で描く。
 * 連載トップは自分がどの連載かをナビに反映する必要があり、
 * レイアウトからは現在の連載が分からないため。
 */
export default function LocaleLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
