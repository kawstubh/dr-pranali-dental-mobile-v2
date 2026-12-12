# Planning Research: Oralyn Marketing Website Migration

Date: 2026-12-13
Approved scope: Marketing website only
Sources: approved spec.md, Constitution v2.0.0, repository inspection and live audit evidence recorded in the spec.

## Decisions

| Topic | Decision | Rationale |
|---|---|---|
| App boundary | Standalone Next.js App Router marketing app; preserve desktop/ React/Vite portal. | Repository confirms static marketing HTML/CSS under temporary-sites/oralyn/ and separate React 18/Vite portal under desktop/. |
| Public compatibility | Preserve /, /patient.html, /doctor.html, /assistant.html and /founders.html. Add clean aliases only after canonical/redirect behavior is verified. | Existing source files and internal links use these paths. |
| Portal handoffs | Keep exact existing Patient, Doctor and Assistant portal URLs; test only, do not change auth behavior. | Existing public pages link to three separately hosted portal destinations. |
| Styling | Tailwind with centralized semantic tokens and shared components. | Constitution III; current HTML has repeated declarations and accumulated overrides. |
| Fonts | Use next/font only for fonts with verified provenance/licensing; otherwise use resilient system fallbacks. | Current site uses remote Google Fonts stylesheet. |
| Media | Use reviewed, approved local marketing assets; verify dimensions, checksum, rights and fallback. | Patient and Assistant external role imagery failed in live audit; local role preview assets exist. |
| Logo | Preserve original approved source bytes; checksum before and after copy/build. | Constitution I and FR-001. |
| Rendering | Static/server rendering by default; client components only for interactive navigation requiring browser state. | Marketing pages are content/navigation surfaces. |
| Contact links | Preserve current mailto destinations unless a live form endpoint is verified and separately approved. | No new backend or patient data collection is in scope. |
| Deployment | Preserve current domain and hosting service. Inventory exact Render service, build/publish settings, redirects and rollback before implementation. | Hosting details were not fully verified in Phase 2; do not guess or alter DNS. |
| Dependencies | Select mutually compatible stable Next.js, React, Tailwind and test versions at implementation start; commit lockfile. | Avoid hard-coding unverified future versions during planning. |

## Observed route and navigation inventory

| Source | Compatibility URL | Notes |
|---|---|---|
| temporary-sites/oralyn/index.html | / and /index.html | Homepage anchors include #why, #uie, #platform, #portals, #pricing, #demo, #downloads and feature/clinical sections. |
| patient.html | /patient.html | Patient portal handoff: https://oralyn-patient-web.onrender.com/ |
| doctor.html | /doctor.html | Doctor portal handoff: https://oralyn-doctor-web.onrender.com/ |
| assistant.html | /assistant.html | Assistant portal handoff: https://oralyn-web-portal-spa.onrender.com/assistant/ |
| founders.html | /founders.html | Links to homepage, role pages and homepage anchors. |

The inspected temporary-sites/oralyn/services/ directory contains service image assets (20 PNG/JPG pairs); no standalone HTML service detail pages were observed there. Do not invent service routes. Preserve all homepage section IDs and any further routes discovered by exhaustive crawl before implementation.

## Asset observations

- Local marketing assets include approved Oralyn logo, app icon, hero image, Patient/Doctor/Assistant preview images, founder portrait and service imagery.
- Homepage Patient and Assistant role-card images from third-party hosts failed in the recorded live browser sample.
- Local preview, founder and hero images still require existence, dimensions, checksum, rights/provenance and responsive crop checks.
- Exclude APKs, secrets, patient data, signing material and unrelated app assets from marketing bundle.

## Required pre-implementation verification

1. Capture complete production URL, anchor, link, metadata, robots/sitemap and redirect inventory.
2. Identify current hosting service, build command, output directory, headers, redirects and rollback procedure without changing it.
3. Confirm original logo source file, checksum and permitted web rendition.
4. Confirm font file provenance/licensing before self-hosting with next/font.
5. Verify all local images and classify decorative versus meaningful with alt text.
6. Confirm CTA targets and mailto subjects/recipients.
7. Retain last known-good static release and document rollback.

## Open gates

- Hosting service/build settings and rollback: inspect before implementation is finalized.
- Stable package versions and Tailwind configuration: resolve at implementation time.
- Full link crawl and accessibility baseline: complete before acceptance is marked passed.
- Any new form, analytics, CMS, backend, database, auth, portal, pricing/payment or domain change requires a separate approved specification.
