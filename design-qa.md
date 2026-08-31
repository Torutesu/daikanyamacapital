# Design QA — Culture Pop homepage

## Evidence

- Source visual truth: `/Users/torutano/.codex/generated_images/01a02dd6-2df8-70e0-8499-078e47623cf6/exec-b7732613-673b-4315-9f9e-96fd83145779.png`.
- Browser-rendered implementation: `/tmp/daikanyama-pop-desktop-polished.png`.
- Full-view combined comparison: `/tmp/daikanyama-design-compare-polished.png`.
- Focused hero and lead-grid comparison: `/tmp/daikanyama-design-compare-polished-focus.png`.
- Responsive evidence: `/tmp/daikanyama-pop-mobile-final.png` and `/tmp/daikanyama-pop-mobile-dark.png`.
- Source pixels: 1487 × 1058. The source was normalized to 1440 × 1024 for comparison.
- Implementation pixels and CSS viewport: 1440 × 1024 at device scale factor 1. Mobile viewport: 390 × 844 at device scale factor 1.
- State: signed out; Japanese light for the primary comparison; Japanese dark and English rendering checked as alternate states.

## Findings

- No actionable P0, P1, or P2 issue remains.
- Fonts and typography: the final page keeps the serif wordmark but uses Zen Kaku Gothic New for the consumer-facing display headline and story hierarchy. The Japanese hero is deliberately locked to two meaningful lines on desktop and remains readable at 390 px. Body and metadata sizes preserve the source hierarchy without clipping.
- Spacing and layout rhythm: header, hero, three-column lead grid, recent-story rows, tool guide, and blue membership band follow the selected source proportions. The membership band enters the first desktop viewport. At 390 px, the hero becomes a clean copy-first stack and the page has no horizontal overflow (`scrollWidth = 390`).
- Colors and visual tokens: the light theme now uses cream paper, cobalt blue, coral, and lime. Dark mode retains the same accent identity while preserving contrast. Buttons use short, explicit transform/color transitions and tactile press feedback.
- Image quality and asset fidelity: the implementation uses real raster assets for the architectural hero collage, Culture × Tech seal, handwritten Tokyo Culture Pop note, editorial stories, and membership collage. All assets are sharp and use responsive Next Image sizing; no placeholder, handcrafted SVG, CSS drawing, or emoji substitutes remain.
- Copy and content: the real Japanese and English thesis, article titles, authors, dates, products, membership copy, and routes are retained. The selected concept showed four product tiles; the implementation intentionally shows the three products that actually exist instead of inventing a fourth.
- Interaction and accessibility: menu, search, locale rendering, theme switching, article links, tool links, sign-in/free-start CTA, and mobile launcher were exercised. Controls remain semantic, focusable, and at least 44 px where persistent interaction is required.

## Comparison history

- Pass 1 findings: P1 — the culture/membership band fell outside the first viewport because the hero and lead grid were too tall. P2 — the hero title fragmented across too many lines. P2 — vertical production-log cards and square recent-story thumbnails made the page denser than the selected concept.
- Pass 1 fixes: locked the hero headline to two semantic lines, reduced the hero and lead-grid vertical rhythm, changed the production-log column to compact media rows, and changed recent-story thumbnails to landscape crops.
- Pass 2 findings: P2 — the lead list still held the membership band below the viewport. P2 — the concept-defining Culture × Tech seal and handwritten lime note were missing.
- Pass 2 fixes: reduced recent-story row height, exposed the tool guide above the fold, and generated dedicated raster seal/note assets with the selected art direction.
- Pass 3 post-fix evidence: `/tmp/daikanyama-design-compare-polished.png` and `/tmp/daikanyama-design-compare-polished-focus.png`. The first viewport now matches the selected hierarchy, density, palette, and editorial-collage identity with no remaining P0/P1/P2 differences.

## Runtime checks

- Primary interactions tested: menu open/close, search open/close, light/dark switch, Japanese and English rendering, article/tool/free-start links present.
- Responsive checks: 1440 × 1024 desktop and 390 × 844 mobile; no horizontal overflow at either tested viewport.
- Console: a clean reload after the final changes produced no new errors or warnings.
- Static verification: `pnpm --filter @dkc/web typecheck` passed.
- Production verification: `pnpm --filter @dkc/web build` passed and generated all 44 static pages plus dynamic routes.

## Follow-up polish

- P3: a physical iPhone/Android touch pass and browser zoom at 200% remain useful release checks.
- P3: the three-item tool guide can expand when a fourth real product exists.

final result: passed
