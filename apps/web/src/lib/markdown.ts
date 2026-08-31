import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/**
 * 記事本文のレンダリング。
 *
 * 記事は Git 上の MDX が真実源だが、スキャフォールドでは MDX コンポーネントを使っていないので
 * markdown として描画している。MDX のカスタムコンポーネント（チャート埋め込み等）が要る段階で、
 * この1関数を next-mdx-remote の RSC エントリに差し替えれば呼び出し側は変わらない。
 *
 * 制作アカウントからGitへ反映される本文も通るため、Markdown変換後のHTMLを
 * 明示的なallowlistでサニタイズする。制作権限はHTML実行権限ではない。
 */
export function renderMarkdown(source: string): string {
  const html = marked.parse(source, { async: false });
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "h2", "h3", "h4", "strong", "em", "del", "blockquote",
      "ul", "ol", "li", "a", "code", "pre", "hr", "br",
      "table", "thead", "tbody", "tr", "th", "td", "sup", "sub",
    ],
    allowedAttributes: {
      a: ["href", "title", "rel"],
      code: ["class"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      a: (_tagName, attribs) => ({
        tagName: "a",
        attribs: { ...attribs, rel: "noreferrer noopener" },
      }),
    },
  });
}
