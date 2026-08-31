import Link from "next/link";
import { ArrowRight, CheckCircle, Clock, Compass, GlobeHemisphereWest, PenNib, Plus, UsersThree } from "@phosphor-icons/react/ssr";
import { hasSupabase } from "@dkc/db";
import {
  getEditorialActor,
  hasEditorialRole,
  listEditorialArticles,
  listEditorialProfiles,
} from "@/lib/editorial-workflow";
import { createEditorialArticle, upsertEditorialContributor } from "./actions";
import { EDITORIAL_TEMPLATES, getEditorialTemplate } from "@/lib/editorial-program";

export const dynamic = "force-dynamic";

const STATUS = {
  draft: "下書き",
  in_review: "レビュー中",
  changes_requested: "差し戻し",
  approved: "承認済み",
  scheduled: "公開予約",
  publishing: "公開処理中",
  published: "公開済み",
  archived: "アーカイブ",
} as const;

const NOTICE: Record<string, string> = {
  "database-required": "ローカルプレビューでは保存できません。Supabase接続後に同じ画面から永続化できます。",
  "writer-saved": "書き手アカウントと役割を保存しました。",
};

export default async function EditorialDashboard({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; template?: string }>;
}) {
  const actor = await getEditorialActor();
  const query = await searchParams;
  if (!actor) {
    return (
      <main className="editorial-shell editorial-access">
        <div className="eyebrow">DAIKANYAMA EDITORIAL OS</div>
        <h1>制作チーム用のサインインが必要です</h1>
        <p>一般会員と同じメールリンクで本人確認し、編集長が書き手の役割と言語を割り当てます。</p>
        <Link className="btn" href="/ja/signin?next=/admin/editorial">メールでサインイン<ArrowRight size={15} /></Link>
      </main>
    );
  }

  const [articles, profiles] = await Promise.all([listEditorialArticles(actor), listEditorialProfiles()]);
  const lanes = ["draft", "in_review", "changes_requested", "approved", "scheduled", "published"] as const;
  const notice = query.notice ? NOTICE[query.notice] : null;
  const selectedTemplate = getEditorialTemplate(query.template) ?? EDITORIAL_TEMPLATES[0]!;

  return (
    <main className="editorial-shell">
      <header className="editorial-topbar">
        <div>
          <div className="eyebrow">DAIKANYAMA EDITORIAL OS</div>
          <h1>制作デスク</h1>
          <p>{actor.display_name} · {actor.role} · {actor.timezone}</p>
        </div>
        <nav>
          <Link href="/admin/inquiries">相談問い合わせ</Link>
          <Link href="/admin">SNS投稿キュー</Link>
          <Link href="/ja">公開サイト</Link>
        </nav>
      </header>

      {notice && <p className="editorial-notice">{notice}</p>}
      {!hasSupabase && (
        <p className="editorial-notice editorial-notice--warn">
          現在はプレビューです。接続後は記事、版、レビュー、監査履歴がSupabaseへ保存されます。
        </p>
      )}

      <section className="editorial-pulse" aria-label="制作状況">
        <div><PenNib size={22} /><strong>{articles.filter((article) => article.status === "draft").length}</strong><span>執筆中</span></div>
        <div><UsersThree size={22} /><strong>{articles.filter((article) => article.status === "in_review").length}</strong><span>レビュー待ち</span></div>
        <div><CheckCircle size={22} /><strong>{articles.filter((article) => article.status === "approved").length}</strong><span>編集長判断待ち</span></div>
        <div><GlobeHemisphereWest size={22} /><strong>{new Set(articles.map((article) => article.locale)).size}</strong><span>制作言語</span></div>
      </section>

      <section className="editorial-program" aria-labelledby="editorial-program-title">
        <header>
          <div><div className="eyebrow">CONTENT PROGRAM</div><h2 id="editorial-program-title">何を書くかを、本文より先に決める</h2></div>
          <p>読者の判断、必要な証拠、読後の行動まで固定してから下書きを作ります。</p>
        </header>
        <div className="editorial-program__grid">
          {EDITORIAL_TEMPLATES.map((template) => (
            <article className={template.key === selectedTemplate.key ? "is-selected" : ""} key={template.key}>
              <div><span>{template.cadence.ja}</span><Compass size={17} /></div>
              <h3>{template.name.ja}</h3>
              <p>{template.promise.ja}</p>
              <dl><div><dt>読者</dt><dd>{template.audience.ja}</dd></div><div><dt>証拠</dt><dd>{template.evidencePlan.ja}</dd></div><div><dt>導線</dt><dd>{template.conversionGoal}</dd></div></dl>
              <Link href={`/admin/editorial?template=${template.key}#new-article`}>この型で企画を作る<ArrowRight size={14} /></Link>
            </article>
          ))}
        </div>
      </section>

      <details className="editorial-create" id="new-article" open={articles.length === 0 || Boolean(query.template)}>
        <summary><Plus size={16} />新しい記事／言語版を作る · {selectedTemplate.name.ja}</summary>
        <form action={createEditorialArticle} className="editorial-form-grid">
          <label><span>公開言語</span><select name="locale" defaultValue={actor.working_locales.includes("ja") ? "ja" : "en"}><option value="ja">日本語</option><option value="en">English</option></select></label>
          <label><span>URL slug</span><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="article-slug" /></label>
          <label className="wide"><span>タイトル</span><input name="title" required placeholder="読者が判断できる問いをタイトルにする" /></label>
          <label className="wide"><span>要約</span><textarea name="summary" required rows={2} placeholder={selectedTemplate.summaryPrompt.ja} /></label>
          <label><span>連載</span><select name="column_key" defaultValue={selectedTemplate.column}><option value="buildlog">Build Log</option><option value="watch">Watch</option><option value="practice">Practice</option><option value="essay">Essay</option></select></label>
          <label><span>公開範囲</span><select name="access"><option value="free">無料</option><option value="member">会員限定</option></select></label>
          <label><span>読後の主導線</span><select name="conversion_goal" defaultValue={selectedTemplate.conversionGoal}><option value="subscribe">無料登録</option><option value="product_trial">プロダクト体験</option><option value="consulting">コンサル相談</option><option value="community">コミュニティ</option><option value="none">導線なし</option></select></label>
          <label><span>担当編集者</span><select name="assigned_editor_id" defaultValue=""><option value="">未割当</option>{profiles.filter((p) => hasEditorialRole(p.role, "editor") && p.user_id !== actor.user_id).map((p) => <option value={p.user_id} key={p.user_id}>{p.display_name}</option>)}</select></label>
          <label><span>元記事（翻訳時）</span><select name="source_article_id" defaultValue=""><option value="">新規企画</option>{articles.map((article) => <option value={article.id} key={article.id}>{article.locale} · {article.title}</option>)}</select></label>
          <fieldset className="editorial-brief wide">
            <legend>企画ブリーフ</legend>
            <label><span>誰が読むか</span><textarea name="audience" required rows={2} defaultValue={selectedTemplate.audience.ja} /></label>
            <label><span>読者が判断できず困っていること</span><textarea name="reader_problem" required rows={2} defaultValue={selectedTemplate.readerProblem.ja} /></label>
            <label><span>この記事の中心主張</span><textarea name="core_claim" required rows={2} placeholder="この記事で証明することを一文で" /></label>
            <label><span>必要な証拠</span><textarea name="evidence_plan" required rows={2} defaultValue={selectedTemplate.evidencePlan.ja} /></label>
          </fieldset>
          <label className="wide"><span>タグ（カンマ区切り）</span><input name="tags" defaultValue={selectedTemplate.tags.join(", ")} /></label>
          <label className="wide"><span>本文 Markdown</span><textarea name="body_markdown" rows={18} defaultValue={selectedTemplate.bodyStarter.ja} /></label>
          <label className="wide"><span>制作・検証方法</span><textarea name="methodology" rows={2} /></label>
          <label className="wide"><span>一次情報（1行に 名前 | URL）</span><textarea name="sources" rows={3} placeholder="公式ドキュメント | https://example.com/docs" /></label>
          <button className="btn" type="submit">下書きを作る<ArrowRight size={15} /></button>
        </form>
      </details>

      <section className="editorial-board" aria-label="記事ワークフロー">
        {lanes.map((lane) => {
          const items = articles.filter((article) => article.status === lane);
          return (
            <div className="editorial-lane" key={lane}>
              <header><span>{STATUS[lane]}</span><b>{items.length}</b></header>
              {items.map((article) => (
                <Link href={`/admin/editorial/${article.id}`} className="editorial-card" key={article.id}>
                  <span className="editorial-card__locale">{article.locale}</span>
                  <h2>{article.title}</h2>
                  <p>{article.summary}</p>
                  <div><span>v{article.current_version}</span><time dateTime={article.updated_at}><Clock size={13} />{new Date(article.updated_at).toLocaleDateString("ja-JP")}</time></div>
                </Link>
              ))}
              {items.length === 0 && <p className="editorial-empty">該当なし</p>}
            </div>
          );
        })}
      </section>

      {hasEditorialRole(actor.role, "managing_editor") && (
        <details className="editorial-create editorial-team">
          <summary><UsersThree size={17} />書き手・翻訳者・編集者を追加／更新</summary>
          <p>先に本人が通常のサインインを一度行い、そのメールアドレスへ役割を割り当てます。</p>
          <form action={upsertEditorialContributor} className="editorial-form-grid">
            <label><span>メール</span><input type="email" name="email" required /></label>
            <label><span>公開名</span><input name="display_name" required /></label>
            <label><span>プロフィールslug</span><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
            <label><span>役割</span><select name="role"><option value="contributor">書き手</option><option value="translator">翻訳・ローカライズ</option><option value="editor">編集者</option>{hasEditorialRole(actor.role, "admin") && <><option value="managing_editor">編集長</option><option value="admin">管理者</option></>}</select></label>
            <label><span>母語</span><input name="native_locale" defaultValue="ja" /></label>
            <label><span>制作言語</span><input name="working_locales" defaultValue="ja,en" /></label>
            <label><span>タイムゾーン</span><input name="timezone" defaultValue="Asia/Tokyo" /></label>
            <label><span>専門領域</span><input name="expertise" placeholder="AI, finance, healthcare" /></label>
            <label className="wide"><span>公開プロフィール</span><textarea name="bio" rows={3} /></label>
            <button className="btn" type="submit">アカウントへ反映</button>
          </form>
        </details>
      )}
    </main>
  );
}
