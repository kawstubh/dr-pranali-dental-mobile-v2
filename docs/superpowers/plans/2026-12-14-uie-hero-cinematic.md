# UIE Hero and Cinematic Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the UIE hero motion and four-scene walkthrough without changing other page sections.

**Architecture:** Extend the existing single-page HTML with inline CSS/SVG scene compositions and the existing vanilla-JS scene controller. No external runtime or video host is added.

**Tech Stack:** HTML, CSS animations, inline SVG, vanilla JavaScript, Node.js built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-14-uie-hero-cinematic-design.md`

## Global Constraints
- Preserve current hero text, four intelligence modules, and four scene narratives.
- Work only in `temporary-sites/oralyn/uie/index.html` plus a focused regression test.
- No external dependencies, third-party media hosts, or patient data.
- Honor `prefers-reduced-motion`.

## Review Focus
- Reduced-motion users must still see all scene content without animation.
- Narrow mobile viewports must not clip scene cards or hero nodes.
- Repeated Play/Pause actions must not create overlapping timers.
- Selecting a scene while playing must stop playback and sync the active button.
- Scene transitions must update copy, panel rows, visual state, and accessible status together.

---

### Task 1: Pin the hero and scene requirements with a failing regression test

**Files:**
- Create: `tests/uie-hero-cinematic.test.cjs`
- Modify: none

**Interfaces:**
- Consumes: `temporary-sites/oralyn/uie/index.html`
- Produces: static regression checks for hero motion, four distinct scene layers, reduced-motion rules, and playback wiring.

- [ ] **Step 1: Write failing tests** for the animated hero dataflow, four distinct visual scene states, reduced-motion support, and scene controller wiring.
- [ ] **Step 2: Run the test** with `node --test tests/uie-hero-cinematic.test.cjs`; confirm expected failures because the new visual layers do not exist.
- [ ] **Step 3: Commit the test** only after confirming the red state.

### Task 2: Upgrade the hero engine animation

**Files:**
- Modify: `temporary-sites/oralyn/uie/index.html`
- Test: `tests/uie-hero-cinematic.test.cjs`

**Interfaces:**
- Consumes: existing `.uie-hero-stage`, `.uie-stage-core`, `.uie-stage-ring`, and four `.uie-node` elements.
- Produces: decorative `.uie-hero-dataflow` SVG layer and scoped motion styles.

- [ ] **Step 1: Add the failing assertion** for the dataflow layer and motion keyframes if not already covered.
- [ ] **Step 2: Run the focused test** and confirm it fails.
- [ ] **Step 3: Implement** animated connection paths, restrained core pulse, floating module motion, and a static reduced-motion fallback.
- [ ] **Step 4: Run the focused test** and confirm it passes.

### Task 3: Build four distinct cinematic scene compositions

**Files:**
- Modify: `temporary-sites/oralyn/uie/index.html`
- Test: `tests/uie-hero-cinematic.test.cjs`

**Interfaces:**
- Consumes: existing `data-scene` controls and the four scene data objects.
- Produces: four `[data-film-visual]` scene panels, with the active scene synchronized to the existing controller.

- [ ] **Step 1: Add failing assertions** that each scene has a unique visual panel and that the controller updates the active visual state.
- [ ] **Step 2: Run the focused test** and confirm it fails.
- [ ] **Step 3: Implement** four visual compositions: patient record + imaging; treatment options + editable plan; specialist + supplier network; procedure checklist + inventory readiness.
- [ ] **Step 4: Update the controller** to set the active visual state with copy, chips, panel rows, and accessible status.
- [ ] **Step 5: Run the focused test** and confirm it passes.

### Task 4: Verify responsive behavior and interaction safety

**Files:**
- Modify: `temporary-sites/oralyn/uie/index.html`
- Test: `tests/uie-hero-cinematic.test.cjs`

- [ ] **Step 1: Add failing assertions** for reduced-motion and responsive layout rules.
- [ ] **Step 2: Run the focused test** and confirm it fails.
- [ ] **Step 3: Implement** responsive scene layout, reduced-motion fallback, and single-timer playback behavior if needed.
- [ ] **Step 4: Run** `node --test tests/uie-hero-cinematic.test.cjs` and confirm all tests pass.
- [ ] **Step 5: Run** `git diff --check` and inspect the diff to confirm no unrelated section changed.
- [ ] **Step 6: Commit and deploy** to the existing `temporary-public-sites` branch, then verify the deployed page returns HTTP 200 and serves the new hero/scene markers.
