"use client";

import Link from "next/link";
import { BookmarkSimple, Check, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import type { Locale } from "@dkc/content";

export const SAVED_ARTICLES_KEY = "dkc-saved-articles";
export const SAVED_EVENT = "dkc:saved-articles";
const ANON_ID_KEY = "dkc-anon-id";

function itemKey(locale: Locale, slug: string) {
  return `${locale}:${slug}`;
}

export function readLocalSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(SAVED_ARTICLES_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function writeLocalSaved(items: string[]) {
  localStorage.setItem(SAVED_ARTICLES_KEY, JSON.stringify([...new Set(items)]));
  window.dispatchEvent(new CustomEvent(SAVED_EVENT));
}

function anonId() {
  const current = localStorage.getItem(ANON_ID_KEY);
  if (current) return current;
  const next = crypto.randomUUID();
  localStorage.setItem(ANON_ID_KEY, next);
  return next;
}

async function track(name: "article_save" | "save_signup_cta", locale: Locale, slug: string) {
  await fetch("/api/track", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, locale, anonId: anonId(), props: { slug } }),
    keepalive: true,
  }).catch(() => undefined);
}

const COPY = {
  ja: {
    save: "あとで読む",
    saved: "保存済み",
    remove: "保存を解除",
    localTitle: "この記事を保存しました",
    localBody: "この端末では、いつでも読み返せます。無料登録すると保存を引き継げます。",
    accountTitle: "保存しました",
    accountBody: "「保存した記事」から、いつでも続きを読めます。",
    signup: "無料登録して保存を引き継ぐ",
    library: "保存した記事を見る",
    close: "閉じる",
  },
  en: {
    save: "Save for later",
    saved: "Saved",
    remove: "Remove saved article",
    localTitle: "Article saved",
    localBody: "It is saved on this device. Create a free account to keep your reading list with you.",
    accountTitle: "Saved",
    accountBody: "Return to it anytime from Saved articles.",
    signup: "Create a free account to keep it",
    library: "View saved articles",
    close: "Close",
  },
} as const;

export function SaveArticleButton({
  slug,
  title,
  locale,
  variant = "icon",
}: {
  slug: string;
  title: string;
  locale: Locale;
  variant?: "icon" | "article";
}) {
  const c = COPY[locale];
  const key = itemKey(locale, slug);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState<"local" | "account" | null>(null);

  useEffect(() => {
    const sync = () => setSaved(readLocalSaved().includes(key));
    sync();
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SAVED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [key]);

  const toggle = async () => {
    const nextSaved = !saved;
    const next = nextSaved
      ? [...readLocalSaved(), key]
      : readLocalSaved().filter((item) => item !== key);
    writeLocalSaved(next);
    setSaved(nextSaved);

    if (!nextSaved) {
      setNotice(null);
      await fetch("/api/saved", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, locale }),
      }).catch(() => undefined);
      return;
    }

    void track("article_save", locale, slug);
    // 通信を待たず、保存できたことと次の価値をすぐ伝える。
    setNotice("local");
    const response = await fetch("/api/saved", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug, locale }),
    }).catch(() => null);
    const result = response ? await response.json().catch(() => ({})) as { persisted?: boolean } : {};
    if (result.persisted) setNotice("account");
  };

  return (
    <>
      <button
        className={`save-article save-article--${variant} ${saved ? "is-saved" : ""}`}
        type="button"
        aria-label={saved ? c.remove : c.save}
        aria-pressed={saved}
        title={title}
        onClick={toggle}
      >
        {saved ? <BookmarkSimple size={variant === "article" ? 18 : 16} weight="fill" /> : <BookmarkSimple size={variant === "article" ? 18 : 16} />}
        {variant === "article" && <span>{saved ? c.saved : c.save}</span>}
      </button>

      {notice && (
        <aside className="save-notice" role="status" aria-live="polite">
          <button className="save-notice__close" type="button" aria-label={c.close} onClick={() => setNotice(null)}><X size={16} /></button>
          <Check size={20} weight="bold" aria-hidden />
          <div>
            <strong>{notice === "account" ? c.accountTitle : c.localTitle}</strong>
            <p>{notice === "account" ? c.accountBody : c.localBody}</p>
            <Link
              href={notice === "account" ? `/${locale}/saved` : `/${locale}/signin?next=${encodeURIComponent(`/${locale}/saved`)}`}
              onClick={() => {
                if (notice === "local") void track("save_signup_cta", locale, slug);
                setNotice(null);
              }}
            >
              {notice === "account" ? c.library : c.signup}
            </Link>
          </div>
        </aside>
      )}
    </>
  );
}
