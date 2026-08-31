"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hasSupabase, serviceClient, type EditorialArticle, type EditorialRole } from "@dkc/db";
import {
  EDITORIAL_ROLES,
  ensureSocialDrafts,
  getEditorialArticle,
  hasEditorialRole,
  parseEditorialSources,
  publishEditorialRecord,
  requireEditorialActor,
} from "@/lib/editorial-workflow";
import type { EditorialGoal } from "@/lib/editorial-program";

const DASHBOARD = "/admin/editorial";

function value(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function slug(value: string) {
  const normalized = value.toLowerCase().trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized)) throw new Error("invalid_slug");
  return normalized;
}

function conversionGoal(raw: string): EditorialGoal {
  const goals: EditorialGoal[] = ["subscribe", "product_trial", "consulting", "community", "none"];
  if (!goals.includes(raw as EditorialGoal)) throw new Error("invalid_conversion_goal");
  return raw as EditorialGoal;
}

function requireDatabase() {
  if (!hasSupabase) redirect(`${DASHBOARD}?notice=database-required`);
}

function done(path: string, notice: string): never {
  redirect(`${path}?notice=${encodeURIComponent(notice)}`);
}

export async function createEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor();
  const locale = value(formData, "locale") || actor.native_locale;
  if (!(["ja", "en"] as const).includes(locale as "ja" | "en")) throw new Error("invalid_locale");
  if (!actor.working_locales.includes(locale) && !hasEditorialRole(actor.role, "editor")) throw new Error("locale_forbidden");

  const sourceArticleId = value(formData, "source_article_id") || null;
  let translationGroupId: string | undefined;
  if (sourceArticleId) {
    const source = await getEditorialArticle(sourceArticleId);
    if (!source) throw new Error("source_not_found");
    translationGroupId = source.translation_group_id;
  }
  const article = {
    locale,
    slug: slug(value(formData, "slug")),
    title: value(formData, "title"),
    summary: value(formData, "summary"),
    audience: value(formData, "audience"),
    reader_problem: value(formData, "reader_problem"),
    core_claim: value(formData, "core_claim"),
    evidence_plan: value(formData, "evidence_plan"),
    conversion_goal: conversionGoal(value(formData, "conversion_goal") || "subscribe"),
    body_markdown: value(formData, "body_markdown"),
    column_key: value(formData, "column_key") || "essay",
    access: value(formData, "access") || "free",
    tags: value(formData, "tags").split(",").map((tag) => tag.trim()).filter(Boolean),
    sources: parseEditorialSources(value(formData, "sources")),
    methodology: value(formData, "methodology") || null,
    author_id: actor.user_id,
    assigned_editor_id: value(formData, "assigned_editor_id") || null,
    source_article_id: sourceArticleId,
    ...(translationGroupId ? { translation_group_id: translationGroupId } : {}),
  };
  if (!article.title || !article.summary) throw new Error("title_and_summary_required");

  const db = serviceClient();
  const { data, error } = await db.from("editorial_articles").insert(article).select("*").single();
  if (error) throw new Error(error.message);
  const created = data as EditorialArticle;
  await db.from("editorial_article_versions").insert({
    article_id: created.id,
    version: 1,
    title: created.title,
    summary: created.summary,
    body_markdown: created.body_markdown,
    methodology: created.methodology,
    sources: created.sources,
    brief_snapshot: {
      audience: created.audience,
      reader_problem: created.reader_problem,
      core_claim: created.core_claim,
      evidence_plan: created.evidence_plan,
      conversion_goal: created.conversion_goal,
    },
    change_summary: "Initial draft",
    created_by: actor.user_id,
  });
  await db.from("editorial_audit").insert({
    article_id: created.id, actor_id: actor.user_id, action: "create", to_status: "draft",
    detail: { locale: created.locale, source_article_id: sourceArticleId },
  });
  redirect(`${DASHBOARD}/${created.id}?notice=created`);
}

export async function saveEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor();
  const id = value(formData, "id");
  const sources = parseEditorialSources(value(formData, "sources"));
  const { error } = await serviceClient().rpc("editorial_save_article", {
    p_article_id: id,
    p_actor_id: actor.user_id,
    p_expected_version: Number(value(formData, "current_version")),
    p_title: value(formData, "title"),
    p_summary: value(formData, "summary"),
    p_audience: value(formData, "audience"),
    p_reader_problem: value(formData, "reader_problem"),
    p_core_claim: value(formData, "core_claim"),
    p_evidence_plan: value(formData, "evidence_plan"),
    p_conversion_goal: conversionGoal(value(formData, "conversion_goal")),
    p_body_markdown: value(formData, "body_markdown"),
    p_methodology: value(formData, "methodology"),
    p_sources: sources,
    p_change_summary: value(formData, "change_summary"),
  });
  if (error) throw new Error(error.message);
  revalidatePath(`${DASHBOARD}/${id}`);
  done(`${DASHBOARD}/${id}`, "saved");
}

export async function submitEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor();
  const id = value(formData, "id");
  const article = await getEditorialArticle(id);
  if (!article) throw new Error("article_not_found");
  const canSubmit = article.author_id === actor.user_id || hasEditorialRole(actor.role, "editor");
  if (!canSubmit || !["draft", "changes_requested"].includes(article.status)) throw new Error("submit_forbidden");
  if (article.body_markdown.trim().length < 500 || article.summary.trim().length < 40) throw new Error("article_incomplete");
  if (![article.audience, article.reader_problem, article.core_claim, article.evidence_plan].every((item) => item.trim().length >= 12)) {
    throw new Error("editorial_brief_incomplete");
  }
  if (["watch", "practice"].includes(article.column_key) && (!article.methodology || article.sources.length === 0)) {
    throw new Error("evidence_required");
  }
  const now = new Date().toISOString();
  const { error } = await serviceClient().from("editorial_articles").update({
    status: "in_review",
    submitted_at: now,
    assigned_editor_id: value(formData, "assigned_editor_id") || article.assigned_editor_id,
    review_note: null,
    updated_at: now,
  }).eq("id", id).in("status", ["draft", "changes_requested"]);
  if (error) throw new Error(error.message);
  await serviceClient().from("editorial_audit").insert({
    article_id: id, actor_id: actor.user_id, action: "submit_for_review",
    from_status: article.status, to_status: "in_review", detail: { version: article.current_version },
  });
  done(`${DASHBOARD}/${id}`, "submitted");
}

export async function reviewEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor("editor");
  const id = value(formData, "id");
  const article = await getEditorialArticle(id);
  if (!article || article.status !== "in_review") throw new Error("article_not_reviewable");
  if (article.author_id === actor.user_id) throw new Error("independent_review_required");
  const decision = value(formData, "decision") as "approved" | "changes_requested";
  if (!['approved', 'changes_requested'].includes(decision)) throw new Error("invalid_decision");
  const checklist = {
    facts: formData.get("facts") === "on",
    sources: formData.get("source_check") === "on",
    language: formData.get("language") === "on",
    rights: formData.get("rights") === "on",
    seo: formData.get("seo") === "on",
    reader_value: formData.get("reader_value") === "on",
  };
  if (decision === "approved" && Object.values(checklist).some((checked) => !checked)) throw new Error("checklist_incomplete");
  const note = value(formData, "review_note");
  if (decision === "changes_requested" && !note) throw new Error("review_note_required");
  const now = new Date().toISOString();
  const db = serviceClient();
  await db.from("editorial_reviews").insert({
    article_id: id,
    article_version: article.current_version,
    reviewer_id: actor.user_id,
    decision,
    note,
    checklist,
  });
  const { error } = await db.from("editorial_articles").update({
    status: decision,
    review_note: note || null,
    approved_at: decision === "approved" ? now : null,
    approved_by: decision === "approved" ? actor.user_id : null,
    updated_at: now,
  }).eq("id", id).eq("status", "in_review");
  if (error) throw new Error(error.message);
  await db.from("editorial_audit").insert({
    article_id: id, actor_id: actor.user_id, action: decision,
    from_status: "in_review", to_status: decision, detail: { version: article.current_version, checklist },
  });
  done(`${DASHBOARD}/${id}`, decision);
}

export async function scheduleEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor("managing_editor");
  const id = value(formData, "id");
  const article = await getEditorialArticle(id);
  if (!article || article.status !== "approved") throw new Error("article_not_approved");
  const hours = Math.max(1, Math.min(24 * 30, Number(value(formData, "hours") || 1)));
  const scheduledFor = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
  await serviceClient().from("editorial_articles").update({
    status: "scheduled", scheduled_for: scheduledFor, updated_at: new Date().toISOString(),
  }).eq("id", id).eq("status", "approved");
  await serviceClient().from("editorial_audit").insert({
    article_id: id, actor_id: actor.user_id, action: "schedule",
    from_status: "approved", to_status: "scheduled", detail: { scheduled_for: scheduledFor, timezone: actor.timezone },
  });
  done(`${DASHBOARD}/${id}`, "scheduled");
}

export async function publishEditorialArticle(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor("managing_editor");
  const id = value(formData, "id");
  const article = await getEditorialArticle(id);
  if (!article) throw new Error("article_not_found");
  await publishEditorialRecord(article, actor);
  revalidatePath(DASHBOARD);
  done(`${DASHBOARD}/${id}`, "published");
}

export async function generateArticleSocialDrafts(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor("editor");
  const id = value(formData, "id");
  const article = await getEditorialArticle(id);
  if (!article || !["approved", "scheduled", "published"].includes(article.status)) throw new Error("article_not_ready");
  const count = await ensureSocialDrafts(article, actor.user_id);
  done(`${DASHBOARD}/${id}`, count > 0 ? `social-created-${count}` : "social-exists");
}

export async function upsertEditorialContributor(formData: FormData): Promise<void> {
  requireDatabase();
  const actor = await requireEditorialActor("managing_editor");
  const email = value(formData, "email").toLowerCase();
  const role = value(formData, "role") as EditorialRole;
  if (!EDITORIAL_ROLES.includes(role)) throw new Error("invalid_role");
  if (!hasEditorialRole(actor.role, role)) throw new Error("role_escalation_forbidden");
  const db = serviceClient();
  const { data: user } = await db.from("app_users").select("id,email").eq("email", email).maybeSingle();
  if (!user) throw new Error("writer_must_sign_in_first");
  const workingLocales = value(formData, "working_locales").split(",").map((locale) => locale.trim()).filter(Boolean);
  const profile = {
    user_id: user.id,
    slug: slug(value(formData, "slug")),
    display_name: value(formData, "display_name"),
    role,
    native_locale: value(formData, "native_locale") || "ja",
    working_locales: workingLocales.length > 0 ? workingLocales : ["ja"],
    timezone: value(formData, "timezone") || "UTC",
    bio: value(formData, "bio") || null,
    expertise: value(formData, "expertise").split(",").map((item) => item.trim()).filter(Boolean),
    status: "active",
    updated_at: new Date().toISOString(),
  };
  const { error } = await db.from("editorial_profiles").upsert(profile);
  if (error) throw new Error(error.message);
  done(DASHBOARD, "writer-saved");
}
