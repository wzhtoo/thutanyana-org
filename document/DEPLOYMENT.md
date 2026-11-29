# Deployment: Neon → Render → Vercel

For an ordered dashboard walkthrough in Myanmar, use [VERCEL_PRODUCTION_MY.md](VERCEL_PRODUCTION_MY.md). It includes the initial Vercel domain, Render setup, production administrator, local-content boundary, verification and custom-domain cutover. The latest application release is recorded under Current deployment state below.

## 1. Neon PostgreSQL

1. Create a project and a separate development branch for testing.
2. Copy the pooled connection URL into backend `DATABASE_URL`.
3. Copy the direct connection URL into `DIRECT_URL`. Keep `sslmode=require` in both URLs. The PostgreSQL driver uses a maximum pool size of five.
4. Store these values in Render's environment, not Git or Vercel's browser variables.
5. Run `npm run db:migrate` and `npm run db:seed` against the selected deployment database. The seed preserves previously imported/edited records.

Prisma 7 configuration is in `backend/prisma.config.ts`. The database URLs do not belong in `schema.prisma`.

## 2. Render API

Connect this repository to a Render Web Service or use `render.yaml`. Root directory is the repository root.

| Setting        | Value                                                                                 |
| -------------- | ------------------------------------------------------------------------------------- |
| Runtime        | Node `24.x` (`NODE_VERSION`), within the repository's supported Node range            |
| Build          | `npm ci --include=dev && npm run build -w backend`                                    |
| Start          | `npm run db:migrate -w backend && npm run start -w backend`                           |
| Health check   | `/api/ready`                                                                          |
| `NODE_ENV`     | `production`                                                                          |
| `FRONTEND_URL` | Exact Vercel production origin, e.g. `https://thutanyana.org`                         |
| `DATABASE_URL` | Neon pooled PostgreSQL URL                                                            |
| `DIRECT_URL`   | Neon direct PostgreSQL URL                                                            |
| `TRUST_PROXY`  | `2` for the Vercel → Render path; verify actual proxy hops in the selected deployment |

Run the seed once from a secure local shell or Render shell with the deployment environment. Create an administrator with `npm run admin:create -w backend` after setting the three `ADMIN_*` variables. Remove `ADMIN_PASSWORD` afterward. No environment values should be printed or pasted into chat.

The start command applies checked-in migrations before starting the service; new migrations should remain backward compatible when old and new instances overlap. The blueprint retains `plan: free` for previews. Select a paid, always-on instance for production and the dashboard Shell used for seed/admin setup; free services can sleep and do not offer Shell access. Configure SMTP with your provider's supported TLS port; providers and hosting plans can restrict outbound SMTP. [Render free limits](https://render.com/docs/free), [Shell access](https://render.com/docs/ssh).

The local database is independent of Neon. Local accounts, newly authored posts, drafts and messages are not migrated by the WordPress seed. Create a separate production administrator. The sample article can be recreated from `document/examples/SAMPLE_POST.md`; its checked-in cover is deployed with the frontend.

## 3. Vercel frontend

Set a random 32+ character `API_PROXY_SECRET` on both Render and Vercel. The Render blueprint generates one; copy that value into Vercel's server-only environment. Production requests to the Render API require this header through the Vercel proxy. Do not prefix this variable with `VITE_`.

Import the repository. Keep the Vercel project root at the repository root so `/api` functions and `shared` content are included.

| Setting        | Value                                                                          |
| -------------- | ------------------------------------------------------------------------------ |
| Framework      | Vite                                                                           |
| Install        | `npm ci`                                                                       |
| Build          | `npm run build -w frontend`                                                    |
| Output         | `frontend/dist`                                                                |
| Node           | `24.x`                                                                         |
| `BACKEND_URL`  | Render origin, e.g. `https://thutanyana-api.onrender.com` (no trailing `/api`) |
| `SITE_URL`     | Canonical frontend origin, e.g. `https://thutanyana.org`                       |
| `VITE_API_URL` | Leave unset                                                                    |

`vercel.json` preserves React routes, redirects old WordPress article URLs, sends `/api/*` through a same-origin server function and renders article-specific Open Graph/Twitter metadata. The proxy preserves secure cookies so older Safari does not need third-party cookies.

For a preview deployment, use a separate backend whose `FRONTEND_URL` matches that preview's exact origin. Production intentionally does not allow every Vercel preview origin.

Redeploy after changing environment variables. When moving from the assigned `.vercel.app` production origin to `https://thutanyana.org`, update Render's `FRONTEND_URL` and Vercel's `SITE_URL`, then deploy both. Use the canonical domain for subsequent admin writes. Add both apex and www in Vercel Domains, redirect www to apex, and use the exact DNS records shown in that project's dashboard while preserving mail records. [Vercel environment changes](https://vercel.com/docs/environment-variables/managing-environment-variables), [Domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain).

## 4. Email replies

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` on Render. For port 465 use `SMTP_SECURE=true`; for STARTTLS on 587 use `false`. Use an authenticated sender and complete the provider's SPF/DKIM setup.

Until those settings are present, the admin inbox shows a configuration notice and disables Send. Replies are sent as plain text, with delivery failures recorded. If a send times out, check provider delivery logs before retrying.

### Administrator password recovery

The account dropdown shares browser session state across the public site and admin panel. Signed-out visitors see Sign in; signed-in administrators see their name/email, Admin panel, View website and Sign out. The mobile public menu includes the account control; mobile admin keeps its avatar in the header and language/appearance in the existing left drawer.

The login page links to `/admin/forgot-password`; emailed links open `/admin/reset-password`. Recovery reuses the SMTP settings above and the exact Render `FRONTEND_URL` to construct trusted links. No new credential or environment variable is required. Without SMTP, the recovery page explains that recovery is unavailable rather than claiming an email was sent. Mail transport readiness means configured settings; delivery still needs a provider/inbox smoke test.

Apply migration `20261129000000_password_recovery` before the updated API starts (the Render start command already runs checked-in migrations). It adds only the `PasswordReset` table. New accounts and reset passwords share a minimum of 15 Unicode characters and maximum of 72 UTF-8 bytes; existing passwords continue to work until changed. Token hashes are stored in the database, links expire after 15 minutes, and consumption/password update/session revocation happen in one transaction. All existing sessions are revoked after a successful reset. Links use a URL fragment, are removed from the address bar after loading, and are not consumed by GET/email scanners. Recovery responses do not disclose account existence; requests are throttled per IP and per account (the latter persists in PostgreSQL).

Review and merge the feature PR before production release. Deploy the backend/migration first, then the frontend. Verify with a dedicated administrator account: request a reset email, open the actual inbox link, reject an expired/reused link, set a matching strong password, confirm old sessions are rejected, and sign in/out with the new password through the account dropdown. Inspect mail-provider logs for accepted/delivered messages; an HTTP 202 is an accepted request, not proof of delivery. On rollback, retain the additive table and roll back application releases; do not drop data or reset the database.

## 5. Verify before domain cutover

1. `/api/ready` returns 200 on the deployed service.
2. Home, all original pages and resource articles display their copied images/PDFs.
3. Admin sign-in, draft, publish, edit, archive and sign-out work through the Vercel origin.
4. A test contact submission appears in Inbox and Notifications.
5. Send a reply to your own test address and verify receipt and sender authentication.
6. Check Facebook/LinkedIn/X previews on a deployed article URL.
7. Check a physical iPhone 7 (iOS 12.5+), 375 × 667 layout, keyboard interaction, language selection, left hamburger and all Light/Warm/black Dark appearances, unchanged logo colours and the shared theme dropdown.
8. Update DNS only after the preview is accepted. Keep a backup of the WordPress site and database.

## Current deployment state

The account menu/password recovery/sign-in-scroll application release `d9149b9` is live through [PR #2](https://github.com/wzhtoo/thutanyana-org/pull/2). Vercel, production CI, public frontend assets, backend readiness, anonymous admin denial and the new reset-token database lookup were verified on 29 November 2026. See [the release result](PROJECT_HISTORY.md#29-november-2026--account-recovery-application-deployed-to-production) for evidence and limits. Production SMTP is absent (`passwordReset: false`), so configure and verify delivery before relying on email recovery. The custom-domain cutover and future security controls remain separate work.

### Initial deployment context

The owner has deployed the frontend at https://thutanyana-org.vercel.app, created a Vercel-managed Neon database and deployed the Render API on a Free instance. Vercel's /api/ready returned HTTP 200 with status ready after the owner configured the server-only proxy variables and redeployed. The owner successfully created the production administrator with the local helper and confirmed that sign-in works; the supplied dashboard shows nine published resources. Full editorial, contact and SMTP smoke tests remain outstanding. For Free instances without Shell, run `npm.cmd run production:admin` from the local repository when a new administrator is needed: it prompts for a production Neon URL and new credentials without echo, reuses the existing create-admin/seed CLIs, and does not edit local environment files. Do not rerun account creation just to look up an existing password. No production password is embedded or automatically assigned. See VERCEL_PRODUCTION_MY.md for both Free/local and paid/Shell paths. No production secrets were supplied in chat and no domain cutover was performed. Node 24.x is explicitly selected instead of relying on provider defaults.

Track remaining launch tasks and owner acceptance in [REMAINING_WORK.md](REMAINING_WORK.md). Future changes follow the branch/PR workflow in [WORKFLOW.md](WORKFLOW.md); this documentation PR does not retroactively review earlier production revisions.

References: [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Express on Render](https://render.com/docs/deploy-node-express-app), [Prisma with Neon](https://neon.com/docs/guides/prisma), [Prisma 7 configuration](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference).
