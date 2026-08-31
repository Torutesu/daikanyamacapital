import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, PaperPlaneTilt, ShareNetwork } from "@phosphor-icons/react/ssr";
import { hasSupabase, serviceClient } from "@dkc/db";
import {
  editorialSourcesText,
  getEditorialActor,
  getEditorialArticle,
  hasEditorialRole,
  listEditorialProfiles,
} from "@/lib/editorial-workflow";
import {
  generateArticleSocialDrafts,
  publishEditorialArticle,
  reviewEditorialArticle,
  saveEditorialArticle,
  scheduleEditorialArticle,
  submitEditorialArticle,
} from "../actions";

export const dynamic = "force-dynamic";

const NOTICE: Record<string, string> = {
  created: "下書きを作成しました。",
  saved: "新しい版として保存しました。",
  submitted: "編集レビューへ提出しました。",
  approved: "独立レビューを完了し、編集長の公開判断へ送りました。",
  changes_requested: "修正依頼を返しました。",
  scheduled: "公開を予約しました。",
  published: "Gitへ反映し、公開後のSNS下書きを作成しました。",
  "social-exists": "この記事のSNS下書きはすでに存在します。",
};

export default async function EditorialArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const [{ id }, query, actor] = await Promise.all([params, searchParams, getEditorialActor()]);
  if (!actor) return <main className="editorial-shell"><p>制作権限がありません。</p></main>;
  const [article, profiles] = await Promise.all([getEditorialArticle(id), listEditorialProfiles()]);
  if (!article) notFound();
  if (article.author_id !== actor.user_id && !hasEditorialRole(actor.role, "editor")) notFound();

  const canEdit = ["draft", "changes_requested", "in_review"].includes(article.status)
    && (article.author_id === actor.user_id || hasEditorialRole(actor.role, "editor"));
  const canReview = article.status === "in_review" && article.author_id !== actor.user_id && hasEditorialRole(actor.role, "editor");
  const canPublish = ["approved", "scheduled"].includes(article.status) && hasEditorialRole(actor.role, "managing_editor");
  const notice = query.notice?.startsWith("social-created-")
    ? `${query.notice.replace("social-created-", "")}件のSNS下書きを作成しました。`
    : query.notice ? NOTICE[query.notice] : null;

  let versions: { version: number; change_summary: string | null; created_at: string; created_by: string }[] = [];
  let reviews: { decision: string; note: string; created_at: string; reviewer_id: string }[] = [];
  let audit: { action: string; from_status: string | null; to_status: string | null; at: string; actor_id: string | null }[] = [];
  if (hasSupabase) {
    const db = serviceClient();
    const [v, r, a] = await Promise.all([
      db.from("editorial_article_versions").select("version,change_summary,created_at,created_by").eq("article_id", id).order("version", { ascending: false }).limit(20),
      db.from("editorial_reviews").select("decision,note,created_at,reviewer_id").eq("article_id", id).order("created_at", { ascending: false }).limit(20),
      db.from("editorial_audit").select("action,from_status,to_status,at,actor_id").eq("article_id", id).order("at", { ascending: false }).limit(30),
    ]);
    versions = v.data ?? [];
    reviews = r.data ?? [];
    audit = a.data ?? [];
  }
  const name = (userId: string | null) => profiles.find((profile) => profile.user_id === userId)?.display_name ?? "System";

  return (
    <main className="editorial-shell editorial-document">
      <header className="editorial-document__head">
        <Link href="/admin/editorial"><ArrowLeft size={15} />制作デスク</Link>
        <div><span className={`editorial-status editorial-status--${article.status}`}>{article.status}</span><span>{article.locale}</span><span>v{article.current_version}</span></div>
      </header>
      {notice && <p className="editorial-notice">{notice}</p>}

      <div className="editorial-document__grid">
        <section className="editorial-document__main">
          <form action={saveEditorialArticle} className="editorial-editor">
            <input type="hidden" name="id" value={article.id} />
            <input type="hidden" name="current_version" value={article.current_version} />
            <label><span>タイトル</span><input name="title" defaultValue={article.title} readOnly={!canEdit} required /></label>
            <label><span>要約</span><textarea name="summary" defaultValue={article.summary} readOnly={!canEdit} rows={3} required /></label>
            <fieldset className="editorial-brief">
              <legend>企画ブリーフ</legend>
              <label><span>誰が読むか</span><textarea name="audience" defaultValue={article.audience} readOnly={!canEdit} rows={2} required /></label>
              <label><span>読者が判断できず困っていること</span><textarea name="reader_problem" defaultValue={article.reader_problem} readOnly={!canEdit} rows={2} required /></label>
              <label><span>この記事の中心主張</span><textarea name="core_claim" defaultValue={article.core_claim} readOnly={!canEdit} rows={2} required /></label>
              <label><span>必要な証拠</span><textarea name="evidence_plan" defaultValue={article.evidence_plan} readOnly={!canEdit} rows={2} required /></label>
              <label><span>読後の主導線</span><select name="conversion_goal" defaultValue={article.conversion_goal} disabled={!canEdit}><option value="subscribe">無料登録</option><option value="product_trial">プロダクト体験</option><option value="consulting">コンサル相談</option><option value="community">コミュニティ</option><option value="none">導線なし</option></select></label>
              {!canEdit && <input type="hidden" name="conversion_goal" value={article.conversion_goal} />}
            </fieldset>
            <label><span>本文 Markdown</span><textarea name="body_markdown" defaultValue={article.body_markdown} readOnly={!canEdit} rows={26} required spellCheck /></label>
            <label><span>制作・検証方法</span><textarea name="methodology" defaultValue={article.methodology ?? ""} readOnly={!canEdit} rows={3} /></label>
            <label><span>一次情報（1行に 名前 | URL）</span><textarea name="sources" defaultValue={editorialSourcesText(article.sources)} readOnly={!canEdit} rows={5} /></label>
            {canEdit && <div className="editorial-editor__save"><input name="change_summary" placeholder="今回の変更内容" /><button className="btn" type="submit">新しい版として保存</button></div>}
          </form>

          {(article.status === "draft" || article.status === "changes_requested") && (article.author_id === actor.user_id || hasEditorialRole(actor.role, "editor")) && (
            <form action={submitEditorialArticle} className="editorial-action-panel">
              <input type="hidden" name="id" value={article.id} />
              <div><PaperPlaneTilt size={24} /><div><h2>レビューへ提出</h2><p>企画ブリーフ、500文字以上の本文、要約、必要な根拠を確認してから提出します。</p></div></div>
              <label><span>担当編集者</span><select name="assigned_editor_id" defaultValue={article.assigned_editor_id ?? ""}><option value="">編集デスクで割り当て</option>{profiles.filter((p) => hasEditorialRole(p.role, "editor") && p.user_id !== article.author_id).map((p) => <option value={p.user_id} key={p.user_id}>{p.display_name}</option>)}</select></label>
              <button className="btn" type="submit">提出する</button>
            </form>
          )}

          {canReview && (
            <form action={reviewEditorialArticle} className="editorial-review-panel">
              <input type="hidden" name="id" value={article.id} />
              <h2>独立レビュー</h2>
              <p>書いた本人以外が、現在のv{article.current_version}を確認します。</p>
              <div className="editorial-checks">
                <label><input type="checkbox" name="facts" />数値・固有名詞・引用を再確認</label>
                <label><input type="checkbox" name="source_check" />一次情報を直接開いて確認</label>
                <label><input type="checkbox" name="language" />対象言語で自然かつ意味が一致</label>
                <label><input type="checkbox" name="rights" />画像・引用・個人情報の権利を確認</label>
                <label><input type="checkbox" name="seo" />タイトル・要約・見出しが内容と一致</label>
                <label><input type="checkbox" name="reader_value" />企画ブリーフの読者・主張・導線が本文と一致</label>
              </div>
              <label><span>レビューコメント</span><textarea name="review_note" rows={4} /></label>
              <div><button className="btn btn-ghost" name="decision" value="changes_requested" type="submit">修正を依頼</button><button className="btn" name="decision" value="approved" type="submit"><Check size={15} />承認する</button></div>
            </form>
          )}

          {canPublish && (
            <section className="editorial-publish-panel">
              <div><Check size={25} /><div><h2>編集長の公開判断</h2><p>{name(article.approved_by)}がv{article.current_version}を独立レビュー済み。公開するとGitへ正規記事を反映し、SNS下書きを生成します。</p></div></div>
              <div className="editorial-publish-panel__actions">
                {article.status === "approved" && <form action={scheduleEditorialArticle}><input type="hidden" name="id" value={article.id} /><select name="hours" defaultValue="24"><option value="1">1時間後</option><option value="6">6時間後</option><option value="24">24時間後</option><option value="72">3日後</option><option value="168">1週間後</option></select><button className="btn btn-ghost" type="submit"><Clock size={15} />公開予約</button></form>}
                <form action={publishEditorialArticle}><input type="hidden" name="id" value={article.id} /><button className="btn" type="submit">今すぐ公開<ArrowRightIcon /></button></form>
              </div>
            </section>
          )}

          {["approved", "scheduled", "published"].includes(article.status) && hasEditorialRole(actor.role, "editor") && (
            <form action={generateArticleSocialDrafts} className="editorial-social-panel">
              <input type="hidden" name="id" value={article.id} />
              <ShareNetwork size={24} /><div><h2>記事からSNS下書きを作る</h2><p>X、Instagram、TikTok、ニュースレターと言語別の転載面へ、事実を足さずに再構成します。</p></div>
              <button className="btn btn-ghost" type="submit">下書きを生成</button>
            </form>
          )}
        </section>

        <aside className="editorial-document__aside">
          <section><h2>責任者</h2><dl><div><dt>書き手</dt><dd>{name(article.author_id)}</dd></div><div><dt>担当編集</dt><dd>{name(article.assigned_editor_id)}</dd></div><div><dt>承認者</dt><dd>{name(article.approved_by)}</dd></div></dl></section>
          <section><h2>言語版</h2><p>{article.source_article_id ? "元記事から派生した独立言語版" : "企画の起点"}</p><code>{article.translation_group_id}</code></section>
          <section><h2>版履歴</h2>{versions.map((v) => <div className="editorial-history" key={v.version}><b>v{v.version}</b><span>{name(v.created_by)}</span><time>{new Date(v.created_at).toLocaleString("ja-JP")}</time><p>{v.change_summary || "変更メモなし"}</p></div>)}</section>
          <section><h2>レビュー</h2>{reviews.map((review, i) => <div className="editorial-history" key={`${review.created_at}-${i}`}><b>{review.decision}</b><span>{name(review.reviewer_id)}</span><p>{review.note || "コメントなし"}</p></div>)}{reviews.length === 0 && <p className="dim">まだありません。</p>}</section>
          <section><h2>監査ログ</h2>{audit.map((event, i) => <div className="editorial-audit" key={`${event.at}-${i}`}><time>{new Date(event.at).toLocaleString("ja-JP")}</time><b>{event.action}</b><span>{name(event.actor_id)}</span></div>)}{audit.length === 0 && <p className="dim">接続後に記録されます。</p>}</section>
        </aside>
      </div>
    </main>
  );
}

function ArrowRightIcon() {
  return <span aria-hidden>→</span>;
}
