export type SocialPlatform =
  | "x" | "instagram" | "tiktok" | "youtube" | "note" | "substack" | "newsletter";

export type PostStatus = "draft" | "queued" | "posted" | "failed" | "skipped";

export type SocialPost = {
  id: string;
  article_slug: string | null;
  platform: SocialPlatform;
  locale: "ja" | "en";
  variant: string | null;
  body: string;
  media: { kind: "image" | "video"; url: string; aspect: string }[];
  scheduled_at: string;
  status: PostStatus;
  posted_at: string | null;
  external_id: string | null;
  external_url: string | null;
  error: string | null;
  attempts: number;
  editorial_article_id?: string | null;
  created_by?: string | null;
};

export type EditorialRole = "contributor" | "translator" | "editor" | "managing_editor" | "admin";
export type EditorialStatus =
  | "draft" | "in_review" | "changes_requested" | "approved"
  | "scheduled" | "publishing" | "published" | "archived";

export type EditorialProfile = {
  user_id: string;
  slug: string;
  display_name: string;
  role: EditorialRole;
  native_locale: string;
  working_locales: string[];
  timezone: string;
  bio: string | null;
  expertise: string[];
  avatar_url: string | null;
  status: "invited" | "active" | "suspended";
  created_at: string;
  updated_at: string;
};

export type EditorialSource = { label: string; url: string };

export type EditorialArticle = {
  id: string;
  translation_group_id: string;
  source_article_id: string | null;
  locale: string;
  slug: string;
  title: string;
  summary: string;
  audience: string;
  reader_problem: string;
  core_claim: string;
  evidence_plan: string;
  conversion_goal: "subscribe" | "product_trial" | "consulting" | "community" | "none";
  body_markdown: string;
  column_key: "buildlog" | "watch" | "practice" | "essay";
  access: "free" | "member";
  tags: string[];
  sources: EditorialSource[];
  methodology: string | null;
  status: EditorialStatus;
  author_id: string;
  assigned_editor_id: string | null;
  current_version: number;
  review_note: string | null;
  submitted_at: string | null;
  approved_at: string | null;
  approved_by: string | null;
  scheduled_for: string | null;
  published_at: string | null;
  published_commit_sha: string | null;
  public_url: string | null;
  created_at: string;
  updated_at: string;
};

export type ConsultingInquiry = {
  id: string;
  user_id: string | null;
  locale: "ja" | "en";
  name: string;
  email: string;
  company: string;
  workflow: string;
  problem: string;
  timing: string;
  source_path: string | null;
  status: "new" | "contacted" | "qualified" | "closed" | "spam";
  created_at: string;
  updated_at: string;
};

export type MemberOnboarding = {
  user_id: string;
  goal: "measure" | "publish" | "operate";
  recommended_product: "signal-watch" | "chart-press" | "agent-ledger";
  completed_products: string[];
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type SavedArticle = {
  user_id: string;
  article_slug: string;
  locale: "ja" | "en";
  saved_at: string;
};

export type AnalyticsEvent = {
  name: string;
  userId?: string | null;
  anonId?: string | null;
  locale?: string | null;
  src?: string | null;
  campaign?: string | null;
  props?: Record<string, unknown>;
};
