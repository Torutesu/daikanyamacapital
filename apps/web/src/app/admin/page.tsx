import { hasSupabase, serviceClient, type SocialPost } from "@dkc/db";
import { repurpose, resolveAdapter } from "@dkc/social";
import { campaignId, getWeeklyWatch } from "@/lib/weekly";
import { getSession, isAdmin } from "@/lib/session";
import { CopyButton } from "./copy-button";
import { approveAll, approvePost, skipPost } from "./actions";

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
  const pending = posts.filter((p) => p.status === "draft").length;

  return (
    <main className="wrap wrap-wide">
      <div style={{ display: "flex", alignItems: "baseline", gap: "1.2rem" }}>
        <h1 style={{ margin: 0 }}>投稿キュー</h1>
        <a href="/admin/editorial" className="muted" style={{ fontSize: ".82rem" }}>制作デスクへ</a>
        <a href="/admin/inquiries" className="muted" style={{ fontSize: ".82rem" }}>相談問い合わせへ</a>
        <a href="/admin/members" className="muted" style={{ fontSize: ".82rem" }}>会員管理へ</a>
      </div>
      <p className="muted">
        承認待ち <strong>{pending}</strong> 件。承認するまで、どの経路からも外には出ません。
      </p>
      {pending > 0 && hasSupabase && (
        <form action={approveAll} style={{ margin: "1rem 0" }}>
          <button className="btn" type="submit">まとめて承認（{pending} 件）</button>
        </form>
      )}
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
              <th>投稿方法</th><th>状態</th><th>本文</th><th>操作</th>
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
                  <td style={{ whiteSpace: "nowrap" }}>
                    <CopyButton text={p.body} label="本文をコピー" />
                    {p.status === "draft" && hasSupabase && (
                      <>
                        <form action={approvePost} style={{ display: "inline", marginLeft: ".4rem" }}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="btn" type="submit"
                            style={{ padding: ".35rem .7rem", fontSize: ".8rem" }}>承認</button>
                        </form>
                        <form action={skipPost} style={{ display: "inline", marginLeft: ".4rem" }}>
                          <input type="hidden" name="id" value={p.id} />
                          <button type="submit" className="btn"
                            style={{ padding: ".35rem .7rem", fontSize: ".8rem",
                                     background: "transparent", color: "var(--ink-2)",
                                     border: "1px solid var(--line)" }}>見送る</button>
                        </form>
                      </>
                    )}
                  </td>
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
  const data = await getWeeklyWatch(campaign);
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
