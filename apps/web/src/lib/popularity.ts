import { hasSupabase, serviceClient } from "@dkc/db";

/**
 * 「人気」の並べ替え。
 *
 * 指標を持たないまま人気順を出すと、実際には新着順のものを人気順と偽ることになる。
 * events テーブルの閲覧数を使い、取れないときは呼び出し側で新着順に落とす。
 */
export async function viewCountsBySlug(): Promise<Map<string, number> | null> {
  if (!hasSupabase) return null;

  const { data } = await serviceClient()
    .from("events")
    .select("props")
    .in("name", ["paywall_hit", "article_view"])
    .limit(5000);

  if (!data) return null;

  const counts = new Map<string, number>();
  for (const row of data) {
    const slug = (row.props as { slug?: string } | null)?.slug;
    if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return counts;
}
