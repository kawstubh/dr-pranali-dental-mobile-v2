# Oralyn Marketing Website

Isolated Next.js App Router marketing site. The authenticated Vite portal in ../../desktop is a separate protected application and must not be modified by this project.

## Commands

- npm install
- npm run dev
- npm run lint
- npm run typecheck
- npm test
- npm run build

The production build is a static export written to out/. Render must publish apps/marketing/out after the separate production deployment approval gate. Legacy .html routes are emitted with trailingSlash disabled and are verified by the build tests.

## Demo form

Copy .env.example to .env.local and set NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY using the public access key created in the Web3Forms dashboard for hello@oralyn.co.in. Allowlist both oralyn.co.in and www.oralyn.co.in in the Web3Forms form settings. The key is intentionally public per Web3Forms documentation; do not use a private API secret here. The form sends directly from the browser to Web3Forms, which is the recommended static-site integration.

## Scope and release safety

- Marketing-only. Do not change desktop/, mobile apps, backend, authentication, OAuth, API origins, databases, payments, signing, DNS or portal services.
- Do not change the production Render service configuration or push to its auto-deploy branch until the explicit production approval gate.
- Verify public .html routes, anchors and portal handoffs before release.
