# Oralyn Engineering Constitution

## I. Brand Integrity and Original Asset Preservation
- Original Oralyn logo and approved brand asset files MUST remain byte-for-byte unchanged unless the user explicitly approves replacement.
- Never redraw, trace, recolor, crop destructively, stretch, or substitute an original logo.
- Logo rendering MUST preserve the source aspect ratio using intrinsic dimensions, `width: auto`, `height: auto`, `object-fit: contain`, or equivalent explicit dimensions. No forced square/landscape distortion, clipping, or low-contrast placement is permitted.
- Use clean contrast and sufficient clear space around the original logo. Any alternate lockup must use approved original assets.

## II. Layout, Grid, and Media Integrity
- Text, controls, and images MUST NOT overlap, clip, obscure one another, or overflow their containing layout at supported viewport sizes.
- Card grids MUST use consistent alignment and predictable sizing; cards in the same row MUST not exhibit accidental mismatched heights.
- Images and mockups MUST use deliberate aspect ratios, `object-fit` rules, responsive constraints, and appropriate overflow clipping. Use CSS preview panels when a real product image is unavailable or unreliable.
- External imagery MUST NOT be a production dependency without a verified source, usage rights, fallback, and failure behavior. Prefer approved, locally controlled assets.
- Every meaningful image MUST have useful alternative text; decorative images MUST be hidden from assistive technology.

## III. Design-System Discipline
- Color, typography, spacing, radii, elevation, and breakpoints MUST be expressed through centralized design tokens rather than scattered arbitrary values.
- In Tailwind code, arbitrary values such as `bg-[#...]`, `p-[22px]`, and `text-[15px]` MUST NOT be introduced for routine styling. Existing arbitrary values MUST be migrated to semantic tokens/utilities as part of the approved scope.
- Establish one authoritative palette and typography scale in Tailwind configuration/theme and global styles. Resolve conflicting/duplicated token declarations rather than layering additional overrides.
- Use `next/font` for locally optimized font loading in the Next.js App Router target; avoid runtime dependence on third-party font CSS imports where feasible.
- Shared components MUST consume the same tokens so marketing, patient, doctor, and assistant public surfaces remain coherent while respecting role-specific visual themes.

## IV. UX, Accessibility, and Responsive Quality
- Text and interactive controls MUST meet WCAG 2.2 AA contrast requirements where applicable (4.5:1 normal text, 3:1 large text and UI components).
- All interactive elements MUST expose visible hover, keyboard-focus, active, disabled, loading, and error states appropriate to their behavior.
- Keyboard navigation, semantic landmarks, accessible names, labels, image alternatives, and logical heading order MUST be verified.
- Primary calls to action MUST be visually clear, consistently aligned, and usable with touch input.
- Desktop, tablet, and mobile layouts MUST be tested; horizontal overflow, clipped content, unusably small text, and touch targets below 44 by 44 CSS pixels MUST be corrected or explicitly justified.
- Respect reduced-motion preferences and avoid motion that blocks task completion.

## V. Product Boundaries, Security, and Production Integrity
- Preserve the separation between Patient, Doctor, and Assistant experiences.
- Patient-facing screens MUST NOT provide AI diagnosis or self-diagnosis. Clinical records, odontograms, treatment plans, prescriptions, and doctor-only intelligence remain restricted to authorized Doctor workflows.
- Assistant workflows remain administrative and least-privilege.
- Never weaken authentication, authorization, consent, role checks, domain routing, database configuration, or production integrations to make a UI change pass.
- Do not expose production patient data, credentials, API keys, signing material, or payment secrets in source control, test fixtures, screenshots, or prompts.
- Preserve Android package IDs, release signing configuration, Google OAuth configuration, and existing production auth/database settings unless separately approved.

## VI. Mandatory Spec-First and Live-Deployment Quality Gate
- Every material website change MUST follow the Spec Kit sequence: Constitution â†’ Specify â†’ Plan â†’ Tasks â†’ Implement â†’ Converge.
- The specification MUST be reviewed and approved by the user before Plan and Tasks are authored. Do not implement before approval of the specification and plan/task artifacts.
- Tasks MUST be dependency-ordered, traceable to specification requirements, and have explicit test evidence.
- No task is complete until the production build succeeds, relevant automated and browser tests pass, the approved change is deployed to the live `oralyn.co.in` domain, and the live result is verified at desktop, tablet, and mobile viewports.
- Live verification MUST include all relevant acceptance criteria, navigation, image loading, responsive layout, accessibility checks, and regression checks for authentication, domain routing, and data integrations.
- Never claim deployment or completion without observed deployment status and live browser evidence. Record any blocked or unverified criterion as a gap; do not mark it complete.

## VII. Change Control and Governance
- Work on scoped feature branches and preserve unrelated working changes. Do not push audit work directly to a production branch.
- Make the smallest coherent change that satisfies the approved specification. Do not opportunistically rewrite unrelated applications or integrations.
- The Constitution supersedes local implementation conventions and task notes. Any amendment requires an explicit rationale, version update, and user approval.
- If a requested implementation conflicts with a production safety rule, stop at the boundary and document the conflict before proceeding.

**Version**: 2.0.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
