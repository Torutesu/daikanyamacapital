"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookmarkSimple } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@dkc/content";
import { readLocalSaved, SAVED_EVENT, SaveArticleButton, writeLocalSaved } from "./save-article-button";

export type SavedArticleSummary = {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  readingMinutes: number;
  image: string;
};

const COPY = {
  ja: {
    eyebrow: "YOUR READING LIST",
    title: "保存した記事",
    lead: "気になった記事を、仕事に戻るタイミングで読み返せます。",
    empty: "保存した記事はまだありません。記事にある保存マークから追加できます。",
    browse: "記事を探す",
    local: "この端末に保存中",
    localBody: "無料登録すると、端末を変えても読書リストを引き継げます。",
    signup: "無料登録して保存を引き継ぐ",
    read: "読む",
  },
  en: {
    eyebrow: "YOUR READING LIST",
    title: "Saved articles",
    lead: "Return to useful stories when it is time to apply them at work.",
    empty: "You have not saved an article yet. Use the bookmark on any story to add it here.",
    browse: "Browse articles",
    local: "Saved on this device",
    localBody: "Create a free account to carry your reading list across devices.",
    signup: "Create a free account to keep it",
    read: "Read",
  },
} as const;

export function SavedArticleLibrary({ locale, signedIn, articles }: {
  locale: Locale;
  signedIn: boolean;
  articles: SavedArticleSummary[];
}) {
  const c = COPY[locale];
  const [keys, setKeys] = useState<string[]>([]);
  const prefix = `${locale}:`;

  useEffect(() => {
    const sync = () => setKeys(readLocalSaved());
    sync();
    window.addEventListener(SAVED_EVENT, sync);
    window.addEventListener("storage", sync);

    void fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "saved_library_view", locale }),
    });

    if (signedIn) {
      void fetch("/api/saved").then(async (response) => {
        if (!response.ok) return;
        const result = await response.json() as { persisted?: boolean; items?: { article_slug: string; locale: Locale }[] };
        if (!result.persisted) return;
        const remote = (result.items ?? []).map((item) => `${item.locale}:${item.article_slug}`);
        const local = readLocalSaved();
        writeLocalSaved([...local, ...remote]);
        await Promise.all(local.map((key) => {
          const [savedLocale, ...slugParts] = key.split(":");
          const slug = slugParts.join(":");
          if ((savedLocale !== "ja" && savedLocale !== "en") || !slug) return Promise.resolve();
          return fetch("/api/saved", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ locale: savedLocale, slug }),
          }).then(() => undefined);
        }));
      }).catch(() => undefined);
    }

    return () => {
      window.removeEventListener(SAVED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [locale, signedIn]);

  const saved = useMemo(() => {
    const slugs = new Set(keys.filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length)));
    return articles.filter((article) => slugs.has(article.slug));
  }, [articles, keys, prefix]);

  return (
    <main className="saved-page home-frame">
      <header className="saved-page__head">
        <div className="eyebrow">{c.eyebrow}</div>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
      </header>

      {!signedIn && (
        <aside className="saved-signup">
          <BookmarkSimple size={24} weight="duotone" />
          <div><strong>{c.local}</strong><p>{c.localBody}</p></div>
          <Link href={`/${locale}/signin?next=${encodeURIComponent(`/${locale}/saved`)}`} className="btn">
            {c.signup}<ArrowRight size={15} />
          </Link>
        </aside>
      )}

      {saved.length > 0 ? (
        <div className="saved-list">
          {saved.map((article) => (
            <article className="saved-list__item" key={article.slug}>
              <Link className="saved-list__image" href={`/${locale}/articles/${article.slug}`}>
                <Image src={article.image} alt="" fill sizes="(max-width: 680px) 34vw, 240px" />
              </Link>
              <div className="saved-list__body">
                <div className="meta">{article.publishedAt} · {locale === "ja" ? `${article.readingMinutes}分` : `${article.readingMinutes} min`}</div>
                <h2><Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link></h2>
                <p>{article.summary}</p>
                <Link className="route-text-link" href={`/${locale}/articles/${article.slug}`}>{c.read}<ArrowRight size={14} /></Link>
              </div>
              <SaveArticleButton slug={article.slug} title={article.title} locale={locale} />
            </article>
          ))}
        </div>
      ) : (
        <div className="saved-empty">
          <BookmarkSimple size={30} weight="duotone" />
          <p>{c.empty}</p>
          <Link href={`/${locale}/articles`} className="btn-outline">{c.browse}<ArrowRight size={15} /></Link>
        </div>
      )}
    </main>
  );
}
