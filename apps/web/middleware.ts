import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["ja", "en"] as const;
const DEFAULT_LOCALE = "ja";

/**
 * URL に locale を必ず持たせる（05-architecture.md 4-(1)）。
 *
 * 日本語しかない時点でも /ja/ を切っておく。後から /ja/ に移すと全 URL が変わり、
 * 被リンクと検索の評価を失う。ここがこの設計で最も後戻りの効かない一点。
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) {
    return NextResponse.next();
  }

  const accept = request.headers.get("accept-language") ?? "";
  const preferred = accept.toLowerCase().startsWith("ja") ? "ja" : "en";
  const locale = LOCALES.includes(preferred as (typeof LOCALES)[number])
    ? preferred
    : DEFAULT_LOCALE;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
