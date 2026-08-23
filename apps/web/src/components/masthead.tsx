import Link from "next/link";
import type { Locale } from "@dkc/content";
import { getSession } from "@/lib/session";

const LABELS = {
  ja: { login: "サインイン", account: "マイページ", signout: "サインアウト", subscribe: "購読する", menu: "メニュー", search: "検索" },
  en: { login: "Sign in", account: "Account", signout: "Sign out", subscribe: "Subscribe", menu: "Menu", search: "Search" },
} as const;

/**
 * ヘッダー。
 * 左にメニューと検索、中央にワードマーク、右にサインインと購読。
 * ワードマークの左右へ罫線を伸ばして1本の線に乗せる。
 */
export async function Masthead({ locale }: { locale: Locale; active?: string }) {
  const l = LABELS[locale];
  const session = await getSession();

  return (
    <header style={{ padding: "1rem 0 0" }}>
      <div className="frame" style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}>
        <button aria-label={l.menu} className="btn-outline"
          style={{ background: "none", border: 0, color: "var(--ink)", cursor: "pointer", padding: ".3rem", lineHeight: 0 }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M2 5h16M2 10h16M2 15h16" />
          </svg>
        </button>
        <button aria-label={l.search}
          style={{ background: "none", border: 0, color: "var(--ink)", cursor: "pointer", padding: ".3rem", lineHeight: 0 }}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="9" cy="9" r="6" /><path d="m13.5 13.5 4 4" />
          </svg>
        </button>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "1rem" }}>
          {session ? (
            <>
              <Link href={`/${locale}/account`} className="muted" style={{ fontSize: ".82rem" }}>{l.account}</Link>
              <form action={`/api/auth/signout?locale=${locale}`} method="post">
                <button type="submit" className="dim"
                  style={{ background: "none", border: 0, cursor: "pointer", fontSize: ".82rem", fontFamily: "inherit", padding: 0 }}>
                  {l.signout}
                </button>
              </form>
            </>
          ) : (
            <Link href={`/${locale}/signin`} className="muted" style={{ fontSize: ".82rem" }}>{l.login}</Link>
          )}
          <Link href={`/${locale}/pricing`} className="btn">{l.subscribe}</Link>
        </div>
      </div>

      {/* 中央のワードマークを罫線に乗せる */}
      <div className="frame" style={{ display: "flex", alignItems: "center", gap: "2rem", padding: "1.6rem 2rem 0" }}>
        <span className="rule" style={{ flex: 1 }} />
        <Link href={`/${locale}`} className="serif"
          style={{ fontSize: "2.6rem", fontWeight: 500, letterSpacing: ".16em", lineHeight: 1, whiteSpace: "nowrap" }}>
          daikanyama
        </Link>
        <span className="rule" style={{ flex: 1 }} />
      </div>
    </header>
  );
}
