# Implementation Plan: Oralyn Marketing Website Quality and Architecture

Branch: spec/oralyn-website-audit-20261213
Date: 2026-12-13
Spec: specs/001-oralyn-website-audit/spec.md
Approval: User approved marketing-only scope on 2026-12-13.

## Summary

Migrate the public Oralyn marketing website from static multi-page HTML/CSS into a standalone Next.js App Router application using Tailwind CSS, centralized semantic design tokens and next/font. Preserve public URL compatibility, brand assets, page content intent, CTA destinations and external role portal handoffs. Keep the authenticated React/Vite portal, mobile apps, backend services, production auth/OAuth, APIs, databases, payment configuration, domain routing and signing outside the implementation boundary.

Sequence: preflight/hosting and asset inventory; isolated app setup; shared design foundations; page migration; accessibility and responsive remediation; automated regression; preview verification; explicit production approval; live verification and Converge.

## Technical Context

| Field | Decision |
|---|---|
| Language | TypeScript for application code |
| Framework | Next.js App Router; compatible stable React version |
| Styling | Tailwind CSS; semantic tokens centralized in theme and global CSS |
| Fonts | next/font for fonts with verified provenance/licensing; system fallbacks otherwise |
| Rendering | Static/server rendering by default; minimal client components |
| Data/storage | None introduced; static content and approved assets only |
| Integrations | Existing portal URLs and mailto links remain external; no new API/auth/database |
| Testing | Playwright or compatible browser runner; axe-core; unit tests; production build |
| Target | Existing oralyn.co.in domain and current hosting service, subject to preflight inventory |
| Viewports | 360, 390, 768, 1024 and 1366 CSS px |
| Performance | Minimize client JS, optimize local media, record representative Core Web Vitals baseline/results |
| Compatibility | Existing public paths and in-page anchors remain resolvable |
| Package versions | Select compatible stable versions at implementation start; commit lockfile |

## Architecture decisions

### Application boundary

Create a standalone marketing app under apps/marketing/ (or root marketing/ only if workspace conventions require it). Do not nest Next.js inside desktop/ or replace the Vite build. Existing desktop/, mobile app folders and backend remain untouched.

### Route map

| App Router page | Public URL | Source |
|---|---|---|
| app/page.tsx plus rewrite | / and /index.html | temporary-sites/oralyn/index.html |
| app/patient/page.tsx plus rewrite | /patient.html (internally rewritten to /patient) | patient.html |
| app/doctor/page.tsx plus rewrite | /doctor.html (internally rewritten to /doctor) | doctor.html |
| app/assistant/page.tsx plus rewrite | /assistant.html (internally rewritten to /assistant) | assistant.html |
| app/founders/page.tsx plus rewrite | /founders.html (internally rewritten to /founders) | founders.html |

Clean aliases /patient/, /doctor/, /assistant/ and /founders/ may be additive only after canonical/redirect behavior is documented. Implement path-preserving rewrites in apps/marketing/next.config.* for /index.html and each role/founder .html URL; browser address must remain compatible (no forced redirect). Preserve homepage hash anchors listed in spec/research. No service detail routes are planned because none were observed as HTML pages.

### Proposed source structure

apps/marketing/
- app/: layout.tsx, page.tsx, globals.css, patient/page.tsx, doctor/page.tsx, assistant/page.tsx, founders/page.tsx
- components/: site-header, site-footer, site-navigation, logo, button-link, section-heading, role-card, media-frame, portal-link
- content/: navigation, portals, marketing-content
- lib/: routes, assets
- public/assets/: approved marketing-only assets
- tests/: routes, responsive, media, navigation, accessibility
- Next.js, PostCSS, Tailwind (if required), TypeScript and package configuration

Repository root retains existing mobile and Vite portal folders. Root scripts may add explicit marketing commands only if existing root build/test semantics remain unchanged.

### Design system

Define semantic tokens for brand colors, surface/text/border roles, typography families/scales, spacing, radii, shadows, container widths and breakpoints. Resolve current palette conflicts into one documented approved palette. Components consume tokens. Exceptions require rationale. Do not redesign or modify the source logo.

### Media strategy

- Copy only reviewed, approved marketing media into apps/marketing/public/assets/.
- Preserve original logo bytes and verify checksum after copy/build.
- Replace failed third-party role-card imagery with approved local previews or intentional CSS preview panels.
- Ensure product-preview copy accurately describes displayed media.
- Use responsive sizing, explicit dimensions/aspect ratio, appropriate loading priority and meaningful alt text.
- Exclude APKs, secrets, patient data, signing assets and unrelated app assets.

### Navigation and portal integration

Centralize the three existing portal destinations and test exact URL, role label, target behavior and safe external-link attributes. Do not change portal origin, auth flow, OAuth callback, API origin or account behavior. Preserve contact/demo/support/privacy mailto destinations unless separately approved.

### Deployment and rollback

Before implementation, inspect and record current hosting service, branch, build command, output directory, environment variable names (never values), headers, redirects, DNS ownership and rollback procedure. Use a separate preview/staging deployment first. Production deployment requires a later explicit approval after automated and manual acceptance gates pass. Do not change DNS, domain ownership, API, auth, database, payment or portal service settings. Retain previous static release as rollback target.

## Constitution Check

| Gate | Status | Evidence |
|---|---|---|
| Original logo/source preservation | PASS by design | Checksum inventory and post-build comparison |
| Layout/media integrity | PASS by design | Image, ratio, fallback and viewport tests |
| Centralized design tokens | PASS by design | Token inventory and static scan |
| WCAG 2.2 AA/responsive/reduced motion | PASS by design | Automated and manual keyboard/contrast/viewport evidence |
| Patient/Doctor/Assistant boundaries | PASS by scope | Public copy/CTA review and portal handoff tests |
| Auth/API/domain/payment preservation | PASS by boundary | Before/after configuration inventory and smoke checks |
| Spec-first/branch discipline | PASS | Feature branch; no implementation until plan/tasks approval |
| Live deployment verification | PENDING | Explicit approval, build/tests, live viewport evidence and rollback readiness |

No constitutional exception is requested.

## Implementation sequence

1. Preflight route/link/anchor, hosting/deploy, asset checksum/provenance, font licensing and baseline inventory.
2. Create isolated marketing app, pin compatible dependencies and configure lint/typecheck/test/build.
3. Build tokens, font setup, root layout and shared header/footer/navigation/button/media/portal-link components.
4. Migrate homepage, Patient, Doctor, Assistant and Founders pages; preserve content intent and public URLs.
5. Remediate media, previews, logo placement, text scale, responsive grids, keyboard/focus, contrast, labels and reduced motion.
6. Add compatibility and regression tests for routes, anchors, links, mailto, portal handoffs, images, viewports and accessibility.
7. Run production build and tests; compare screenshots and manually inspect five viewport widths.
8. Document gaps and request explicit production deployment approval; deploy only after approval.
9. Verify live domain at desktop/tablet/mobile, run integration smoke tests, retain rollback artifact and record evidence.

## Acceptance evidence

Implementation is complete only when applicable SC-001 through SC-008 each have recorded test, screenshot or configuration-comparison evidence. Unverified criteria remain open. A green build alone is not production release approval.

## Project structure decision

A standalone marketing application under apps/marketing/ is selected. Existing desktop/ remains the independent React/Vite authenticated portal. Existing root mobile/backend projects are not reorganized.

## Complexity tracking

No constitutional violations or architecture exceptions are requested.


## Revised homepage design and interaction plan (2026-12-13)

The homepage migration in this plan is now governed by spec.md §9. Its six sections are Hero, three-role switcher, Capabilities, UIE Dentistry & Clinical Safety, Transparent Pricing, and Demo Form & Compact Footer. The user-supplied CSS is a design reference only; do not append its broad global selectors.

### Component additions
- components/hero.tsx and components/hero-actions.tsx
- components/role-switcher.tsx (client component with accessible Patient/Doctor/Assistant tabs)
- components/capability-carousel.tsx (desktop grid; mobile swipe/scroll-snap with accessible pagination)
- components/safety-disclosure.tsx (responsive two-column content and mobile disclosure)
- components/pricing-section.tsx and components/pricing-card.tsx
- components/demo-form.tsx (client-side state only) and app/api/demo/route.ts (server-side Web3Forms/API proxy only if supported by hosting/runtime)
- components/mobile-action-bar.tsx and components/footer-disclosures.tsx

### Data and behavior
Keep pricing and role content in typed content modules, not duplicated markup. Confirm the four plan names/prices against live source evidence before rendering. Role tabs must expose selected state and keyboard operation; each portal action uses the existing verified destination. Carousels must remain keyboard/touch operable and must not trap focus. Accordions use semantic buttons and aria-expanded/controls. Sticky mobile actions include safe-area padding and content bottom offset.

### Demo form security
Use a server-side route to forward validated fields to Web3Forms or a separately verified approved endpoint. Store access keys only in hosting environment variables; never in NEXT_PUBLIC variables, committed files, browser bundles, logs or screenshots. Validate required fields server-side, return non-sensitive inline status, and include basic abuse mitigation. Confirm hosting supports the required server route before implementation; if it is static-only, pause and present a secure compatible alternative rather than exposing the key.

### Layout implementation
Use semantic scoped classes (for example .section, .container, .role-switcher, .pricing-track, .capability-track, .media-frame, .card-content). Avoid global [class*="..."] selectors and broad !important overrides. Desktop section padding 48–64px, max-width 1120px, 16–20px gaps and approximately 20px card padding. Mobile section padding 28–32px 16px, 16px card padding, 28px h1 / 22px h2 target, horizontal scroll-snap for pricing/capabilities, and a fixed bottom action bar that accounts for safe areas and focus visibility.

### Revised quality gates
Add measured page-height ratio at 360px and 390px; verify the target of <=6 viewport heights at 390px with justified exceptions documented. Assert exactly six top-level homepage sections, three role tabs, nine capabilities, four unique ordered pricing plans, Plan 02 Most Popular, no overlap, Assistant image fallback, form success/error/loading states, accessible footer disclosures and sticky-bar non-obstruction. Existing route, logo, portal, security, responsive and accessibility gates remain in force.


## Static export and Web3Forms implementation correction (preflight finding)

The confirmed production Render target is a static site. Configure the Next.js marketing app with static export (output: 'export', trailingSlash: false) so App Router pages emit compatible .html route artifacts; publish apps/marketing/out. Validate actual generated paths for /, /index.html, /patient.html, /doctor.html, /assistant.html and /founders.html before any deployment. Do not depend on Next.js runtime rewrites, middleware or API routes in this static deployment.

Web3Forms' official API documentation recommends browser-side submission, states the access key is public by design, and warns server-side proxy requests require paid-plan IP allowlisting. Therefore implement direct client-side fetch to https://api.web3forms.com/submit using a NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY build variable, a honeypot, client validation, loading/success/error states, and domain allowlisting. This public access key is not a secret API credential; do not describe it as one. Never add a server API route for this static service. Require the owner to create/confirm the Web3Forms form key and allowlist oralyn.co.in and www.oralyn.co.in before live form activation.

Production Render settings remain untouched until the separate deployment approval gate. At that later gate, the existing service would require an explicitly reviewed build-command and publish-path change; do not push commits to its auto-deploy branch or modify the live service during this feature branch work.
