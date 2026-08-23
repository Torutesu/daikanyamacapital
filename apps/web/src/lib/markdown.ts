import { marked } from "marked";

/**
 * 記事本文のレンダリング。
 *
 * 記事は Git 上の MDX が真実源だが、スキャフォールドでは MDX コンポーネントを使っていないので
 * markdown として描画している。MDX のカスタムコンポーネント（チャート埋め込み等）が要る段階で、
 * この1関数を next-mdx-remote の RSC エントリに差し替えれば呼び出し側は変わらない。
 *
 * 入力は自分たちが Git に置いた記事だけなので、サニタイズは掛けていない。
 * 外部からの投稿を受け付けるようになったら必ずここにサニタイズを入れる。
 */
export function renderMarkdown(source: string): string {
  return marked.parse(source, { async: false });
}
