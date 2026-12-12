# Preflight hosting and brand baseline

## Hosting service
- Provider: Render static site.
- Service: oralyn-platform-temporary (srv-dbtuvsuk1f9s739r5cc0).
- Repository: https://github.com/kawstubh/dr-pranali-dental-mobile-v2
- Deploy branch: temporary-public-sites.
- Root directory: repository root.
- Build command: echo Publishing temporary Oralyn platform website (static source; no build step).
- Publish path: temporary-sites/oralyn.
- Auto deploy: enabled on commit.
- Service URL: https://oralyn-platform-temporary.onrender.com
- Custom domain DNS evidence: www CNAME resolves to oralyn-platform-temporary.onrender.com; apex oralyn.co.in resolves to 216.24.57.1.
- Live checks: https://oralyn.co.in/ redirects to https://www.oralyn.co.in/; both return HTTP 200.
- Rollback evidence: Render deploy history contains live deploy dep-dcepcr49v7es73bqjkhg (commit 288e310) and prior successful deactivated deployments. Restore via Render deploy history after verifying target; no rollback performed.

## Protected boundaries
- Existing Patient, Doctor and Assistant portal services are separate Render services.
- No portal, API, database, auth, DNS or production service settings were changed.

## Brand asset
- Homepage currently uses assets/oralyn-official-logo.png (377x125).
- SHA-256: 592C1C2CF6CDEBF9DB533598780B0B47AB16BDA0D03AE902DF39CD861E336FD7
592C1C2CF6CDEBF9DB533598780B0B47AB16BDA0D03AE902DF39CD861E336FD7
- assets/oralyn-original-source-1231x1207.png is a separate square source asset and is not substituted for the current horizontal wordmark.
- Asset bytes remain unchanged in this preflight.

## Build/deployment implication
- Current marketing host is static-only. Next.js must use static export with generated .html route output and no server API route.
- Web3Forms documentation recommends browser-side submission for static sites; its access key is public by design. Server-side proxying requires a paid plan and IP allowlisting.
- Required user input before live form activation: create/confirm Web3Forms access key for hello@oralyn.co.in and allow oralyn.co.in / www.oralyn.co.in in the form domain settings.

## Font licensing
- Playfair Display: SIL Open Font License 1.1; preserve OFL notice and reserved-name terms. Source: https://github.com/google/fonts/blob/main/ofl/playfairdisplay/OFL.txt
- Inter: SIL Open Font License 1.1. Source: https://github.com/google/fonts/blob/main/ofl/inter/OFL.txt
- Plus Jakarta Sans: SIL Open Font License. Source: https://github.com/google/fonts/blob/main/ofl/plusjakartasans/OFL.txt
- Use next/font build-time embedding; no runtime Google Fonts stylesheet.


## Public metadata and URL verification
- https://oralyn.co.in/ returns HTTP 200 and canonicalizes to https://www.oralyn.co.in/.
- https://www.oralyn.co.in/ returns HTTP 200.
- Legacy routes /index.html, /patient.html, /doctor.html, /assistant.html and /founders.html all return HTTP 200.
- Homepage title: Oralyn | The Connected Dental Practice.
- Homepage meta description is present.
- No canonical link tag was observed in the homepage head; define canonical metadata explicitly in the migrated app.
- /robots.txt returns HTTP 404; /sitemap.xml returns HTTP 404. Add robots and sitemap outputs in the new marketing app.
- Legacy internal anchors and portal destinations are enumerated in route-inventory.md.

## Pricing source recovery
- Current live HTML has four pricing cards but only three unique plans; Plan 04 is duplicated and Plan 01 missing.
- Historical commit 77b5792 restores Plan 01: Oralyn Solo, ₹699/month, ₹6,990/year; 1 doctor, 2 staff, 1 location, patient records/appointments, doctor/patient portals, core billing/reports.
- Historical plan 03 is named Oralyn Pro at ₹2,499/month and ₹24,990/year; user now requests display name Oralyn Multi-Doctor. Keep the historical entitlement set unless owner later approves changes.
