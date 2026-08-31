import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/admin/", "/api/", "/auth/",
  "/ja/account/", "/en/account/", "/ja/signin", "/en/signin",
  "/ja/saved", "/en/saved", "/ja/welcome", "/en/welcome", "/ja/workspace", "/en/workspace",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "ChatGPT-User", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "Claude-SearchBot", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "Claude-User", allow: "/", disallow: PRIVATE_PATHS },
      { userAgent: "GPTBot", disallow: "/" },
      { userAgent: "ClaudeBot", disallow: "/" },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
