import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { renderRankingSet } from "@dkc/charts";
import { hasSupabase, serviceClient } from "@dkc/db";
import { jst, repurpose } from "@dkc/social";
import { buildLogBody, campaignId, getWeeklyBuildLog, getWeeklyWatch } from "@/lib/weekly";
import { notifyPendingApproval } from "@/lib/notify";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/**
 * 週次パイプライン（05-architecture.md 6）。
 *   データ抽出 → 図の生成（比率 × 言語） → 下書き生成 → 人のレビュー → 配信
 *
 * ここで作るのは status='draft' まで。人が管理画面で確認して queued にした時だけ配信される。
 * 数字を人が見ないまま外に出る経路は作らない。
 */
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const now = new Date();
  const campaign = campaignId(now);
  const data = await getWeeklyWatch(campaign);
  const log = await getWeeklyBuildLog(campaign);

  // 図は「データ＋言語別ラベル」から毎回生成する。PNG を焼き込まない。
  const media: { aspect: string; url: string }[] = [];
  for (const locale of ["ja", "en"] as const) {
    const set = renderRankingSet({
      title: data.title[locale],
      subtitle: data.subtitle[locale],
      source: data.source,
      rows: data.items,
      unit: data.unit,
      locale,
    });
    for (const { aspect, svg } of set) {
      const name = `${data.slug}-${locale}-${aspect.replace(":", "x")}.svg`;
      const url = await storeAsset(name, svg);
      if (locale === "ja") media.push({ aspect, url });
    }
  }

  const drafts = repurpose({
    articleSlug: data.slug,
    title: data.title,
    summary: data.summary,
    items: data.items,
    unit: data.unit,
    url: {
      ja: `https://daikanyamacapital.com/ja/articles/${data.slug}`,
      en: `https://daikanyamacapital.com/en/articles/${data.slug}`,
    },
    media,
    weekOf: now,
    campaign,
  });

  // 床A: 制作ログ。ランキングではないので図は付けず、文章の面にだけ流す
  const logDrafts = (["newsletter", "x", "note"] as const).map((platform, i) => ({
    article_slug: log.slug,
    platform,
    locale: "ja" as const,
    variant: "buildlog",
    body: buildLogBody(log, "ja"),
    media: [],
    scheduled_at: jst(now, 5, 8 + i).toISOString(),   // 金曜の朝から順に
    status: "draft" as const,
  }));

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;

  if (hasSupabase) {
    const { data: inserted } = await serviceClient()
      .from("social_posts").insert([...drafts, ...logDrafts]).select("id, platform, locale, variant, scheduled_at, body");
    // 生成しただけでは何も起きない。人が承認して初めて動き出す
    await notifyPendingApproval(baseUrl, inserted ?? []);
  } else {
    console.info(`[weekly] ${drafts.length + logDrafts.length} drafts generated (Supabase 未設定のため保存はスキップ)`);
    await notifyPendingApproval(baseUrl, [...drafts, ...logDrafts].map((d, i) => ({ ...d, id: `preview-${i}` })));
  }

  return NextResponse.json({ campaign, charts: media.length * 2, drafts: drafts.length + logDrafts.length });
}

/** Supabase Storage があればそちら、無ければ public/generated に落とす */
async function storeAsset(name: string, svg: string): Promise<string> {
  if (hasSupabase) {
    const { error } = await serviceClient()
      .storage.from("charts")
      .upload(name, new Blob([svg], { type: "image/svg+xml" }), { upsert: true });
    if (error) console.warn("[weekly] upload failed", error.message);
    const { data } = serviceClient().storage.from("charts").getPublicUrl(name);
    return data.publicUrl;
  }
  const dir = join(process.cwd(), "public", "generated");
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, name), svg, "utf8");
  return `/generated/${name}`;
}
