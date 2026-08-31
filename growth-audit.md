# Daikanyama Capital — Growth Flow Audit

## Audit scope

Signed-out journey from the editorial homepage to plans, community value, Studio, and future hiring. Desktop state at 1440 × 1000, Japanese light mode.

## User goal and accessibility target

A first-time reader should understand what Daikanyama Capital publishes, what membership changes, what the community actually does, and whether they should join as an individual, a builder, a company, or a future contributor.

## Steps

1. **Homepage — healthy visual identity, unclear commercial bridge**
   - Evidence: `.codex/audit/2026-08-23-growth-flow/01-home.png`
   - Strength: distinctive editorial composition and strong article hierarchy.
   - Risk: the homepage moves from articles to products to Studio, but does not explain the membership/community loop between them.
   - Accessibility: visible controls and semantic article structure are sound; small metadata should be checked at 200% zoom.

2. **Pricing — understandable cards, excessive choice**
   - Evidence: `.codex/audit/2026-08-23-growth-flow/02-pricing.png`
   - Strength: transparent Free tier and a clear Member recommendation.
   - Risk: four plans mix reader membership, builder membership, and company procurement. All Access and Team ask for high annual commitments before showing enough proof. Every card repeats the same recommendation label.
   - Accessibility: the comparison table is semantic but requires horizontal scrolling on small screens; subscription forms need clear failure and unavailable-payment states.

3. **Studio — credible service, disconnected from editorial and recruiting**
   - Evidence: `.codex/audit/2026-08-23-growth-flow/03-studio.png`
   - Strength: outcome-first offer and concrete delivery stages.
   - Risk: the page sends buyers back to Team pricing even though custom implementation is a sales conversation. There is no path for contributors who want to help produce this work.
   - Accessibility: strong headings and links; image alt text and contact-state confirmation still require code/runtime verification.

## Highest-impact opportunities

1. Separate individual plans from company services: Free, Member, Builder; make Team/Studio a consultation lane.
2. Give community its own page with recurring rituals, expected contribution, boundaries, and a preview of a normal week.
3. Show the editorial operating system: a public question becomes a benchmark, a member session, and then a reusable product.
4. Add a credible careers page with role order, working principles, and a low-friction interest email.
5. Add homepage bridges to Membership, Editorial System, and Careers so the business model reads as one loop.

## Implemented outcome

- Pricing now presents Free, Member, and Builder as the individual progression and moves company work to a separate Studio consultation band.
- Community now has a dedicated page with weekly rituals, participation rules, and a concrete membership CTA.
- Editorial System and Careers routes make the production method and the collaborator pipeline visible.
- Homepage, drawer, launcher, footer, pricing, and Studio now connect the content → community → product → company loop.
- Post-fix browser QA covers Japanese and English, light and dark themes, 1440 px desktop, 390 px mobile, the mobile drawer, horizontal plan comparison, and runtime logs.

## Evidence limits

Screenshots establish hierarchy, copy, and visible navigation only. They do not prove full keyboard support, screen-reader output, checkout completion, email delivery, community operations, or WCAG conformance.
