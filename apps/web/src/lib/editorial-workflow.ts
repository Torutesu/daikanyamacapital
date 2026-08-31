import { Buffer } from "node:buffer";
import {
  hasSupabase,
  serviceClient,
  type EditorialArticle,
  type EditorialProfile,
  type EditorialRole,
  type EditorialSource,
} from "@dkc/db";
import { repurposeEditorialArticle } from "@dkc/social";
import { getSession, isAdmin } from "./session";

export const EDITORIAL_ROLES: EditorialRole[] = [
  "contributor", "translator", "editor", "managing_editor", "admin",
];

const ROLE_LEVEL: Record<EditorialRole, number> = {
  contributor: 1,
  translator: 1,
  editor: 2,
  managing_editor: 3,
  admin: 4,
};

export type EditorialActor = EditorialProfile & { email: string };

export function hasEditorialRole(role: EditorialRole, required: EditorialRole) {
  return ROLE_LEVEL[role] >= ROLE_LEVEL[required];
}

function emailSlug(email: string) {
  return email.split("@")[0]!.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "editor";
}

export async function getEditorialActor(): Promise<EditorialActor | null> {
  const session = await getSession();
  if (!hasSupabase) {
    return {
      user_id: session?.userId ?? "dev-editorial-user",
      email: session?.email ?? "editor@localhost",
      slug: "local-editor",
      display_name: "Local Managing Editor",
      role: "managing_editor",
      native_locale: "ja",
      working_locales: ["ja", "en"],
      timezone: "Asia/Tokyo",
      bio: "Local workflow preview",
      expertise: ["AI", "Editorial operations"],
      avatar_url: null,
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
  if (!session) return null;

  const db = serviceClient();
  const { data } = await db.from("editorial_profiles").select("*").eq("user_id", session.userId).maybeSingle();
  if (data?.status === "active") return { ...(data as EditorialProfile), email: session.email };

  // ADMIN_EMAILS の既存管理者だけは初回アクセス時に編集プロフィールを用意する。
  if (await isAdmin(session)) {
    const profile = {
      user_id: session.userId,
      slug: emailSlug(session.email),
      display_name: session.email.split("@")[0] ?? "Managing Editor",
      role: "admin" as const,
      native_locale: "ja",
      working_locales: ["ja", "en"],
      timezone: "Asia/Tokyo",
      status: "active" as const,
    };
    const { data: created, error } = await db.from("editorial_profiles").upsert(profile).select("*").single();
    if (error) throw new Error(error.message);
    return { ...(created as EditorialProfile), email: session.email };
  }
  return null;
}

export async function requireEditorialActor(required: EditorialRole = "contributor") {
  const actor = await getEditorialActor();
  if (!actor || !hasEditorialRole(actor.role, required)) throw new Error("editorial_forbidden");
  return actor;
}

export async function listEditorialArticles(actor: EditorialActor): Promise<EditorialArticle[]> {
  if (!hasSupabase) return previewArticles(actor);
  let query = serviceClient().from("editorial_articles").select("*").order("updated_at", { ascending: false });
  if (!hasEditorialRole(actor.role, "editor")) query = query.eq("author_id", actor.user_id);
  const { data, error } = await query.limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as EditorialArticle[];
}

export async function getEditorialArticle(id: string): Promise<EditorialArticle | null> {
  if (!hasSupabase) return previewArticles((await getEditorialActor())!)[0] ?? null;
  const { data } = await serviceClient().from("editorial_articles").select("*").eq("id", id).maybeSingle();
  return (data as EditorialArticle | null) ?? null;
}

export async function listEditorialProfiles(): Promise<EditorialProfile[]> {
  if (!hasSupabase) {
    const actor = await getEditorialActor();
    return actor ? [actor] : [];
  }
  const { data } = await serviceClient().from("editorial_profiles").select("*").order("display_name");
  return (data ?? []) as EditorialProfile[];
}

export async function getPublicEditorialProfile(slug: string): Promise<EditorialProfile | null> {
  if (!hasSupabase) return null;
  const { data } = await serviceClient()
    .from("editorial_profiles")
    .select("*")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();
  return (data as EditorialProfile | null) ?? null;
}

export function parseEditorialSources(raw: string): EditorialSource[] {
  return raw.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
    const [label, url] = line.split("|").map((part) => part.trim());
    if (!label || !url) throw new Error("sources_format");
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("sources_format");
    return { label, url: parsed.toString() };
  });
}

export function editorialSourcesText(sources: EditorialSource[]) {
  return sources.map((source) => `${source.label} | ${source.url}`).join("\n");
}

export function articlePublicUrl(article: Pick<EditorialArticle, "locale" | "slug">) {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://daikanyama-capital.vercel.app";
  return `${site.replace(/\/$/, "")}/${article.locale}/articles/${article.slug}`;
}

function publicationConfig() {
  const token = process.env.GITHUB_CONTENT_TOKEN;
  const repository = process.env.GITHUB_CONTENT_REPOSITORY;
  const branch = process.env.GITHUB_CONTENT_BRANCH ?? "main";
  if (!token || !repository || !/^[^/]+\/[^/]+$/.test(repository)) throw new Error("publication_not_configured");
  return { token, repository, branch };
}

function mdxFor(article: EditorialArticle, author: EditorialProfile, reviewer: EditorialProfile | null) {
  const frontmatter = {
    title: article.title,
    group: article.translation_group_id,
    publishedAt: (article.published_at ?? new Date().toISOString()).slice(0, 10),
    summary: article.summary,
    column: article.column_key,
    author: author.display_name,
    authorSlug: author.slug,
    reviewedBy: reviewer?.display_name,
    reviewerSlug: reviewer?.slug,
    methodology: article.methodology ?? undefined,
    sources: article.sources,
    access: article.access,
    tags: article.tags,
    syndication: {},
  };
  return `---\n${JSON.stringify(frontmatter, null, 2)}\n---\n\n${article.body_markdown.trim()}\n`;
}

export async function publishEditorialRecord(article: EditorialArticle, actor: EditorialActor) {
  if (!hasEditorialRole(actor.role, "managing_editor")) throw new Error("managing_editor_required");
  if (!hasSupabase) throw new Error("supabase_not_configured");
  if (!article.approved_by || !["approved", "scheduled"].includes(article.status)) throw new Error("article_not_approved");

  const db = serviceClient();
  const { data: authorData } = await db.from("editorial_profiles").select("*").eq("user_id", article.author_id).single();
  const { data: reviewerData } = await db.from("editorial_profiles").select("*").eq("user_id", article.approved_by).single();
  const author = authorData as EditorialProfile;
  const reviewer = reviewerData as EditorialProfile;
  const config = publicationConfig();
  const path = `content/${article.locale}/articles/${article.slug}.mdx`;
  const api = `https://api.github.com/repos/${config.repository}/contents/${path}`;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${config.token}`,
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
  const { data: claimed, error: claimError } = await db.from("editorial_articles")
    .update({ status: "publishing" })
    .eq("id", article.id)
    .in("status", ["approved", "scheduled"])
    .select("id")
    .maybeSingle();
  if (claimError || !claimed) throw new Error("publication_already_claimed");
  try {
    const existing = await fetch(`${api}?ref=${encodeURIComponent(config.branch)}`, { headers, cache: "no-store" });
    let sha: string | undefined;
    if (existing.ok) sha = String((await existing.json()).sha);
    else if (existing.status !== 404) throw new Error(`github_read_failed:${existing.status}`);

    const response = await fetch(api, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `publish(${article.locale}): ${article.title}`,
        content: Buffer.from(mdxFor({ ...article, published_at: new Date().toISOString() }, author, reviewer)).toString("base64"),
        branch: config.branch,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!response.ok) throw new Error(`github_publish_failed:${response.status}:${await response.text()}`);
    const result = await response.json() as { commit?: { sha?: string } };
    const publishedAt = new Date().toISOString();
    const publicUrl = articlePublicUrl(article);
    await db.from("editorial_articles").update({
      status: "published",
      published_at: publishedAt,
      published_commit_sha: result.commit?.sha ?? null,
      public_url: publicUrl,
      scheduled_for: null,
      updated_at: publishedAt,
    }).eq("id", article.id).eq("status", "publishing");
    await db.from("editorial_audit").insert({
      article_id: article.id, actor_id: actor.user_id, action: "publish",
      from_status: article.status, to_status: "published",
      detail: { commit_sha: result.commit?.sha ?? null, public_url: publicUrl },
    });
    await ensureSocialDrafts({ ...article, status: "published", published_at: publishedAt, public_url: publicUrl }, actor.user_id);
    return { publicUrl, commitSha: result.commit?.sha ?? null };
  } catch (error) {
    await db.from("editorial_articles").update({ status: article.status }).eq("id", article.id).eq("status", "publishing");
    throw error;
  }
}

export async function ensureSocialDrafts(article: EditorialArticle, actorId: string) {
  if (!hasSupabase) return 0;
  const db = serviceClient();
  const { count } = await db.from("social_posts")
    .select("id", { count: "exact", head: true })
    .eq("editorial_article_id", article.id)
    .neq("status", "skipped");
  if ((count ?? 0) > 0) return 0;
  const locale = article.locale.startsWith("ja") ? "ja" : "en";
  const highlights = article.body_markdown
    .split("\n")
    .map((line) => line.replace(/^[-*#\d.\s]+/, "").trim())
    .filter((line) => line.length >= 24 && line.length <= 180)
    .slice(0, 4);
  const drafts = repurposeEditorialArticle({
    articleId: article.id,
    articleSlug: article.slug,
    locale,
    title: article.title,
    summary: article.summary,
    highlights,
    url: article.public_url ?? articlePublicUrl(article),
    scheduledFrom: new Date(),
  }).map((draft) => ({ ...draft, created_by: actorId }));
  const { error } = await db.from("social_posts").insert(drafts);
  if (error) throw new Error(error.message);
  return drafts.length;
}

function previewArticles(actor: EditorialActor): EditorialArticle[] {
  const now = new Date().toISOString();
  return [{
    id: "preview-editorial-article",
    translation_group_id: "11111111-1111-4111-8111-111111111111",
    source_article_id: null,
    locale: "ja",
    slug: "multilingual-editorial-preview",
    title: "多言語チームで24時間回す編集フロー",
    summary: "書き手、翻訳者、編集者、編集長が同じ版と根拠を見ながら公開まで進めるための制作ログ。",
    audience: "多言語で記事を制作する編集責任者",
    reader_problem: "時差があるチームで版と承認状況が分からなくなる",
    core_claim: "言語版ごとに責任者を置き、公開判断だけを編集長へ集約する",
    evidence_plan: "版履歴、レビュー記録、公開監査ログ",
    conversion_goal: "community",
    body_markdown: "## 結論\n\n言語版ごとに責任者を分け、公開だけを編集長へ集約します。",
    column_key: "buildlog",
    access: "free",
    tags: ["editorial", "workflow"],
    sources: [{ label: "Editorial workflow", url: "https://daikanyama-capital.vercel.app/ja/editorial" }],
    methodology: "実際の制作工程を状態遷移へ落として検証。",
    status: "in_review",
    author_id: actor.user_id,
    assigned_editor_id: actor.user_id,
    current_version: 3,
    review_note: null,
    submitted_at: now,
    approved_at: null,
    approved_by: null,
    scheduled_for: null,
    published_at: null,
    published_commit_sha: null,
    public_url: null,
    created_at: now,
    updated_at: now,
  }];
}
