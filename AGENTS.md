# AGENTS.md

## Product

Korean Ski is a mobile-first Korean web app for discovering resorts, comparing static seasonal prices, creating ski trips, and coordinating checklists. Anonymous trip creation remains supported. Accounts add a personal trip list and member invitations.

MVP excludes payment, booking fulfillment, live crawling, instructor matching, and live rental inventory.

## Current Stack

- Next.js App Router, React, TypeScript, Tailwind CSS, local shadcn-style components.
- Firebase Authentication and Cloud Firestore for BaaS.
- Cloudflare Workers deployment through OpenNext. Firebase Hosting and Cloud Functions are not used.
- Umami for product analytics; Firestore events for server-side product events.
- Optional Sentry for browser/server exceptions and release source maps; structured Workers Logs remain the baseline.
- Vitest and Playwright.

There is no application Prisma/PostgreSQL runtime, PgAdmin workflow, Auth.js, Coolify app deployment, or current Appwrite runtime. Historical files must not be treated as current architecture.

## Source And Product Rules

- `src/app`: routes and server actions; `src/components`: UI; `src/lib`: business and infrastructure logic; `src/data`: static resort/pricing data.
- Product decisions belong in `docs/product`. Update the relevant document with behavior changes.
- Seasonal data is edited in code and redeployed; do not crawl. Preserve price sources and link to official operation status.
- Follow `docs/design.md`: mobile-first, Pretendard, dark-mode aware, dense and scannable operational screens, one sticky header, accessible shadcn-style controls, no nested-card clutter.
- Firestore collections are created on first write. The client must not read or write application documents directly; keep `firestore.rules` closed to clients and use the Worker service account through the server adapter.

## Auth And Sharing

- Firebase Auth supports Google OAuth and verified email/password accounts.
- Email/password users must verify email before authenticated product features are unlocked.
- Trips start private. Anonymous owners use a high-entropy edit capability URL; raw tokens are never stored.
- Owners may create multiple persistent `read` or `edit` share links. A trip/checklist change does not rotate them. Links can be revoked individually.
- Account owners invite members through Firestore memberships and change/remove their access. Invitation email uses optional Resend settings; without them, the owner copies and sends a seven-day invite URL.
- Firebase service account JSON and `FIREBASE_SHARE_TOKEN_KEY` are secrets. Never commit, print, or expose them to the browser. Shared responses must not expose account data, internal events, token hashes, or raw tokens other than the capability in the current URL.

## Commands

Use `pnpm`.

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm data:validate
pnpm cf:deploy:dev     # dev (korean-ski-dev / dev.seolleil.com)
pnpm cf:deploy:prod    # prod (korean-ski / seolleil.com)
```

- Routine validation is `pnpm typecheck`, `pnpm lint` (0 errors), and `pnpm test`.
- Do not run `pnpm build` routinely. Do not start `pnpm dev` for OCI-agent UI verification.
- Firestore is schemaless; there is no schema migration command.
- `pnpm cf:deploy:dev` / `pnpm cf:deploy:prod` deploy the application and require explicit user authorization. The bare `pnpm cf:deploy` is a production alias; prefer the explicit `:dev` / `:prod` form. Environments are documented in `docs/product/environments.md`.
- CI has no build step (GitHub free-minutes limit). Verify builds locally before pushing, and at main merge.

## Tests And Deployment Verification

- Add the narrowest useful unit, integration, or E2E test for meaningful changes.
- Local E2E builds the standalone app; only run when explicitly needed.
- Production regression: `pnpm test:e2e:production`. It targets `https://seolleil.com`, creates one isolated anonymous trip, and deletes it in cleanup.
- Deployment and verification are separate approvals. Never deploy unless the user explicitly says to deploy.
- After an authorized deployment, only run production Playwright when the user asks to test/verify the deployment.
- When requested, run the production regression suite, then targeted desktop/mobile checks for the changed areas. Inspect console errors, failed requests, overflow, themes, loading/error states, and critical interactions. Clean up generated test data and report evidence and gaps.
- Do not infer permission to fix or redeploy from a verification-only request.

## Coding And Git

- Keep changes scoped, typed, and aligned with existing patterns. Avoid unrelated formatting churn.
- User-facing action failures use the typed error catalog/wrapper in `src/lib/app-error.ts` and actionable Sonner feedback. Never expose infrastructure details or secrets.
- Check `git status --short`; preserve user changes; never commit `.next`, `playwright-report`, or `test-results`.
- Commit focused completed work and push it to `origin/main`. Deployment still requires a separate explicit instruction.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
