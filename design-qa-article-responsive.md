# Design QA — Responsive article reading

## Evidence

- Source visual truth: `.codex/audit/2026-08-23-article-mobile/01-article-index-before.jpg` and `.codex/audit/2026-08-23-article-mobile/02-article-detail-before.jpg`.
- Browser-rendered implementation: `.codex/qa/2026-08-23-article-mobile/01-article-index-after.jpg` and `.codex/qa/2026-08-23-article-mobile/02-article-detail-after.jpg`.
- Full-view combined comparison: `.codex/qa/2026-08-23-article-mobile/compare-index-full.jpg` and `compare-detail-full.jpg`.
- Focused combined comparison: `.codex/qa/2026-08-23-article-mobile/compare-index-top.jpg` and `compare-detail-top.jpg`.
- Additional states: `03-article-detail-desktop.jpg`, `04-article-detail-tablet.jpg`, `05-article-detail-en-mobile.jpg`, and `06-article-detail-dark-mobile.jpg` in the same QA folder.
- Primary viewport: 390 × 844 CSS px, device scale factor 1. Source and implementation screenshots are both 390 px wide and were put side by side without density scaling. Full-view boards use paper-color padding only to equalize different page heights.
- Additional viewports: 768 × 1024 and 1440 × 1000 CSS px, device scale factor 1.
- State: signed out; Japanese light for primary comparison, English light and English dark for alternate-state checks.

## Findings

- No actionable P0, P1, or P2 issue remains.
- Fonts and typography: the Shippori Mincho hierarchy is retained. Japanese mobile headings now wrap in four meaningful lines instead of many short fragments; English uses a smaller optical mobile scale. Body text measures 328 px at 390 px viewport, with 16.4 px size and 2.05 line height.
- Spacing and layout: the index keeps one feature card and turns subsequent cards into compact media rows. Article sections use a single column at 900 px and below, while wide screens retain the established heading/body split. No tested viewport has horizontal page overflow.
- Colors and tokens: paper, ink, rules, surface, and accent tokens remain unchanged and preserve the existing editorial identity in both themes.
- Image quality: the existing editorial assets remain real raster images, sharp at 390 and 1440 px, with responsive 16:9 and square crops. No placeholder or CSS-drawn asset was added.
- Copy and content: date, localized reading time, author, access state, summary, article actions, contents, sections, and related stories remain coherent in Japanese and English.
- Icons: the blank avatar and handcrafted inline action SVGs were replaced with consistent Phosphor icons.
- Interaction and accessibility: contents links, back navigation, action buttons, section anchors, timestamps, and related cards are semantic. The contents interaction lands the target section 80 px from the top. Controls maintain at least 44 px touch height and visible focus styles.

## Comparison history

- Pass 1 P2: the article index made every image full width, reducing scan speed. P2: the detail title fragmented into many short lines and lacked visual context. P2: related stories used an inline three-column grid that would become cramped with three items. P2: the blank avatar and inline SVG action marks looked unfinished.
- Fix: featured-first article index, compact subsequent rows, responsive summaries and reading times; redesigned article header with hero image and localized metadata; semantic contents; responsive body/table/code/image rules; one-column related rows; Phosphor icons.
- Pass 2 evidence: combined before/after boards listed above. Index height falls from 2515 px to 2000 px, Japanese title falls to four lines, the hero enters the first reading screen, and mobile/tablet/desktop `scrollWidth` equals `clientWidth`.

## Runtime checks

- Primary interactions: article navigation, in-page contents, locale rendering, and light/dark theme switching.
- Console: a clean reload after the final changes produced no new errors or warnings.
- Build checks: typecheck and production build are recorded in the task handoff.

## Follow-up polish

- P3: real author portraits can replace the editorial user icon when approved portrait assets become available.
- P3: browser zoom at 200% and a physical screen-reader pass remain useful release checks.

final result: passed
