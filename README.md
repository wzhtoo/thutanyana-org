# Thuta Nyana

React + TypeScript + MUI website and an Express + Prisma API for Thuta Nyana Research & Consultancy Services.

Frontend ကို Vercel၊ backend ကို Render၊ PostgreSQL database ကို Neon အတွက် ပြင်ဆင်ထားပါသည်။ Logo အခြေခံ #F27534 gradient theme၊ EN/မြန်မာ/中文 interface၊ resources publishing၊ contact inbox၊ email replies နှင့် notifications ပါဝင်ပါသည်။

Latest application release: [PR #2](https://github.com/wzhtoo/thutanyana-org/pull/2), deployed 29 November 2026. See the [production verification record](document/PROJECT_HISTORY.md#29-november-2026--account-recovery-application-deployed-to-production) for the account menu, password recovery and scroll correction. Email recovery still needs production SMTP; the three-admin security roadmap remains planned work.

## Run locally

Use Node.js 22.12+ (or Node 24) and PostgreSQL 16+. Run commands from the repository root. In Windows PowerShell use `npm.cmd` when execution policy blocks `npm`.

```powershell
npm.cmd ci
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` with your own database URLs. Use a local database or a Neon development branch. Prisma CLI uses `DIRECT_URL`; the running API uses `DATABASE_URL`.

```powershell
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run db:seed
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 15 characters, at most 72 UTF-8 bytes) and `ADMIN_NAME` in `backend/.env`, then:

```powershell
npm.cmd run admin:create -w backend
npm.cmd run dev
```

Open `http://127.0.0.1:5188` and `/admin`. No default or public admin account exists. Remove `ADMIN_PASSWORD` from the environment after creating the account. The creation command does not overwrite an existing password.

To preview just the public frontend, use `npm.cmd run dev -w frontend`. It can show the archived WordPress content without an API; contact forms and admin require the configured backend.

For this checkout's existing isolated local PostgreSQL setup, start or check all services with:

```powershell
npm.cmd run local:start
```

The launcher reads `backend/.env`, starts missing database/API/frontend services and reuses healthy running services. It prints the actual admin URL. See [local preview setup](document/LOCAL_PREVIEW.md) for prerequisites and the current ports. Editing `.env.example` does not configure the runtime.

## Project map

```text
frontend/src/
  admin/                 Dashboard, resources editor, inbox, notifications
  components/            Brand, content renderer, sharing, reusable UI
  hooks/                 API-backed public data
  i18n/                  English, Myanmar, Simplified Chinese interface
  layouts/               Public header, mobile drawer, footer
  lib/                   API client, content helpers
  pages/                 Home, resources, articles, contact, original pages
  styles/                Responsive CSS with legacy Safari fallbacks
  theme/                 MUI brand theme, script typography and language preferences
frontend/public/media/   User logo and copied WordPress files
backend/src/
  config/                Validated environment configuration
  lib/                   Prisma connection, HTTP errors
  modules/               Auth, posts, messages, notifications
  services/              SMTP delivery
backend/prisma/          Schema, SQL migration, idempotent import seed
backend/test/            API workflow and real PostgreSQL integration tests
api/                     Vercel same-origin API proxy and social metadata
shared/content/          Normalized original WordPress content
scripts/                 WordPress import, redirects and sitemap generation
document/                History, deployment, workflow and continuation notes
```

## Verify

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:database -w backend
npm.cmd run build
npm.cmd audit
```

The database integration test needs an isolated, migrated and seeded test database. CI supplies PostgreSQL and runs the seed twice to verify idempotency. Never run test workflows against production.

See [deployment](document/DEPLOYMENT.md), [project history](document/PROJECT_HISTORY.md), [workflow](document/WORKFLOW.md), [content migration](document/CONTENT_MIGRATION.md) and [future Codex sessions](document/CODEX_CONTINUATION.md).

For current delivery status and launch tasks, read [remaining work](document/REMAINING_WORK.md). Use the [prepared Pull Request title and description](document/PULL_REQUEST_DRAFT.md) before merging the handoff branch; future changes follow the documented branch/PR workflow.

For the owner's planned protections for three administrators, read the [Admin security roadmap](document/ADMIN_SECURITY_ROADMAP.md). It records future TOTP, provisioning, role/active checks, account lockout and audit-log requirements separately from implemented features.

For the current machine-local admin preview, see [local preview](document/LOCAL_PREVIEW.md).

The public website uses one-page section navigation: Home, About, Services, Resources and Contact. Start it with `scripts/start-preview.cmd` or the frontend dev command. Individual resource article URLs remain available for sharing.
