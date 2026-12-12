# Feature Specification: Oralyn Website Quality and Frontend Architecture Audit

**Feature Branch**: `spec/oralyn-website-audit-20261213`  
**Created**: 2026-12-13  
**Status**: Approved — marketing-only scope (2026-12-13)
**Input**: Audit oralyn.co.in and its codebase across brand/logo integrity, layout/media, design-system discipline, UX/accessibility/responsive quality; follow Spec Kit phases and do not implement before approval.

## 1. Scope and Baseline

### In scope
- Public marketing website: homepage, Patient, Doctor, Assistant, Founders, and linked public service pages.
- Public portal entry links and handoff behavior.
- Frontend source/build configuration for those surfaces.
- Target architecture requested by the user: Next.js App Router, Tailwind CSS, centralized design tokens, and next/font.
- Desktop, tablet, and mobile visual/interaction regression tests.

### Protected / out of scope
- Mobile applications and unrelated backend services.
- Authentication providers, OAuth callbacks, production secrets, database schemas/configuration, payment flows, Android package IDs, release signing.
- Replacing or modifying original logo files.
- Rewriting the authenticated Vite portal unless separately approved. Its existing handoffs and integrations remain regression-tested.

### Architecture finding
The live marketing site is currently a static multi-page HTML/CSS site in `temporary-sites/oralyn/`, not a Next.js App Router application. The separate browser portal in `desktop/` is React 18 + Vite. The Plan phase must define a safe Next.js migration boundary. Default safe scope: migrate the marketing site only, preserve the Vite portal and existing backend/auth integrations.

### Live audit evidence (2026-12-13)
- `https://www.oralyn.co.in/`, `patient.html`, `doctor.html`, `assistant.html`, and `founders.html` returned HTTP 200.
- Browser samples at desktop 1366px and mobile 390px found no horizontal overflow on those five pages and no uncaught page-level JavaScript errors.
- Homepage logo source is 377×125; desktop rendered sample was 220×73, preserving the source ratio. Role subpage logos rendered around 145×52 and need exact element/asset ratio review; source asset must remain unchanged.
- Homepage Patient and Assistant role-card external images failed in the browser sample (naturalWidth 0). Doctor image loaded. This is a production reliability issue: essential imagery must not depend on unverified third-party hosts.
- Homepage product-preview screenshots are hidden by the latest live CSS deployment, while accompanying copy still promises “real” application interface previews. Resolve with verified local screenshots or intentional CSS preview panels and truthful copy.
- Mobile homepage contains sampled text at 8–11.5px, including some CTA/capability/card text. Review legibility and hierarchy; retain small eyebrow labels only when non-essential and readable.
- Homepage contains 892 matches for color literals, pixel/rem values, !important, media queries and imports in one HTML file. Multiple :root token declarations redefine palette values. This indicates accumulated CSS overrides and conflicting design tokens.
- Google Fonts are loaded through a remote stylesheet; this is not next/font.
- Audit of nested service pages, every internal/external link, form submission, full contrast matrix, keyboard navigation and portal authentication is not yet complete and must be included in the approved test plan.
- Some lazy-loaded images had not completed at the initial snapshot; that alone is not classified as broken. Deterministic scroll/network checks are required before final classification.

## 2. Prioritized Findings

### Critical
- **C-01 — Unreliable third-party role imagery.** Patient and Assistant homepage images failed to resolve in the live browser sample. Replace with approved local assets or deliberate CSS preview panels; provide fallbacks.
- **C-02 — Architecture/deployment boundary.** Live site is static HTML/CSS and browser portal is Vite/React, not Next.js. A Next.js migration without route ownership, URL compatibility, deployment and rollback design risks breaking live pages and portal handoffs.
- **C-03 — Production continuity.** Preserve domain routing, auth/OAuth, API origins, database configuration, secrets, payment integrations, Android package IDs and signing. Require pre/post migration inventory and smoke tests.

### High
- **H-01 — Conflicting design tokens and CSS cascade.** Multiple :root declarations and extensive accumulated inline CSS/!important overrides prevent a single source of truth.
- **H-02 — Product-preview mismatch.** Copy claims real app previews while current styling hides the preview images. Restore validated local screenshots or design CSS preview panels and align the copy.
- **H-03 — Typography delivery.** Replace remote Google Fonts stylesheet dependency with next/font in the Next.js target and establish clear type tokens/fallbacks.
- **H-04 — Mobile text and CTA hierarchy.** Review 8–11.5px sampled mobile text; make essential copy/actions readable and touch-friendly.
- **H-05 — Logo placement and natural ratio.** Audit header/hero/footer/subpage placements for aspect ratio, clear space, contrast and legibility. Fix CSS only; never alter source files.
- **H-06 — Accessibility evidence gap.** Explicitly verify WCAG 2.2 AA contrast, keyboard/focus, semantic landmarks, accessible names, labels, touch targets, reduced motion and form states.

### Medium
- **M-01 — Responsive normalization.** Consolidate repeated overrides into shared components/breakpoints; test 360, 390, 768, 1024 and 1366px.
- **M-02 — Local media policy.** Standardize approved asset paths, intrinsic dimensions, aspect ratios, object-fit, loading priority, alt text and fallbacks.
- **M-03 — Shared component patterns.** Normalize navigation, headers/footers, CTA, cards, grids and section spacing across public pages.
- **M-04 — Browser regression suite.** Add route/link, image, overflow, console, keyboard, accessibility and screenshot tests.
- **M-05 — Semantic/maintenance cleanup.** Reduce inline style accumulation and duplicate overrides; verify heading order and semantic HTML.

## 3. User Scenarios & Testing

### User Story 1 — Trustworthy brand and media (Priority: P1)
A visitor needs the original Oralyn logo and all visible role/product media to load correctly without distortion.
**Independent Test**: Visit every public page at supported viewports; inspect all visible images, aspect ratios, alt text and fallbacks.
**Acceptance Scenarios**:
1. Given homepage role cards, when rendered, then each visual is an approved local asset or intentional CSS panel; no essential visual depends on an unverified external host.
2. Given any logo placement, when rendered, then the original file checksum is unchanged, the natural aspect ratio is preserved, and contrast/clear space are adequate.
3. Given product-preview copy, when the section is viewed, then the displayed media and wording agree.

### User Story 2 — Responsive layout integrity (Priority: P1)
A visitor needs text, images, cards, navigation and CTAs to remain readable and aligned on phone, tablet and desktop.
**Independent Test**: Browser test at 360, 390, 768, 1024 and 1366px with bounding-box and screenshot checks.
**Acceptance Scenarios**:
1. At every target viewport, document width does not exceed viewport width and no visible content overlaps or clips.
2. Cards in the same grid row align consistently and their CTAs remain visible/reachable.
3. Images retain intentional aspect ratio and crop/contain behavior as containers resize.

### User Story 3 — Consistent design system (Priority: P1)
A maintainer needs one authoritative token system for color, type, spacing, radius and elevation.
**Independent Test**: Inspect Tailwind theme/build output and static checks for duplicate token declarations and routine arbitrary values.
**Acceptance Scenarios**:
1. Shared components use semantic tokens or documented exceptions.
2. Next.js target uses next/font with fallbacks and no blocking remote font stylesheet.
3. Routine Tailwind components contain no arbitrary color/spacing/type values unless documented and approved.

### User Story 4 — Accessible interactions (Priority: P1)
Visitors using keyboard, touch or assistive technology need understandable, operable controls.
**Independent Test**: Keyboard-only traversal and automated contrast/accessibility checks on all public pages.
**Acceptance Scenarios**:
1. Every interactive element has an accessible name and visible keyboard focus.
2. Applicable text and UI contrast meet WCAG 2.2 AA.
3. Mobile CTAs meet 44×44 CSS pixel touch target guidance and are not obscured/clipped.

### User Story 5 — Safe architecture migration (Priority: P1)
The owner needs modernization without breaking existing URLs, portals, authentication, APIs or data integrations.
**Independent Test**: Compare route/environment inventories, test redirects and portal handoffs, then verify live domain and integration smoke tests.
**Acceptance Scenarios**:
1. Every approved current URL resolves directly or through a tested permanent redirect to equivalent content.
2. Existing production auth/API/domain/database settings remain unchanged and portal smoke tests pass.
3. Failed verification can roll back to the previous known-good frontend release without database/auth mutation.

## 4. Functional Requirements
- **FR-001**: Preserve original logo files unchanged; render without distortion, cropping or insufficient contrast.
- **FR-002**: Replace failed/unverified external role-card imagery with approved local assets or intentional CSS panels.
- **FR-003**: Make product-preview media and descriptive copy truthful and consistent.
- **FR-004**: Prevent overlap, clipping and horizontal overflow at 360, 390, 768, 1024 and 1366px.
- **FR-005**: Ensure shared-grid cards align predictably and expose reachable CTAs.
- **FR-006**: Next.js target MUST use App Router and Tailwind with centralized semantic design tokens for color, typography, spacing, radii, elevation and breakpoints.
- **FR-007**: Next.js target MUST load fonts using next/font with resilient fallbacks.
- **FR-008**: Routine Tailwind styling MUST avoid arbitrary values for standard palette, spacing and typography; exceptions require documentation.
- **FR-009**: Applicable text/UI contrast MUST meet WCAG 2.2 AA.
- **FR-010**: Interactive controls MUST expose visible focus and appropriate hover, active, disabled, loading and error states.
- **FR-011**: Public pages MUST use semantic landmarks, logical headings, accessible names, form labels and meaningful image alternatives.
- **FR-012**: Mobile touch targets MUST be at least 44×44 CSS pixels unless a documented exception applies.
- **FR-013**: Production auth/OAuth, API origins, domain routing, database settings, secrets, payment configuration, Android package IDs and signing MUST remain unchanged.
- **FR-014**: Patient-facing AI diagnosis/self-diagnosis MUST remain absent; Doctor-only clinical intelligence remains restricted to authorized Doctor surfaces.
- **FR-015**: Public routes, internal links, portal handoffs and image assets MUST have automated regression coverage.
- **FR-016**: No task is complete until build/tests pass, deployment to oralyn.co.in succeeds, and desktop/tablet/mobile live verification passes.

## 5. Edge Cases
- Wide transparent logo accidentally forced into square dimensions.
- Remote image host blocks hotlinking, changes URL, rate-limits or goes offline.
- Lazy image is not loaded at first snapshot.
- Long card content changes row height.
- 360px phones or tablet landscape expose breakpoint gaps.
- Font delay/failure causes layout shift or clipping.
- Route migration requires redirects.
- Portal handoff depends on current origin/auth callback.
- CDN/browser cache serves stale HTML/CSS after deployment.
- Reduced-motion preference is enabled.
- Keyboard focus enters mobile navigation, modal, form or CTA.

## 6. Key Entities
- **Public Route**: Canonical path, current destination, target App Router route, redirect and test status.
- **Brand Asset**: Approved source, checksum, intrinsic dimensions, aspect ratio, placement and constraints.
- **Design Token**: Semantic color/type/spacing/radius/elevation/breakpoint value.
- **Media Component**: Source, rights/provenance, ratio, loading, alt text and fallback.
- **Portal Handoff**: Entry URL, target portal, role, auth/API dependency and regression status.
- **Acceptance Criterion**: Measurable result with viewport, test method and pass/fail evidence.

## 7. Success Criteria
- **SC-001**: 100% of approved public routes return expected status and render expected primary heading.
- **SC-002**: 100% of visible essential images load or show deliberate fallback; zero broken-image icons.
- **SC-003**: Zero horizontal overflow, overlap, clipped CTAs or accidental grid misalignment at all five target widths.
- **SC-004**: Original logo checksums remain unchanged; all rendered logos preserve source ratio within 1%.
- **SC-005**: Applicable contrast checks pass WCAG 2.2 AA; all interactive controls have visible focus and accessible names.
- **SC-006**: Migrated shared components use one authoritative token source and no undocumented routine arbitrary Tailwind values.
- **SC-007**: Build, automated tests, route/link, image and browser smoke tests pass before deployment.
- **SC-008**: Live oralyn.co.in passes desktop/tablet/mobile verification without auth/API/database/domain/portal regressions.

## 8. Assumptions and Decisions Before Planning
- Public marketing and role-specific landing pages are in scope. Authenticated Vite portal is a protected separate surface; handoffs are regression-tested, not redesigned by default.
- User requested Next.js App Router + Tailwind as the target. Plan must define migration boundary, route mapping, redirects and deployment strategy. Safe default: migrate marketing pages only; retain Vite portal and backend integrations.
- Existing production configuration is authoritative; no secrets are copied into source, spec or test logs.
- Approved logo checksums and official screenshots must be inventoried before implementation.
- User approved the marketing-only architecture scope on 2026-12-13. Plan and Tasks are documented in plan.md and tasks.md; implementation remains blocked pending review/approval of those artifacts.


## 9. Revised compact landing-page requirements (2026-12-13)

This section supersedes any earlier homepage section-layout assumptions where they conflict. The approved marketing scope remains isolated from the authenticated Vite portal.

### Six-section information architecture
1. **Hero**: concise headline, one-line subtitle, Book a Demo and Open Portal actions, and a clean product preview. On mobile, headline and actions must be visible above the fold at the 390px reference viewport without a full-screen hero.
2. **Three-role switcher**: one interactive Patient / Doctor / Assistant tab component consolidating platform experiences and workspace access. Each tab has exactly three concise benefit bullets, a separate media frame/mockup, and its direct existing portal link. No text may overlay screenshot pixels.
3. **Capabilities**: nine concise capabilities; 3x3 icon grid on desktop, swipeable compact grid/carousel on mobile. Each item contains icon, title and one-line description only.
4. **UIE Dentistry and Clinical Safety**: one compact two-column desktop block consolidating product rationale, UIE, architecture, security and privacy. Mobile uses accessible disclosure/accordion behavior. Explicitly state doctor-in-the-loop safety, role-based access and no patient-facing AI diagnosis.
5. **Transparent pricing**: exactly four plans, in order 01 Solo, 02 Oralyn Clinic, 03 Oralyn Multi-Doctor, 04 Oralyn Multi-Clinic (use verified canonical plan names/content from the source site where different). Plan 02 is marked Most Popular. Desktop four-column row; mobile horizontal scroll-snap. No duplicate plan and no missing plan.
6. **Demo form and footer**: direct API/Web3Forms submission with labelled fields, loading/success/error states, spam mitigation and server-side secret handling. Replace cuescene.studio@outlook.com with hello@oralyn.co.in. Footer link groups collapse accessibly on mobile.

### Compactness and responsive acceptance
- Mobile target: total page height should normally fit within five to six viewport heights at 390px; report measured document height / viewport height and any justified content-driven exception. Do not hide essential information solely to meet the target.
- Mobile multi-card sections use horizontal overflow, scroll-snap, visible partial next-card affordance and subtle accessible pagination indication; do not vertically stack all four pricing cards or nine capability cards.
- Secondary clinical/safety details and footer columns use keyboard-accessible disclosures on mobile.
- Mobile section padding target 28–32px vertical and 16px horizontal; card padding 16px; h1 about 28px and h2 about 22px, with fluid adjustments where needed.
- Decorative/redundant images may be hidden below 640px, but not essential product previews, logos or information-bearing imagery.
- Mobile sticky bottom action bar contains Book Demo and WhatsApp, respects safe-area insets and does not obscure page content or focused controls.
- Desktop section vertical padding 48–64px; no full-viewport-height marketing sections; main content max-width 1120px; grid gaps 16–20px; card padding about 20px; card top images max-height 180px with intentional object-fit. Feature cards have at most three concise bullets.
- Prevent horizontal document overflow, screenshot/text overlap, clipped content and inaccessible carousel controls.

### Required bug fixes and integration decisions
- Repair Oralyn Assistant image using a verified local asset path and deliberate fallback.
- Separate screenshot/media frame from card copy; apply overflow clipping to the media frame rather than indiscriminately to every card.
- Remove duplicate pricing card and restore missing Plan 01. Verify all plan names, descriptions and prices against the current approved source before migration.
- Demo submission must not expose a Web3Forms key in client code. Prefer a server route/proxy with secret in deployment environment; alternatively use a verified existing API endpoint. Do not silently fall back to mailto.
- Use hello@oralyn.co.in for public contact display.
- Preserve existing portal destinations and role separation. Patient surfaces must not offer AI diagnosis/self-diagnosis.

### User-supplied CSS guidance
The supplied compact-theme CSS is a visual reference, not a global stylesheet to paste unchanged. Avoid broad selectors such as [class*="card"], [class*="grid"], header and section:first-of-type where they can unintentionally alter unrelated components. Implement scoped semantic classes and tokens; use the supplied 44px desktop / compact mobile spacing, 1120px container, 16px gaps, image cap and scroll-snap concepts with component-specific selectors.


## 10. Static hosting and demo submission clarification

Preflight confirmed the production marketing service is a Render Static Site. The Next.js target must use static export and produce legacy .html route artifacts; it must not rely on a Next.js server runtime, middleware, rewrites or API route. Verify generated paths during build before considering migration complete.

Web3Forms' own documentation recommends client-side submission for browser/static sites and states its access key is public by design. Server-side API submission requires a paid plan and IP allowlisting. Therefore use direct client-side API submission with a public build-time key, honeypot and inline states; do not create a server proxy. Owner must provide/confirm the Web3Forms access key and configure allowed domains oralyn.co.in and www.oralyn.co.in before the form can be live-tested. Sources: https://docs.web3forms.com/getting-started/api-reference and https://docs.web3forms.com/getting-started/faq.

The production Render service currently auto-deploys from temporary-public-sites. Do not push feature-branch work to that branch, change service settings, or deploy until the explicit production approval gate. The current deployment and prior successful deployment history are available for rollback.
