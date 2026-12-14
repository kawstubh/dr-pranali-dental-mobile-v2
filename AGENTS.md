# Engineering Agent Instructions — Oralyn

These instructions apply to every AI coding agent and human contributor working in this repository. They adapt Andrej Karpathy's publicly discussed LLM-coding observations into enforceable repository practices; this file is a project policy, not an official Karpathy-authored artifact.

## Core operating principles

1. **Think before coding.** Inspect the relevant files, call sites, data flow, existing patterns, tests, and git diff before proposing a change. State the concrete problem and intended outcome. Do not guess at architecture.
2. **Simplicity first.** Prefer the smallest complete solution. Reuse existing components, hooks, services, and design tokens. Avoid speculative abstractions, duplicate systems, unnecessary dependencies, and broad refactors.
3. **Surgical changes.** Change only what the task requires. Preserve unrelated behavior, branding, navigation, package identifiers, API contracts, and working screens. Never overwrite user work or revert unrelated changes.
4. **Goal-driven execution.** Define observable acceptance criteria before implementation. Run the narrowest relevant checks, then broader checks where practical. Report actual commands and outcomes; never claim a check passed unless it ran and passed.

## Required workflow

- Establish repository, branch, working-tree state, and target environment before editing.
- Read the applicable README, package scripts, local conventions, and existing tests first.
- Trace a feature through UI, state, API, and persistence before changing any layer.
- For bugs, reproduce or isolate the failure and identify the root cause before editing.
- Keep diffs reviewable. Explain each non-obvious change.
- Add or update regression tests for changed behavior.
- Review the final diff for accidental edits, secrets, debug code, generated artifacts, and unrelated formatting.
- If a required check cannot run, state why and mark it **not verified**. Do not substitute assumptions for evidence.

## Oralyn product and safety constraints

- Preserve the separation between Patient, Doctor, and Assistant experiences and their existing authorization boundaries.
- Patient-facing experiences must not expose AI diagnosis or self-diagnosis functionality.
- Clinical AI capabilities are Doctor-only and must remain behind server-side authorization; never rely on UI hiding as access control.
- Do not send real patient data, credentials, tokens, or secrets to test services, logs, prompts, or fixtures. Use synthetic data for tests and demos.
- Do not weaken authentication, RBAC, consent, audit logging, privacy, or data-retention controls to make a test pass.
- Preserve the approved Oralyn brand assets, colors, typography, and layouts unless the task explicitly requests a design change.
- Do not change production configuration, secrets, database contents, deployment settings, or live services without explicit authorization.

## Definition of done

A change is complete only when:
- The requested behavior is implemented in the correct application surface.
- Relevant automated tests and static checks have been run, with results recorded.
- Authorization and patient-data boundaries have been checked for affected paths.
- No unrelated files or behaviors were changed.
- The final diff has been reviewed and limitations are disclosed.

## Communication

Before implementation, summarize the observed cause and minimal plan when the task is non-trivial. At completion, report files changed, behavior changed, tests actually run, results, and any remaining unverified items. Be direct; do not report progress as completion.
