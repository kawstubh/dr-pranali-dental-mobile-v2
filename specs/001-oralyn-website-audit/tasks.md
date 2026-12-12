# Tasks: Oralyn Marketing Website Quality and Architecture

Inputs: spec.md, plan.md and research.md in this feature directory.
Scope: Public marketing website only. Existing Vite portal is protected.
Status: Proposed task plan awaiting user review/approval. No implementation has started.

## Conventions

[P] means parallelizable after stated dependencies. Story tags map to approved spec: US1 brand/media, US2 responsive, US3 design system, US4 accessibility, US5 safe migration. Paths are proposed implementation paths, not files created during this planning phase. Production deployment requires separate explicit approval.

## Phase 0: Preflight and inventory (blocks all implementation)

- [x] T001 Create route and anchor inventory from every current public marketing HTML file and crawl all internal links in temporary-sites/oralyn/.
- [x] T002 [P] Record current public URL status, title, canonical, metadata, robots/sitemap and redirect behavior for oralyn.co.in.
- [x] T003 [P] Identify exact hosting service, deploy branch, build command, publish directory, headers, redirects and rollback procedure; record configuration names only, never secret values.
- [x] T004 [P] Inventory media in temporary-sites/oralyn/assets/ and services/: dimensions, file type, checksum, provenance, alt-text need and usage.
- [x] T005 [P] Identify authoritative original Oralyn logo and record SHA-256 checksum; document permitted web use without modifying source.
- [x] T006 [P] Verify font provenance/licensing and select approved next/font approach or system fallback.
- [x] T007 Capture baseline screenshots and browser evidence for all public pages at 360, 390, 768, 1024 and 1366px; record console, image, overflow and keyboard issues.
- [x] T008 Produce compatibility matrix for legacy .html URLs, homepage anchors, portal destinations and mailto links in specs/001-oralyn-website-audit/route-inventory.md.

Gate: Stop if hosting, canonical URLs, portal destinations, logo source or rollback cannot be identified safely.

## Phase 1: Setup and isolated app

- [ ] T009 Create isolated marketing app under apps/marketing/; do not move or modify desktop/, mobile app folders or backend folders.
- [ ] T010 Pin compatible stable Next.js, React, Tailwind and test dependencies in apps/marketing/package.json and commit lockfile.
- [ ] T011 [P] Configure TypeScript, lint, formatting and strict type checking in apps/marketing/ configuration.
- [ ] T012 [P] Configure Tailwind/PostCSS for selected stable release in apps/marketing/ configuration.
- [ ] T013 [P] Configure browser test runner and Playwright in apps/marketing/playwright.config.ts and package.json.
- [ ] T014 Add isolated root scripts for marketing build/test/lint/typecheck without changing existing root build/test behavior in package.json.
- [ ] T015 Add local setup, test commands, route ownership and deployment boundary documentation in apps/marketing/README.md.

## Phase 2: Shared foundation (blocks page migration)

- [ ] T016 Define semantic color, typography, spacing, radius, shadow, container and breakpoint tokens in apps/marketing/app/globals.css and Tailwind theme.
- [ ] T017 [P] Configure next/font and resilient fallbacks in apps/marketing/app/layout.tsx; do not load remote Google Fonts CSS at runtime.
- [ ] T018 [P] Copy approved marketing assets to apps/marketing/public/assets/ and generate source/destination checksum manifest; exclude APKs and unrelated assets.
- [ ] T019 Implement root metadata, viewport, global styles and semantic document shell in apps/marketing/app/layout.tsx.
- [ ] T020 Implement shared logo component preserving source ratio and checksum-verified asset reference in apps/marketing/components/logo.tsx.
- [ ] T021 [P] Implement accessible header/navigation and mobile menu in apps/marketing/components/site-header.tsx and site-navigation.tsx.
- [ ] T022 [P] Implement shared footer, section-heading, button-link and media-frame components in apps/marketing/components/.
- [ ] T023 Centralize canonical route paths, portal destinations and mailto links in apps/marketing/lib/routes.ts and apps/marketing/content/.
- [ ] T024 Implement reusable portal link with safe external-link attributes and explicit labels in apps/marketing/components/portal-link.tsx.

## Phase 3: US1 — Trustworthy brand and media (P1)

Goal: Original logo and essential visuals load, preserve ratio and match surrounding copy.
Independent test: Open every public page; verify media requests, dimensions, logo checksum and fallback behavior.

- [ ] T025 [P] [US1] Replace failed external homepage role-card imagery with approved local assets or CSS preview panels in apps/marketing/app/page.tsx and components/role-card.tsx.
- [ ] T026 [P] [US1] Migrate approved hero, founder and role preview images with dimensions, responsive sizing, loading priority and alt text in apps/marketing/public/assets/ and page components.
- [ ] T027 [US1] Make product-preview media and copy truthful and consistent in apps/marketing/app/page.tsx.
- [ ] T028 [US1] Verify logo placements, natural ratio, contrast and clear space across all marketing page components; never modify source logo bytes.
- [ ] T029 [US1] Add media-load, fallback, aspect-ratio and logo-checksum tests in apps/marketing/tests/media.spec.ts.

## Phase 4: US2 — Responsive layout integrity (P1)

Goal: All public pages remain readable, aligned and overflow-free at target widths.
Independent test: Browser viewport sweep with overflow, clipping, bounding-box and screenshot assertions.

- [ ] T030 [US2] Migrate homepage sections, navigation anchors, role cards and CTAs into apps/marketing/app/page.tsx and shared components.
- [ ] T031 [P] [US2] Migrate Patient landing page into apps/marketing/app/patient/page.tsx and legacy compatibility route.
- [ ] T032 [P] [US2] Migrate Doctor landing page into apps/marketing/app/doctor/page.tsx and legacy compatibility route.
- [ ] T033 [P] [US2] Migrate Assistant landing page into apps/marketing/app/assistant/page.tsx and legacy compatibility route.
- [ ] T034 [P] [US2] Migrate Founders landing page into apps/marketing/app/founders/page.tsx and legacy compatibility route.
- [ ] T035 [US2] Add responsive screenshot, overflow, overlap and CTA visibility assertions in apps/marketing/tests/responsive.spec.ts.
- [ ] T036 [US2] Refine shared grid/card sizing, mobile text hierarchy and touch targets using tokens in apps/marketing/app/globals.css and shared components.

## Phase 5: US3 — Consistent design system (P1)

Goal: One authoritative semantic token system, no conflicting CSS cascade or remote font stylesheet.
Independent test: Static token scan plus component inspection and build verification.

- [ ] T037 [US3] Consolidate approved palette and semantic tokens across marketing pages in apps/marketing/app/globals.css.
- [ ] T038 [P] [US3] Implement reusable spacing, typography, radius, elevation and container utilities in globals.css and Tailwind theme.
- [ ] T039 [US3] Replace routine arbitrary Tailwind values with semantic tokens; document justified exceptions in apps/marketing/.
- [ ] T040 [US3] Add static checks for duplicate token definitions, remote font CSS and undocumented routine arbitrary values in apps/marketing/tests/design-system.spec.ts.

## Phase 6: US4 — Accessible interactions (P1)

Goal: Public marketing pages meet applicable WCAG 2.2 AA and work with keyboard/touch.
Independent test: Automated axe checks plus manual keyboard, focus, contrast and reduced-motion review.

- [ ] T041 [P] [US4] Implement accessible names, landmarks, heading hierarchy, link semantics and image alternatives across apps/marketing/app/ and components/.
- [ ] T042 [P] [US4] Implement visible focus, hover, active and reduced-motion states in apps/marketing/app/globals.css and interactive components.
- [ ] T043 [US4] Add axe-core checks for every public route in apps/marketing/tests/accessibility.spec.ts.
- [ ] T044 [US4] Add keyboard-only navigation and 44x44 CSS px target checks in apps/marketing/tests/navigation.spec.ts and responsive.spec.ts.
- [ ] T045 [US4] Run manual WCAG contrast and assistive-technology spot checks; record exceptions in specs/001-oralyn-website-audit/accessibility-evidence.md.

## Phase 7: US5 — Safe migration and compatibility (P1)

Goal: Existing public URLs and role handoffs continue without changing portal/auth/API configuration.
Independent test: Route/link crawl, legacy URL tests, portal destination assertions and before/after config comparison.

- [ ] T046 [US5] Implement path-preserving rewrites for /index.html, /patient.html, /doctor.html, /assistant.html and /founders.html in apps/marketing/next.config.*; verify clean aliases only if approved.
- [ ] T047 [US5] Preserve homepage section IDs and cross-page anchors in migrated page components.
- [ ] T048 [P] [US5] Add internal/external link and mailto regression tests in apps/marketing/tests/routes.spec.ts and navigation.spec.ts.
- [ ] T049 [US5] Add portal handoff assertions for existing Patient, Doctor and Assistant URLs in apps/marketing/tests/portal-handoffs.spec.ts; do not sign in or mutate portal state.
- [ ] T050 [US5] Compare production configuration inventory before/after preview; verify no DNS, auth/OAuth, API origin, database, payment, secret or portal deployment changes in specs/001-oralyn-website-audit/config-diff.md.

## Phase 8: Verification, release readiness and Converge

- [ ] T051 Run clean install, lint, typecheck, unit/browser tests and production build; attach logs in specs/001-oralyn-website-audit/verification/.
- [ ] T052 [P] Capture comparable desktop/tablet/mobile screenshots for every public route and review diffs in specs/001-oralyn-website-audit/verification/screenshots/.
- [ ] T053 Verify SC-001 through SC-008 and update specs/001-oralyn-website-audit/verification/acceptance-matrix.md; keep unverified criteria open.
- [ ] T054 Document preview deployment and rollback readiness using verified hosting configuration in specs/001-oralyn-website-audit/deployment-readiness.md.
- [ ] T055 Request explicit user approval for production deployment; do not deploy, alter DNS or change production settings before approval.
- [ ] T056 [US5] Only after approval, deploy approved marketing build using existing hosting service and verify live public routes at all five viewports; record deployment ID and evidence.
- [ ] T057 Run post-deploy smoke tests for public routes, images, anchors, portal handoffs, mailto, console errors and responsive layout; record specs/001-oralyn-website-audit/verification/live-smoke.md.
- [ ] T058 Complete Converge review: reconcile spec/plan/tasks, resolve or document acceptance gaps, confirm rollback artifact and report final status.

## Dependencies and parallelization

- T001–T008 are a mandatory preflight gate; no implementation begins before completion.
- T009–T015 establish isolated app; T011–T013 can run in parallel after T009.
- T016–T024 form shared foundation. T017, T018, T021 and T022 can run in parallel where file ownership permits.
- User-story work begins only after shared foundation.
- T025–T029 and page migrations T031–T034 can be parallelized after foundation with shared component ownership coordinated.
- US3/US4 work may proceed alongside page migration after foundation; serialize edits to global stylesheet.
- US5 compatibility tests depend on route implementation and external destination inventory.
- T051–T054 depend on implementation/story tasks. T055 is mandatory manual approval. T056–T058 cannot start before approval and successful preview gate.

## Traceability

| Requirement / criterion | Tasks |
|---|---|
| FR-001 / SC-004 | T005, T018, T020, T028, T029 |
| FR-002 / SC-002 | T004, T018, T025, T026, T029 |
| FR-003 | T027 |
| FR-004 / SC-003 | T007, T035, T036 |
| FR-005 | T030, T035, T036 |
| FR-006 / SC-006 | T016, T037–T040 |
| FR-007 | T006, T017, T040 |
| FR-008 | T038–T040 |
| FR-009 / SC-005 | T041, T043, T045 |
| FR-010 | T021, T022, T042–T044 |
| FR-011 | T041, T043 |
| FR-012 | T036, T044 |
| FR-013 / SC-008 | T003, T050, T054, T056, T057 |
| FR-014 | T030–T034, T041, T049 |
| FR-015 / SC-001, SC-002, SC-007 | T001, T029, T035, T043, T048, T049, T051–T053 |
| FR-016 / SC-007, SC-008 | T051–T058 |

## Explicit exclusions

- Any change to desktop/ Vite portal source, build or deployment.
- Mobile apps, backend services, database/schema, auth providers, OAuth callbacks, API origins, payments, secrets, Android package IDs or signing.
- DNS/domain ownership changes or new hosting provider.
- New patient booking forms, CMS, analytics, APIs or backend functionality.
- Production deployment before explicit approval at T055.


## Revised compact homepage tasks (2026-12-13)

These tasks refine and supersede conflicting homepage tasks above; they do not authorize production deployment. Keep the feature branch and marketing-only boundary.

- [ ] T059 [US2] Reconcile current live homepage content, exact pricing plan names/prices/order, role destinations, nine capability labels and approved media into specs/001-oralyn-website-audit/homepage-content-inventory.md.
- [ ] T060 [US2] Implement the six-section homepage structure and scoped semantic layout classes in apps/marketing/app/page.tsx and components/; remove obsolete duplicated homepage sections.
- [ ] T061 [P] [US2] Implement accessible Patient/Doctor/Assistant tabs with three bullets, isolated screenshot frame and direct portal link in apps/marketing/components/role-switcher.tsx.
- [ ] T062 [P] [US2] Implement nine-item desktop capability grid and mobile scroll-snap carousel with subtle accessible pagination in apps/marketing/components/capability-carousel.tsx.
- [ ] T063 [P] [US4] Implement UIE/clinical-safety desktop two-column block and mobile disclosure; explicitly preserve doctor-in-the-loop and no patient-facing AI diagnosis in apps/marketing/components/safety-disclosure.tsx.
- [ ] T064 [US2] Implement exactly four unique ordered pricing cards, restore Plan 01, highlight Plan 02 Most Popular, and assert no duplicate plan in apps/marketing/components/pricing-section.tsx and tests.
- [ ] T065 [US2] Implement mobile Book Demo/WhatsApp sticky action bar with safe-area spacing and focus/content obstruction tests in apps/marketing/components/mobile-action-bar.tsx.
- [ ] T066 [P] [US4] Implement mobile footer disclosures and keyboard/ARIA behavior in apps/marketing/components/footer-disclosures.tsx.
- [ ] T067 [US5] Verify hosting/runtime support and implement secure server-side demo submission; replace public contact email with hello@oralyn.co.in; add validation, loading, success, error and abuse-mitigation tests. Store provider key only in server environment; stop if hosting cannot securely support this.
- [ ] T068 [US1] Repair Assistant preview using verified local media path and fallback; separate screenshot frame from text container and test no overlap in apps/marketing/components/ and tests/media.spec.ts.
- [ ] T069 [US2] Replace broad CSS override patterns with scoped responsive tokens/classes; implement mobile scroll-snap, pagination, accordions, image sizing and measured <=6 viewport-height target in apps/marketing/app/globals.css and responsive tests.
- [ ] T070 [US2] Add homepage structure/content assertions: six sections, three tabs, nine capabilities, four ordered pricing plans, one Most Popular badge and measured mobile page-height ratio in apps/marketing/tests/homepage.spec.ts.
- [ ] T071 [US4] Add interaction tests for tab keyboard behavior, carousel navigation, accordion state, sticky action bar, and demo form success/error/loading in apps/marketing/tests/interactions.spec.ts.

### Updated dependencies and traceability
T059 is a required content verification gate before T060–T064. T067 depends on T003 hosting inventory and verified provider configuration; if a secure server-side submission cannot be supported, stop and request a deployment architecture decision. T061–T066 can be parallelized after shared foundation with component ownership coordinated. T068 depends on T004/T018 media inventory. T069–T071 depend on the corresponding component work. T051–T058 remain the build, preview, explicit production approval, release and Converge gates.

| New requirement | Tasks |
|---|---|
| Six-section homepage | T059–T060, T070 |
| Three-role tabs and portal handoffs | T061, T071 |
| Nine capabilities and mobile carousel | T062, T069–T071 |
| UIE/clinical safety disclosures | T063, T071 |
| Four-plan pricing integrity | T059, T064, T070 |
| Demo API, email and states | T003, T067, T071 |
| Sticky mobile actions and footer accordions | T065–T066, T071 |
| Assistant image and screenshot overlap | T004, T018, T068 |
| Mobile height/spacing and CSS scope | T069–T070 |


## Static-host and demo-form task correction (preflight finding)

The current production host is Render Static Site. These tasks supersede any implication in T067 that a server-side Next.js API route should be used:

- [ ] T072 Configure apps/marketing/next.config.* for static export (output: export, trailingSlash: false) and verify the exact generated .html artifacts for all legacy paths; do not add runtime API routes, middleware or rewrites.
- [ ] T073 [P] Implement Web3Forms browser-side JSON submission in apps/marketing/components/demo-form.tsx using NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY, honeypot, validation, loading/success/error states and domain-allowlist guidance. The access key is public by Web3Forms design; no server proxy is to be built for this static host.
- [ ] T074 Add documented build-time configuration requirement and local .env.example placeholder (never a real key) in apps/marketing/README.md; require owner to create/confirm the Web3Forms access key and allowlist both Oralyn domains before live form activation.
- [ ] T075 At production approval gate only, prepare a reviewed Render static-site build command and publish path update (apps/marketing/out) and confirm rollback to the current known-good deployment; do not mutate service settings during implementation or preview work.

Dependencies: T072 follows isolated app setup and precedes production build. T073/T074 can be built/tested with a mocked access key; actual successful delivery test requires the owner's valid Web3Forms key. T075 is gated by T055 and must be reviewed before changing the live Render service.
