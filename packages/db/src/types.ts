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
