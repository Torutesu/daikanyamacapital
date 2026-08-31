"use client";

import { Check, CopySimple } from "@phosphor-icons/react";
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

  return (
    <div className="article-actions" aria-label={ja ? "記事を別の方法で読む" : "Read this another way"}>
      <a className="article-action" href={`https://claude.ai/new?q=${q}`} target="_blank" rel="noreferrer">
        <ClaudeLogo />
        {ja ? "Claude で読む" : "Read with Claude"}
      </a>
      <a className="article-action" href={`https://chatgpt.com/?q=${q}`} target="_blank" rel="noreferrer">
        <OpenAILogo />
        {ja ? "ChatGPT で読む" : "Read with ChatGPT"}
      </a>
      <button
        className="article-action"
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(`# ${title}\n${url}\n\n${markdown}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
      >
        {copied ? <Check size={17} weight="bold" /> : <CopySimple size={17} weight="duotone" />}
        {copied ? (ja ? "コピーしました" : "Copied") : ja ? "エージェント用にコピー" : "Copy for agents"}
      </button>
    </div>
  );
}

/** Official-inspired monochrome OpenAI knot mark, kept inline so it renders offline. */
function OpenAILogo() {
  return <svg className="brand-logo brand-logo--openai" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M15.2 3.1a4.7 4.7 0 0 0-6.7 1.8 4.7 4.7 0 0 0-4.4 5.2 4.7 4.7 0 0 0 2.7 8.3 4.7 4.7 0 0 0 7.2 2.2 4.7 4.7 0 0 0 6.7-1.8 4.7 4.7 0 0 0 4.4-5.2 4.7 4.7 0 0 0-2.7-8.3 4.7 4.7 0 0 0-7.2-2.2Zm-1.1 2.1 3.1 1.8v3.6l-3.1 1.8-3.1-1.8V7l3.1-1.8Zm-7.7 6.1 3.1-1.8 3.1 1.8v3.6l-3.1 1.8-3.1-1.8v-3.6Zm5.4 6.1 3.1-1.8 3.1 1.8v3.6l-3.1 1.8-3.1-1.8v-3.6Zm5.4-3.1 3.1-1.8 3.1 1.8v3.6l-3.1 1.8-3.1-1.8v-3.6Zm0-6.1 3.1-1.8 3.1 1.8v3.6l-3.1 1.8-3.1-1.8V8.2Z" fill="currentColor" />
  </svg>;
}

/** Anthropic's recognizable sunburst mark, rendered as a clean inline SVG. */
function ClaudeLogo() {
  return <svg className="brand-logo brand-logo--claude" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 1.7c1.1 0 1.8 6 2.1 7.2.8-1 4.2-5.3 5.2-4.7 1 .6-2.6 5.4-3.2 6.5 1.3-.3 6.8-1.6 7.1-.4.3 1.2-5.3 2.6-6.6 3 1.1.7 6.3 3.8 5.7 4.8-.6 1-5.3-2.1-6.4-2.8.2 1.3 1.2 6.9 0 7.1-1.2.2-2-5.5-2.2-6.8-.8 1-4.4 5.1-5.4 4.4-1-.7 2.8-5.2 3.5-6.2-1.3.3-6.9 1.2-7.1 0-.2-1.2 5.5-2.2 6.8-2.4-1.1-.7-6.1-4.1-5.4-5.1.7-1 5.2 2.4 6.3 3.1C10.1 8 10.8 1.7 12 1.7Z" fill="currentColor" />
  </svg>;
}
