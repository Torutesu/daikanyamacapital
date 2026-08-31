import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const LOCALES = ["ja", "en"] as const;
type Locale = (typeof LOCALES)[number];
const DEFAULT_LOCALE: Locale = "ja";
const JAPAN_COUNTRY_CODES = new Set(["JP", "JPN"]);

function localeFromPath(pathname: string): Locale | null {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale;
  }
  return null;
}

function localeFromLanguageHeader(value: string | null): Locale | null {
  if (!value) return null;
  const languages = value
    .split(",")
    .map((part) => part.trim().split(";")[0]?.toLowerCase())
    .filter(Boolean);
  for (const language of languages) {
    if (language === "ja" || language?.startsWith("ja-")) return "ja";
    if (language === "en" || language?.startsWith("en-")) return "en";
  }
  return null;
}

function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get("dkc-locale")?.value;
  if (saved === "ja" || saved === "en") return saved;

  const language = localeFromLanguageHeader(request.headers.get("accept-language"));
  if (language) return language;

  const country = (
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    request.headers.get("x-country-code") ??
    ""
  ).toUpperCase();
  if (country) return JAPAN_COUNTRY_CODES.has(country) ? "ja" : "en";
  return DEFAULT_LOCALE;
}

/**
 * Refresh the optional Supabase session and keep locale choice deterministic.
 * Priority: explicit cookie, browser language, edge country header, default.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isInternal =
    pathname.startsWith("/api") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/_next") ||
    pathname === "/apple-icon" ||
    pathname.includes(".");

  const pathLocale = localeFromPath(pathname);
  const locale = pathLocale ?? preferredLocale(request);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-dkc-locale", locale);

  let response: NextResponse;
  if (!isInternal && !pathLocale) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
    url.search = search;
    response = NextResponse.redirect(url);
  } else {
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (pathLocale) {
    response.cookies.set("dkc-locale", pathLocale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  response.headers.set("Content-Language", locale);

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
    await supabase.auth.getUser();
  }

  return response;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
