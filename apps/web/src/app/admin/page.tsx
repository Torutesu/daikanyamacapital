import { hasSupabase, serviceClient, type SocialPost } from "@dkc/db";
import { repurpose, resolveAdapter } from "@dkc/social";
import { campaignId, getWeeklyDataset } from "@/lib/weekly";
import { getSession, isAdmin } from "@/lib/session";
import { CopyButton } from "./copy-button";

export const dynamic = "force-dynamic";

/**
 * 投稿キューの管理画面。
 *
 * 自動投稿できるものは状態を眺めるだけ。できないもの（note / 審査前の IG・TikTok）は、
 * ここが実質の作業台になる。本文と素材をそのまま持ち出せることが唯一の要件。
 */
export default async function AdminPage() {
  const session = await getSession();
  if (!(await isAdmin(session))) {
    return (
      <main className="wrap">
        <h1>管理画面</h1>
        <p className="muted">
          権限がありません。ADMIN_EMAILS に自分のメールアドレスを追加してください。
        </p>
      </main>
    );
  }

  const posts = await loadQueue();

  return (
    <main className="wrap wrap-wide">
      <h1>投稿キュー</h1>
      {!hasSupabase && (
        <p className="muted">
          Supabase が未設定のため、今週ぶんの下書きをその場で生成して表示しています。
          設定すると social_posts テーブルの実データに切り替わります。
        </p>
      )}

      <div className="scroll-x">
        <table>
          <thead>
            <tr>
              <th>予定</th><th>面</th><th>言語</th><th>種類</th>
              <th>投稿方法</th><th>状態</th><th>本文</th><th></th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => {
              const auto = resolveAdapter(p.platform).canAutoPublish(p.platform);
              return (
                <tr key={p.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {new Date(p.scheduled_at).toLocaleString("ja-JP", {
                      timeZone: "Asia/Tokyo", month: "numeric", day: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </td>
                  <td>{p.platform}</td>
                  <td>{p.locale}</td>
                  <td>{p.variant}</td>
                  <td>{auto ? "自動" : "手動"}</td>
                  <td>{p.status}{p.error ? ` (${p.error.slice(0, 40)})` : ""}</td>
                  <td style={{ maxWidth: "28rem" }}>
                    <pre style={{ whiteSpace: "pre-wrap", margin: 0, fontSize: ".8rem" }}>
                      {p.body}
                    </pre>
                    {p.media.map((m) => (
                      <div key={m.url}>
                        <a href={m.url} target="_blank" rel="noreferrer">{m.aspect} の素材</a>
                      </div>
                    ))}
                  </td>
                  <td><CopyButton text={p.body} label="本文をコピー" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}

async function loadQueue(): Promise<SocialPost[]> {
  if (hasSupabase) {
    const { data } = await serviceClient()
      .from("social_posts")
      .select("*")
      .order("scheduled_at", { ascending: true })
      .limit(60);
    return (data ?? []) as SocialPost[];
  }

  const now = new Date();
  const campaign = campaignId(now);
  const data = await getWeeklyDataset(campaign);
  return repurpose({
    articleSlug: data.slug,
    title: data.title,
    summary: data.summary,
    items: data.items,
    unit: data.unit,
    url: {
      ja: `https://daikanyamacapital.com/ja/articles/${data.slug}`,
      en: `https://daikanyamacapital.com/en/articles/${data.slug}`,
    },
    media: [],
    weekOf: now,
    campaign,
  }).map((d, i) => ({
    ...d,
    id: `preview-${i}`,
    posted_at: null,
    external_id: null,
    external_url: null,
    error: null,
    attempts: 0,
  })) as SocialPost[];
}
