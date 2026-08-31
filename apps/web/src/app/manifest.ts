import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daikanyama Capital",
    short_name: "DKC",
    description: "Evidence-led reporting, products, and AI implementation support.",
    start_url: "/ja",
    display: "standalone",
    background_color: "#10100f",
    theme_color: "#10100f",
    lang: "ja",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
