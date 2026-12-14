# UIE Hero and Cinematic Journey — Design

## Intent
Upgrade the existing UIE hero and its four-scene walkthrough so the first screen communicates a premium, connected healthcare intelligence engine and the walkthrough tells one coherent patient-to-practice story.

## Goals
- Retain the current hero headline, left-side copy, navigation, four intelligence labels, and Oralyn navy/teal/champagne identity.
- Animate the existing right-side UIE engine with restrained orbital motion, pulsing connections, and depth.
- Upgrade the existing four-scene walkthrough (Understand, Plan, Coordinate, Prepare) with distinct scene-specific visual states and transitions.
- Keep the walkthrough interactive: scene selection, play/pause, timed progression, and status updates.
- Keep desktop and mobile layouts responsive and honor reduced-motion preferences.

## Non-goals
- Do not reorder or rewrite other UIE sections.
- Do not create a second walkthrough or add unrelated content.
- Do not imply the illustrative demo is a live patient record or a validated clinical output.
- Do not add a third-party video host, runtime dependency, or external media request.

## Approaches
1. Replace the hero with an externally hosted MP4 and embed it. This can look cinematic but adds hosting, loading, and mobile/autoplay dependencies, and the approved four-scene interactive controls would still need a separate implementation.
2. Retain the existing HTML/CSS/SVG implementation and make it a self-contained motion-led hero plus four distinct interactive scene compositions. This preserves the approved page structure, works without a video host, and keeps the scene controls meaningful. **Selected approach**, following the accepted direction to animate the hero engine and upgrade the existing walkthrough.

## Constraints and implementation choices
- Work only in `temporary-sites/oralyn/uie/index.html`.
- Preserve existing hero copy and all four scene descriptions.
- Use inline HTML/CSS/SVG and the existing vanilla JavaScript; no new dependencies.
- Provide static, readable scene states when reduced motion is enabled.
- Label scene content as illustrative and keep doctor approval language.

## Acceptance
- Hero engine shows visible but restrained motion on desktop and mobile.
- Each walkthrough scene has its own visual composition and matching copy/panel.
- Manual scene selection and play/pause work; playback stops after scene four.
- No overflow at narrow mobile widths; reduced-motion disables nonessential animation.
- Existing sections outside the hero and walkthrough remain unchanged.
