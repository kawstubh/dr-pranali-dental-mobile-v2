# Oralyn Engineering Constitution

## Product boundaries
- Preserve the separation between Patient, Doctor, and Assistant experiences.
- Patient-facing screens must not provide AI diagnosis or self-diagnosis.
- Clinical records, odontograms, treatment plans, prescriptions, and doctor-only intelligence remain restricted to authorized Doctor workflows.
- Assistant workflows are administrative and least-privilege; do not expose clinical editing or doctor-only intelligence.
- Patient booking remains account-free unless a separately approved product decision changes this.

## Safety and privacy
- Use synthetic test identities and fabricated clinical data only.
- Never put production patient data, credentials, API keys, signing material, or payment secrets in source control, test fixtures, screenshots, or agent prompts.
- Test payments only in sandbox/test mode. Never initiate real charges during automated testing.
- Do not weaken authentication, authorization, consent, or role checks to make tests pass.

## Change control
- Work on feature branches and submit pull requests; do not push tooling experiments directly to production branches.
- Keep Android package IDs, signing configuration, OAuth configuration, and existing production integrations unchanged unless explicitly approved.
- Make the smallest scoped change and preserve unrelated working behavior.

## Verification
- Every user-visible workflow change needs a reproducible test and a clear pass/fail result.
- Test responsive layouts at desktop and mobile breakpoints.
- Verify keyboard access, labels, readable contrast, loading states, empty states, and error handling.
- A successful build is not proof that a workflow works; verify the actual browser/app behavior.
- Record known gaps rather than claiming unverified functionality is complete.
