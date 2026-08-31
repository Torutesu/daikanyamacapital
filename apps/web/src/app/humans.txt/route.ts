import { absoluteUrl } from "@/lib/seo";

export function GET() {
  return new Response([
    "/* TEAM */",
    "Editorial: Daikanyama Capital Editorial",
    "Location: Daikanyama, Tokyo, Japan",
    "Contact: hello@daikanyamacapital.com",
    "",
    "/* ACCOUNTABILITY */",
    "People determine the editorial question, verify claims and figures, make the final publication decision, and own corrections.",
    "AI may assist with transcription, translation, code, and formatting; it is not presented as the accountable author.",
    "",
    "/* MORE */",
    `About: ${absoluteUrl("/en/about")}`,
    `Editorial policy: ${absoluteUrl("/en/editorial")}`,
    "",
  ].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=86400", "X-Robots-Tag": "noindex" } });
}
