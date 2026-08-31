import type { Metadata } from "next";
import type { Locale } from "@dkc/content";

export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://daikanyama-capital.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "Daikanyama Capital";
export const DEFAULT_OG_IMAGE = "/editorial/automation-thesis-banner.png";

const ARTICLE_IMAGES: Record<string, string> = {
  "2026w34-build-log": "/editorial/feature-approval-workflow.png",
  "2026w34-ai-tool-price-watch": "/editorial/ai-tool-pricing.png",
  "2026w33-second-runtime": "/editorial/second-runtime.png",
  "2026w32-chart-pipeline": "/editorial/chart-pipeline.png",
  "2026w33-agent-success-rate": "/editorial/agent-success-rate.png",
};

export function articleImage(slug: string) {
  return ARTICLE_IMAGES[slug] ?? DEFAULT_OG_IMAGE;
}

export function localeAlternates(path = "") {
  const suffix = path ? `/${path.replace(/^\//, "")}` : "";
  return {
    ja: `/ja${suffix}`,
    en: `/en${suffix}`,
    "x-default": `/ja${suffix}`,
  };
}

export function pageMetadata({
  locale,
  path = "",
  title,
  description,
  image = DEFAULT_OG_IMAGE,
}: {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const suffix = path ? `/${path.replace(/^\//, "")}` : "";
  const canonical = `/${locale}${suffix}`;
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: localeAlternates(path),
      types: {
        "application/rss+xml": `/${locale}/feed.xml`,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: locale === "ja" ? "ja_JP" : "en_US",
      url: canonical,
      title,
      description,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function absoluteUrl(path: string) {
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
}
