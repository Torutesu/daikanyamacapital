"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowRight,
  BookOpenText,
  Briefcase,
  Compass,
  GearSix,
  GlobeHemisphereEast,
  List,
  MagnifyingGlass,
  Moon,
  Package,
  Sun,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import type { Locale } from "@dkc/content";

type SiteControlsProps = {
  locale: Locale;
  signedIn: boolean;
};

const COPY = {
  ja: {
    menu: "メニュー",
    close: "閉じる",
    search: "検索",
    searchPlaceholder: "記事やテーマを検索",
    searchSubmit: "検索する",
    signin: "サインイン",
    account: "マイページ",
    workspace: "無料ワークスペース",
    subscribe: "購読する",
    startFree: "無料で始める",
    home: "ホーム",
    about: "Daikanyama Capitalについて",
    articles: "記事",
    saved: "保存した記事",
    buildlog: "制作ログ",
    watch: "定点観測",
    practice: "実践",
    essay: "批評",
    products: "プロダクト",
    community: "コミュニティ",
    editorial: "編集方針",
    careers: "採用・協業",
    consulting: "コンサルティング",
    studio: "スタジオ",
    pricing: "プラン",
    settings: "表示設定",
    language: "言語",
    theme: "テーマ",
    light: "ライト",
    dark: "ダーク",
    auto: "初回はブラウザ言語と地域から自動選択します。手動設定は次回以降も優先されます。",
    launcher: "できることを一通り",
    launcherOpen: "できることを開く",
    launcherClose: "できることを閉じる",
    launcherItems: [
      ["記事を読む", "articles", "book"],
      ["コミュニティの活動を見る", "community", "users"],
      ["プロダクトを使う", "products", "package"],
      ["コンサルメニューを見る", "consulting", "briefcase"],
      ["スタジオの進め方を見る", "studio", "briefcase"],
    ],
    create: "無料アカウントを作る",
    openWorkspace: "無料ワークスペースへ",
  },
  en: {
    menu: "Menu",
    close: "Close",
    search: "Search",
    searchPlaceholder: "Search articles and topics",
    searchSubmit: "Search",
    signin: "Sign in",
    account: "Account",
    workspace: "Free workspace",
    subscribe: "Subscribe",
    startFree: "Start free",
    home: "Home",
    about: "About Daikanyama Capital",
    articles: "Articles",
    saved: "Saved articles",
    buildlog: "Build Log",
    watch: "The Watch",
    practice: "Practice",
    essay: "Essays",
    products: "Products",
    community: "Community",
    editorial: "Editorial system",
    careers: "Careers",
    consulting: "Consulting",
    studio: "Studio",
    pricing: "Pricing",
    settings: "Display settings",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    auto: "Your browser language and region choose the first visit. Manual choices take priority after that.",
    launcher: "Everything you can do here",
    launcherOpen: "Open quick actions",
    launcherClose: "Close quick actions",
    launcherItems: [
      ["Read articles", "articles", "book"],
      ["See the member community", "community", "users"],
      ["Use our products", "products", "package"],
      ["See consulting services", "consulting", "briefcase"],
      ["See how the studio works", "studio", "briefcase"],
    ],
    create: "Create a free account",
    openWorkspace: "Open free workspace",
  },
} as const;

function setPreferenceCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

function useEscape(onEscape: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, onEscape]);
}

function IconButton({ label, onClick, children, expanded }: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  expanded?: boolean;
}) {
  return (
    <button className="icon-button" type="button" aria-label={label} aria-expanded={expanded} onClick={onClick}>
      {children}
    </button>
  );
}

export function SiteHeader({ locale, signedIn }: SiteControlsProps) {
  const c = COPY[locale];
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    document.body.classList.toggle("overlay-open", menuOpen || searchOpen);
    if (searchOpen) window.setTimeout(() => searchInput.current?.focus(), 40);
    return () => document.body.classList.remove("overlay-open");
  }, [menuOpen, searchOpen]);

  useEscape(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, menuOpen || searchOpen);

  const switchTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("dkc-theme", next);
    setPreferenceCookie("dkc-theme", next);
    setTheme(next);
  };

  const switchLocale = (next: Locale) => {
    if (next === locale) return;
    setPreferenceCookie("dkc-locale", next);
    const parts = window.location.pathname.split("/");
    parts[1] = next;
    window.location.assign(`${parts.join("/")}${window.location.search}${window.location.hash}`);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const query = String(data.get("q") ?? "").trim();
    if (!query) {
      event.preventDefault();
      searchInput.current?.focus();
    }
  };

  const primary = [
    [c.home, `/${locale}`],
    ...(signedIn ? [[c.workspace, `/${locale}/workspace`] as const] : []),
    [c.about, `/${locale}/about`],
    [c.articles, `/${locale}/articles`],
    [c.saved, `/${locale}/saved`],
    [c.buildlog, `/${locale}/columns/buildlog`],
    [c.watch, `/${locale}/columns/watch`],
    [c.practice, `/${locale}/columns/practice`],
    [c.essay, `/${locale}/columns/essay`],
    [c.products, `/${locale}/products`],
    [c.community, `/${locale}/community`],
    [c.consulting, `/${locale}/consulting`],
    [c.studio, `/${locale}/studio`],
    [c.pricing, `/${locale}/pricing`],
    [c.editorial, `/${locale}/editorial`],
    [c.careers, `/${locale}/careers`],
  ] as const;

  return (
    <>
      <header className="site-header">
        <div className="site-header__left">
          <IconButton label={c.menu} expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <List size={19} weight="regular" />
          </IconButton>
          <IconButton label={c.search} expanded={searchOpen} onClick={() => setSearchOpen(true)}>
            <MagnifyingGlass size={18} weight="regular" />
          </IconButton>
        </div>

        <Link href={`/${locale}`} className="wordmark" aria-label="Daikanyama Capital home">
          Daikanyama Capital
        </Link>

        <div className="site-header__right">
          <button className="header-pref" type="button" onClick={() => switchLocale(locale === "ja" ? "en" : "ja")}>
            <GlobeHemisphereEast size={16} />
            <span>{locale === "ja" ? "EN" : "日本語"}</span>
          </button>
          <button className="header-pref header-pref--icon" type="button" aria-label={theme === "dark" ? c.light : c.dark} onClick={switchTheme}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link href={`/${locale}/${signedIn ? "account" : "signin"}`} className="header-account">
            {signedIn ? c.account : c.signin}
          </Link>
          <Link
            href={signedIn ? `/${locale}/workspace` : `/${locale}/signin?next=/${locale}/welcome`}
            className="btn header-subscribe"
          >
            {signedIn ? c.workspace : c.startFree}
          </Link>
        </div>
      </header>

      <div className={`site-overlay ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen} inert={!menuOpen} onMouseDown={(event) => {
        if (event.target === event.currentTarget) setMenuOpen(false);
      }}>
        <aside className="site-drawer" role="dialog" aria-modal="true" aria-label={c.menu}>
          <div className="site-drawer__top">
            <IconButton label={c.close} onClick={() => setMenuOpen(false)}><X size={18} /></IconButton>
            <span className="site-drawer__brand serif">Daikanyama Capital</span>
          </div>
          <nav className="site-drawer__nav">
            {primary.map(([label, href]) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>
            ))}
          </nav>
          <div className="site-drawer__settings">
            <div className="drawer-label"><GearSix size={15} />{c.settings}</div>
            <div className="preference-row">
              <span>{c.language}</span>
              <div className="segmented" role="group" aria-label={c.language}>
                <button type="button" className={locale === "ja" ? "is-active" : ""} onClick={() => switchLocale("ja")}>日本語</button>
                <button type="button" className={locale === "en" ? "is-active" : ""} onClick={() => switchLocale("en")}>EN</button>
              </div>
            </div>
            <div className="preference-row">
              <span>{c.theme}</span>
              <div className="segmented" role="group" aria-label={c.theme}>
                <button type="button" className={theme === "light" ? "is-active" : ""} onClick={() => theme !== "light" && switchTheme()}>{c.light}</button>
                <button type="button" className={theme === "dark" ? "is-active" : ""} onClick={() => theme !== "dark" && switchTheme()}>{c.dark}</button>
              </div>
            </div>
            <p>{c.auto}</p>
          </div>
        </aside>
      </div>

      <div className={`search-overlay ${searchOpen ? "is-open" : ""}`} aria-hidden={!searchOpen} inert={!searchOpen} onMouseDown={(event) => {
        if (event.target === event.currentTarget) setSearchOpen(false);
      }}>
        <section className="search-panel" role="dialog" aria-modal="true" aria-label={c.search}>
          <div className="search-panel__head">
            <span className="serif">{c.search}</span>
            <IconButton label={c.close} onClick={() => setSearchOpen(false)}><X size={18} /></IconButton>
          </div>
          <form action={`/${locale}/articles`} method="get" className="search-form" onSubmit={submitSearch}>
            <MagnifyingGlass size={20} aria-hidden />
            <input ref={searchInput} type="search" name="q" placeholder={c.searchPlaceholder} autoComplete="off" />
            <button className="btn" type="submit">{c.searchSubmit}</button>
          </form>
        </section>
      </div>
    </>
  );
}

function LauncherIcon({ kind }: { kind: string }) {
  if (kind === "users") return <UsersThree size={16} />;
  if (kind === "package") return <Package size={16} />;
  if (kind === "briefcase") return <Briefcase size={16} />;
  return <BookOpenText size={16} />;
}

export function ActionLauncher({ locale, signedIn }: SiteControlsProps) {
  const c = COPY[locale];
  const [open, setOpen] = useState(false);
  useEscape(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && !target.closest(".action-launcher")) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  return (
    <aside className={`action-launcher ${open ? "is-open" : ""}`}>
      <button
        className="action-launcher__toggle"
        type="button"
        aria-label={open ? c.launcherClose : c.launcherOpen}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Compass size={18} />
        <span>{c.launcher}</span>
        {open ? <X size={16} aria-hidden /> : <ArrowRight size={16} aria-hidden />}
      </button>
      <div className="action-launcher__panel">
        <div className="action-launcher__label">{c.launcher}</div>
        <nav>
          {c.launcherItems.map(([label, href, kind]) => (
            <Link key={href} href={`/${locale}/${href}`} onClick={() => setOpen(false)}>
              <LauncherIcon kind={kind} />
              <span>{label}</span>
              <span className="launcher-arrow"><ArrowRight size={14} /></span>
            </Link>
          ))}
        </nav>
        <Link href={signedIn ? `/${locale}/workspace` : `/${locale}/signin?next=/${locale}/welcome`} className="launcher-cta" onClick={() => setOpen(false)}>
          {signedIn ? c.openWorkspace : c.create}<ArrowRight size={15} />
        </Link>
      </div>
    </aside>
  );
}
