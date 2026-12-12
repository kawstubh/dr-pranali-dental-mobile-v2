# Oralyn homepage content inventory

Captured from current production source and prior Git history on 2026-12-13. This is content evidence, not an assertion that every feature is currently enabled in production.

## Role portal destinations
- Patient: https://oralyn-patient-web.onrender.com/
- Doctor: https://oralyn-doctor-web.onrender.com/
- Assistant: https://oralyn-web-portal-spa.onrender.com/assistant/

## Local role media
- Patient: assets/patient-mobile.png (430x932)
- Doctor: assets/doctor-mobile.png (430x932)
- Assistant: assets/assistant-mobile.png (verified local asset exists, 430x932); current screenshot should use a media-frame fallback if the image fails.

## Nine platform capabilities from the current homepage
1. Patient management — contact registration, patient directory/records, public appointment intake.
2. Appointment management — creation/updates, confirmation/cancellation/rescheduling, clinic-hours slot validation.
3. Doctor workflows — dental charting/treatment plans, clinical notes/messages, doctor-reviewed records.
4. Clinic operations — patient intake, appointment coordination, invoice balance/payment recording, assistant permissions.
5. Billing and records — invoice issue, receipt recording/balance updates, private document review.
6. Dental records and charting — dental chart access/updates, clinical record context, doctor-reviewed documentation.
7. Patient communication — doctor-scoped messages and role-appropriate access; automated reminders are marked roadmap.
8. Practice overview and insights — real-time clinic overview; advanced reporting is marked roadmap.
9. UIE Dentistry — doctor-facing professional context/domain knowledge and practitioner oversight; marked in development.

## Pricing evidence (current live source and historical source)
The current live homepage has four rendered pricing articles but article 01 is absent and article 04 is duplicated. Historical Git commit 77b5792 contains the missing Plan 01 and all four original plan details. Historical commit 3c5a93c confirms the same sequence and plan content.

| Plan | User-required display name | Historical source name | Monthly price | Annual price | Core entitlement |
|---|---|---|---:|---:|---|
| 01 | Oralyn Solo | Oralyn Solo | ₹699 | ₹6,990 | 1 doctor, 2 staff logins, 1 location, patient records/appointments, doctor and patient portal, core billing/reports |
| 02 | Oralyn Clinic | Oralyn Clinic | ₹1,299 | ₹12,990 | Up to 3 doctors, 5 staff logins, 1 location, shared appointments/records, three portals, team permissions/reports |
| 03 | Oralyn Multi-Doctor | Oralyn Pro | ₹2,499 | ₹24,990 | Up to 10 doctors, 15 staff logins, up to 2 locations, central team/appointment workflows, advanced operational reporting, doctor-facing AI where enabled |
| 04 | Oralyn Multi-Clinic | Oralyn Multi-Clinic | ₹4,999 starting | On request | 3+ locations, configurable seats, central owner/branch views, cross-location reporting/permissions, implementation/migration planning, custom integrations by agreement |

Plan 02 is the required Most Popular plan. Plan 03 display name is updated to Multi-Doctor per the user's new instruction; retain historical price and entitlements unless the owner changes them.

## Existing content requiring consolidation
- Hero and main CTAs currently include Book Demo and Open Portal.
- Separate current sections include why Oralyn, UIE, architecture, security, role platform cards, product previews, capabilities, downloads, portals, pricing, demo form and footer.
- Homepage legacy anchors include #home, #why, #platform, #portals, #uie, #architecture, #clinical-safety, #doctor-oversight, #features, #downloads, #pricing and #demo, plus feature-specific anchors. Preserve aliases or map old anchors to the closest new section.
- Current demo form only prepares a mailto draft; it does not submit directly.
- Current contact links use cuescene.studio@outlook.com and must be changed to hello@oralyn.co.in.
