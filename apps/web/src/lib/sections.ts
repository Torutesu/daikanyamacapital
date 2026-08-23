import { renderMarkdown } from "./markdown";

export type ArticleSection = {
  /** ## の見出し。導入部（最初の見出しより前）は null */
  heading: string | null;
  /** 表示用の HTML。ロックされた節では使わない */
  html: string;
  /** 元の markdown。クライアントへ渡してよいのは無料の節だけ */
  source: string;
  /** 伏せ字の骨組みを作るための、元の段落ごとの長さ */
  shape: number[];
};

/**
 * 本文を ## 見出しで節に割る。
 *
 * 記事面は「左に見出し・右に本文」の2カラムで組むので、
 * 見出しと本文を別々に扱える形にしておく必要がある。
 */
export function parseSections(markdown: string): ArticleSection[] {
  const lines = markdown.split("\n");
  const sections: ArticleSection[] = [];
  let heading: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\n").trim();
    if (!heading && !body) return;
    sections.push({
      heading,
      source: heading ? `## ${heading}\n\n${body}` : body,
      html: renderMarkdown(body),
      shape: body.split(/\n{2,}/).map((p) => p.replace(/\s/g, "").length),
    });
    buffer = [];
  };

  for (const line of lines) {
    const m = /^##\s+(.*)$/.exec(line);
    if (m) {
      flush();
      heading = m[1]!.trim();
    } else {
      buffer.push(line);
    }
  }
  flush();
  return sections;
}

/**
 * 伏せた節の骨組み。
 *
 * 有料部分の本文はクライアントへ送らない。CSS でぼかすのは見えているだけで、
 * ソースを見れば読めてしまう。見出しだけ出し、本文は長さだけを模した棒に置き換える。
 */
export function skeletonRows(shape: number[]): number[][] {
  return shape.slice(0, 4).map((len) => {
    const rows = Math.max(2, Math.min(6, Math.round(len / 40)));
    // 最終行だけ短くすると、文章の塊に見える
    return Array.from({ length: rows }, (_, i) => (i === rows - 1 ? 52 : 88 + ((i * 7) % 12)));
  });
}
