# Oralyn quality-tooling setup

This branch prepares the repository for Spec Kit and Magnitude browser testing. It does not alter production application code or deploy by itself.

## 1. Spec Kit

Requirements: Python 3.11+, `uv`, and a supported coding agent.

```powershell
uv tool install specify-cli
specify init . 
```

If Specify reports that the current directory is not empty, follow its existing-project guidance and preserve the files already in this repository. Do not overwrite project files. Select the integration matching the coding agent you actually use.

Start each feature with the Spec Kit constitution already recorded at `.specify/memory/constitution.md`, then use the agent's Spec Kit commands for specify, plan, tasks, implement, and convergence. Review each generated artifact before implementation.

## 2. Magnitude browser testing

Magnitude is a separate test runner; it is not installed by this documentation commit. From a local clone, install and initialize it in the web app/package you intend to test:

```powershell
npm install --save-dev magnitude-test
npx magnitude init
```

Follow the generated setup prompts and the official docs at https://docs.magnitude.run/core-concepts/running-tests. Keep model/provider credentials in local environment variables or your approved secret manager; never commit them.

## 3. First safe Oralyn test scope

Use a staging deployment and synthetic data only:
- Public marketing website: navigation, role cards, image crop/overflow, responsive layout, links and enquiry form validation.
- Patient: public booking discovery and form validation; do not attempt clinical diagnosis.
- Doctor: verify authorized login and doctor-only workspace boundaries with a dedicated test account.
- Assistant: verify reception/admin workflows and confirm clinical controls are not exposed.

Do not automate production sign-in, real patient records, live Razorpay charges, OTP delivery, or any workflow requiring real personal data. Use test accounts and sandbox payment credentials only.

## 4. Pull-request gate

Before merging: review the diff, run the app's existing lint/build/test commands, run the relevant Magnitude tests against staging, and record screenshots/logs with synthetic data. A test run is not considered passed until its final result is inspected.
