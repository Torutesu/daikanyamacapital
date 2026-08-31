# Daikanyama Capital — Article Mobile Audit

## Scope

Signed-out article discovery and reading flow at 390 × 844 CSS px in Japanese light mode, followed by responsive checks at 768 × 1024 and 1440 × 1000, plus English and dark-mode checks.

## Steps

1. **Article index — improved from image-heavy to scannable**
   - Before: `.codex/audit/2026-08-23-article-mobile/01-article-index-before.jpg`
   - After: `.codex/qa/2026-08-23-article-mobile/01-article-index-after.jpg`
   - Health: healthy after changes.
   - The first story remains visual and prominent. Later stories use compact square thumbnails, summaries, author, and reading time, reducing the full page from 2515 px to 2000 px without removing information.

2. **Article header — improved hierarchy and first-screen context**
   - Before: `.codex/audit/2026-08-23-article-mobile/02-article-detail-before.jpg`
   - After: `.codex/qa/2026-08-23-article-mobile/02-article-detail-after.jpg`
   - Health: healthy after changes.
   - The Japanese title drops from roughly eight short lines to four readable lines. Back navigation, a real author icon, localized reading time, access state, and a responsive 16:9 hero image now establish context before the body.

3. **Reading flow — improved navigation and text resilience**
   - Evidence: `.codex/qa/2026-08-23-article-mobile/02-article-detail-after.jpg`
   - Health: healthy after changes.
   - A semantic in-page contents list moves each section to an 80 px offset. Paragraphs use a 328 px mobile reading measure, 16.4 px body size, and 2.05 line height. Lists, quotes, code, tables, images, and long links have responsive handling.

4. **Related reading — fixed responsive risk**
   - Evidence: `.codex/qa/2026-08-23-article-mobile/02-article-detail-after.jpg`
   - Health: healthy after changes.
   - The previous inline three-column grid could become too narrow when three recommendations existed. It now changes to compact one-column rows on mobile and three columns only on wide screens.

5. **Alternate states — healthy**
   - Tablet: `.codex/qa/2026-08-23-article-mobile/04-article-detail-tablet.jpg`
   - English: `.codex/qa/2026-08-23-article-mobile/05-article-detail-en-mobile.jpg`
   - Dark: `.codex/qa/2026-08-23-article-mobile/06-article-detail-dark-mobile.jpg`
   - Health: healthy.
   - No page-level horizontal overflow at 390, 768, or 1440 px. English headings use a slightly smaller mobile optical scale. Existing color tokens preserve contrast in light and dark modes.

## Accessibility notes

- Article navigation, contents, timestamps, sections, action buttons, and related cards have semantic elements and visible focus treatment.
- Touch actions are at least 44 px high.
- The contents links were interaction-tested; the selected section lands 80 px below the top edge.
- Screenshots and DOM inspection do not prove screen-reader announcement quality, full keyboard traversal, browser zoom at 200%, or checkout/paywall completion.
