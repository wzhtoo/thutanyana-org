# Current local preview

29 November 2026: the local `feat/account-recovery` revision adds the avatar account dropdown, shared session state, Forgot password and Reset password pages. The additive migration is applied to the existing loopback-only development database, and the API was restarted through the launcher. `/api/auth/options` currently returns `passwordReset: false` because local SMTP is not configured; the recovery page displays an availability notice. No actual email delivery or browser/device visual QA is claimed. The full reset workflow was verified with captured mail in a separate disposable PostgreSQL test database. Production application release d9149b9 is deployed; see the release result in PROJECT_HISTORY.md. Production SMTP is also absent.

- Current website: `http://127.0.0.1:5189/`
- Current admin: `http://127.0.0.1:5189/admin`
- API: `http://127.0.0.1:4000`
- Isolated local PostgreSQL cluster: `.local/postgres`, port 15432. This is separate from the existing system PostgreSQL service on port 5432. The previous 55432 port is now inside a Windows reserved range; the same database files were restarted on 15432 without resetting data.

A local administrator was created on the user's request. Its password is stored as a bcrypt hash in the local database; login credentials are delivered privately in the task reply and are never committed. The owner later created a separate production administrator through the interactive setup helper and confirmed production login; production credentials are not stored here.

The database, API and frontend are running on loopback. Actual login, authenticated account lookup, admin resource retrieval and logout were verified through the frontend proxy on port 5189 using the existing local account. The password was not changed.

The latest public preview is a single continuous page with clean section URLs: `/`, `/about-us`, `/services`, `/resources` and `/contact-us`. Old hash URLs automatically change to their matching clean path. Direct loads and browser history keep section scrolling. Services run as hidden background processes, with process IDs and logs under ignored `.local` files.

The current revision uses one shared orange-accent brand with neutral ivory Light, peach/cream Warm and black/charcoal Dark appearances. Public/admin/login share the same canvas per appearance, and slimmer orange scrollbars style supported native scroll areas (6px WebKit fallback). The shared three-choice dropdown persists the supported choice, defaults to Warm for new visitors, and keeps logo colours fixed with separate symbol/name/descriptor and no combined background rectangle; desktop headers and mobile left drawers expose the control. Logo/wordmark/tagline, original submenu groups and versioned About portraits remain. Originals and edit prompts are documented in `IMAGE_EDITS.md`. Refresh with Ctrl+F5 to load the latest revision.

To start or check the complete local application from the repository root:

```powershell
npm.cmd run local:start
```

This Node launcher reads the ignored `backend/.env`, verifies the existing local development database configuration, starts missing PostgreSQL/API/frontend services, reuses running services, and checks API/database readiness through the frontend proxy. It does not create/reset accounts, migrate/seed data or change Windows execution policy. It builds the backend before starting a missing API. The existing machine-local `.local/start-api.cmd` delegates to this command as well.

`backend/.env.example` is a template; editing it does not configure the running API. Actual local settings are in `backend/.env` and are not committed. No admin password is needed in that runtime file for login to the already-created account. For another machine or a fresh clone, follow the standard environment/database/admin setup in `README.md` before using the launcher; it expects the existing `.local/postgres` cluster and matching PostgreSQL binaries.

To start the frontend again:

```powershell
npm.cmd run dev -w frontend
```

Vite defaults to port 5188 and can fall back to 5189 when it is occupied. The development API accepts those two ports on `127.0.0.1` and `localhost`, in addition to the earlier 5173 origin and the configured `FRONTEND_URL`. Production still uses only its configured origin. The local launcher uses the port in `FRONTEND_URL`, or accepts an explicit supported port with `npm.cmd run local:start -- 5188`. Its strict-port option avoids silently opening a third preview.

`.\scripts\start-preview.cmd` and `npm.cmd run dev -w frontend` launch only the frontend. For admin login/contact, use the complete local launcher above. The Node-based launcher also works on this machine where PowerShell `.ps1` execution is disabled; no policy change is required.
