"use client";

import { useState } from "react";

/**
 * 記事末の導線。
 * 読者が別のところで続きを扱えるようにする（要約させる・エージェントに渡す）。
 */
export function ArticleActions({
  url, title, markdown, locale,
}: {
  url: string;
  title: string;
  markdown: string;
  locale: "ja" | "en";
}) {
  const [copied, setCopied] = useState(false);
  const ja = locale === "ja";
  const prompt = ja
    ? `次の記事を読んで、要点と、自分の仕事にどう効くかを教えて。\n${title}\n${url}`
    : `Read this and tell me the key points and how it applies to my work.\n${title}\n${url}`;
  const q = encodeURIComponent(prompt);

  const style: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: ".5rem",
    border: "1px solid var(--rule)", borderRadius: 6, padding: ".6rem 1rem",
    fontSize: ".82rem", color: "var(--ink)",
  };

  return (
    <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", margin: "2.5rem 0 0" }}>
      <a style={style} href={`https://claude.ai/new?q=${q}`} target="_blank" rel="noreferrer">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="var(--shu)" strokeWidth="1.4">
          <path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13" />
        </svg>
        {ja ? "Claude で読む" : "Read with Claude"}
      </a>
      <a style={style} href={`https://chatgpt.com/?q=${q}`} target="_blank" rel="noreferrer">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="8" cy="8" r="6.2" />
        </svg>
        {ja ? "ChatGPT で読む" : "Read with ChatGPT"}
      </a>
      <button
        style={{ ...style, background: "none", cursor: "pointer", fontFamily: "inherit" }}
        onClick={async () => {
          await navigator.clipboard.writeText(`# ${title}\n${url}\n\n${markdown}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M6 4 2.5 8 6 12M10 4l3.5 4L10 12" />
        </svg>
        {copied ? (ja ? "コピーしました" : "Copied") : ja ? "エージェント用にコピー" : "Copy for agents"}
      </button>
    </div>
  );
}
