import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const LOCALES = ["ja", "en"] as const;
const DEFAULT_LOCALE = "ja";

/**
 * ここでやることは2つ。
 *   1. セッション cookie の更新（Server Component からは書けないため、必ずここを通す）
 *   2. URL に locale を持たせる（05-architecture.md 4-(1)）
 *
 * 日本語しかない時点でも /ja/ を切っておく。後から /ja/ に移すと全 URL が変わり、
 * 被リンクと検索の評価を失う。
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isInternal =
    pathname.startsWith("/api") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".");

  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));

  let response = isInternal || hasLocale
    ? NextResponse.next({ request })
    : (() => {
        const accept = (request.headers.get("accept-language") ?? "").toLowerCase();
        const locale = accept.startsWith("ja") ? "ja" : accept ? "en" : DEFAULT_LOCALE;
        const url = request.nextUrl.clone();
        url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
        url.search = search;
        return NextResponse.redirect(url);
      })();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    });
    // getUser() を呼ぶことでトークンが更新され、上の setAll がレスポンスに書き戻す
    await supabase.auth.getUser();
  }

  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
