# Project history

## 29 November 2026 — Account recovery application deployed to production

- Application release: [PR #2](https://github.com/wzhtoo/thutanyana-org/pull/2), merged as `d9149b93333a5f19d5967a2ba3924e33b95d8b7e` with the requested `initial commit` subject. The owner explicitly authorized production deployment. The unrelated local `backend/.env.example` edit was excluded and preserved.
- Both feature-branch Verify runs passed; the [production-main Verify run](https://github.com/wzhtoo/thutanyana-org/actions/runs/46220338697) also passed. The [Vercel production deployment](https://vercel.com/wzhtoos-projects/thutanyana-org/AGVzuDx8CdTSBNLaTQcDGG8UJK66) reports success. Local release checks passed root typecheck, 20 tests, fresh isolated PostgreSQL migrations/double-seed/two integration workflows, and modern/legacy frontend plus backend builds.
- Verified through https://thutanyana-org.vercel.app/: home/admin/recovery routes return 200 and the served frontend entry bundle matches the local release build (`index-BZdM942J.js`). `/api/ready` returns 200/ready; `/api/auth/options` returns 200 with `passwordReset: false`; anonymous `/api/auth/me` and `/api/admin/posts` return 401. A syntactically valid but unknown random reset token returns the expected 400 invalid/expired-link response, confirming the new backend's PasswordReset lookup works without changing any account or password. Frontend deployed before Render finished; both were verified afterward.
- Production SMTP is not configured: password recovery correctly shows an availability notice. Actual inbox delivery and authenticated production sign-in/out with the owner's credentials were not retested. Browser host remains unavailable; desktop/mobile/physical old-Safari visual QA is not claimed. No production seed, account creation, credential change, DNS cutover or database reset was performed. Independent backup/recovery setup remains on the launch checklist; this release added only the backward-compatible PasswordReset table.
- The public website and public GitHub PR are ready for the owner's software-engineer reviewer. TOTP 2FA, database role/active checks, five-failure lockout and audit logging remain the documented [future security plan](ADMIN_SECURITY_ROADMAP.md), not completed release controls. This entry is the application-release result; any following documentation-only closeout commit does not change the application build.

## 29 November 2026 — Production release authorized

- The owner approved deployment of the accepted account dropdown, SMTP-backed password recovery and admin sign-in scroll correction, and asked whether the result is ready to show a software-engineer reviewer. The five-control admin security roadmap remains planned follow-up work.
- Release scope is the existing feat/account-recovery application/schema/docs work. Preserve the owner's unrelated backend/.env.example change; do not export local environments, administrator credentials or local database data. Use the current GitHub PR/Verify workflow and existing Vercel/Render deployments; retain the additive PasswordReset migration for rollback compatibility.
- Deployment evidence and remaining SMTP/device verification are to be recorded with the release result. This authorization entry alone is not proof that production deployment has completed.

## 29 November 2026 — Recorded future administrator security requirements

- The owner requested a written plan for three admins: TOTP 2FA, closed public registration/internal provisioning, database role/active authorization, five failed passwords followed by a 15-minute account lockout, bcrypt/Argon2id password hashing and security/action audit logs.
- Added ADMIN_SECURITY_ROADMAP.md as the single requirements source with current-code status, shared-guard/session integration, bcrypt reuse, 2FA-safe password recovery and acceptance checks. Distinguished today's 10-attempt/IP limit from the planned per-account lockout and existing opaque sessions from JWTs; no guarantee of production security is claimed merely from a feature list.
- Linked the plan from remaining work, continuation and README so later sessions find it. This batch edits documentation only; previous account-recovery/scroll work and the owner's environment-example edit are preserved. Validation is local Markdown links, relevant anchors and whitespace/diff review; application checks are not rerun or claimed for these prose-only edits.

## 29 November 2026 — Administrator sign-in scroll position

- The owner reported desktop sign-in arriving at Overview without returning to the document top; mobile appeared to start at the top. Overview is the intended post-login destination.
- AdminLayout's previous scroll effect depended only on the pathname, so replacing the login form with the dashboard at the same `/admin` URL did not trigger a reset. The owning effect now also responds to session readiness and user ID, runs before paint, and temporarily disables smooth scrolling for an immediate top reset. Background account/data refreshes do not reset the viewport. Public section navigation is unchanged.
- Validation: frontend typecheck and modern/legacy production build passed, as did `git diff --check`. Browser availability was checked again; the browser access host remains unavailable, so desktop/mobile visual confirmation is pending. The existing Vite preview picks up the source change. No backend, database or production deployment change is part of this correction.

## 29 November 2026 — Account menu and administrator password recovery

- Replaced the inert admin avatar with the shared accessible account dropdown: identity, Admin panel, View website and Sign out. Guests see Sign in; browser session state is shared across public/admin headers and mobile drawers, with cross-tab refresh. Existing Light/Warm/Dark, all three languages and original brand assets are retained. Mobile admin keeps account access visible and moves language/appearance to its existing drawer.
- Extracted reusable PasswordField/AuthPage components and added Forgot password and Reset password pages. Shared auth validation owns normalized email and new-password policy (15 Unicode characters minimum, bcrypt-safe 72 UTF-8 byte maximum), also used by setup CLIs. Existing passwords continue to authenticate.
- Added an additive PasswordReset migration, hashed 15-minute single-use tokens, trusted-origin fragment links, consistent account-agnostic responses, IP throttles and persisted per-account cooldown. User-row locking serializes login/reset operations; reset consumption, password change and all-session revocation commit together. SMTP and mail transport are reused, without sending passwords in email. Recovery explains unavailable SMTP instead of claiming delivery.
- Prepared on `feat/account-recovery` from the current checkout. Preserved the owner's unrelated `backend/.env.example` edit. No production database, cloud setting, credential or deployment has been changed; the owner-review PR workflow remains in force. Operational notes and the API-process email job reliability boundary are recorded in ARCHITECTURE/DEPLOYMENT.
- Validation: root typecheck passed; all 20 root tests passed; both real PostgreSQL integration workflows passed against a newly created disposable loopback-only database after both migrations and two seeds. Recovery tests cover replay, expiry, confirmation/password validation, concurrent consumption, all-session revocation, cooldown persistence, failed delivery invalidation and canonical link construction. Final modern/legacy frontend and backend production builds passed, as did `git diff --check`. Browser QA was attempted but the browser access host is unavailable; desktop/mobile/physical Safari and real SMTP delivery are not claimed.
- Local preview closeout: applied the additive migration only to the validated loopback development database on port 15432 and restarted this checkout's API through the existing launcher. The existing frontend at `http://127.0.0.1:5189` was reused. Its proxy returns ready (200), recovery configuration (200, disabled because local SMTP is absent), and unauthorized (401) for anonymous account/admin data. Both recovery SPA routes return 200. Existing account passwords/content were not changed. No production rollout or PR submission has occurred.

## 28 November 2026 — Delivery handoff and next-release PR preparation

- The owner accepted the current result and requested a wrap-up, Markdown record of remaining work, and prepared GitHub PR text to edit before the next production release.
- Added REMAINING_WORK.md as the current status/acceptance checklist: the Vercel site, Render API, Neon and owner-confirmed admin sign-in already work; custom-domain cutover, full production editorial/contact/SMTP/social checks and physical iPhone/Safari QA remain. Recorded known source/media and local-to-production content limitations through existing guide links.
- Added PULL_REQUEST_DRAFT.md for the documentation-only handoff branch and a reusable .github/pull_request_template.md. Updated workflow, continuation, deployment status and README. Kept application code, assets, credentials and database schema unchanged.
- Prepared these changes on docs/production-handoff rather than pushing to main. The owner can edit the PR description before submitting, review CI, and merge when ready. No PR submission, production merge, DNS change or cloud-setting mutation is part of this handoff. Historical application changes already on main are not new changes in this PR.
- Validation for this documentation batch: local Markdown links and git diff --check. Application baseline 7390801 previously passed eighteen root tests, frontend typecheck/modern/legacy build and GitHub CI; those are historical results, not a substitute for the handoff branch's own CI.

## 28 November 2026 — Initial implementation

Requested migration from the owner's WordPress website to React/TypeScript + MUI, with a professional frontend/backend structure, Prisma, Vercel/Render/Neon deployment configuration and original content preservation.

### Delivered

- npm workspace structure with frontend, backend, shared content, deployment functions, migration scripts, CI and documentation.
- Branded responsive public homepage; original informational pages; searchable/category-filtered resources; article detail and social sharing; contact form.
- Supplied logo copied unchanged. Blue/cyan/orange light theme and an ocean blue/teal dark theme without black theme surfaces, borders or overlays.
- EN/Myanmar/Simplified Chinese interface and homepage text; optional per-post language variants. Historical prose retains the original language.
- Admin layout with header, sidebar, footer, overview, draft/publish/archive resources, modern Markdown/HTML editor, cover library, preview, inbox, SMTP reply state and notification bell.
- Prisma PostgreSQL schema and initial migration for users, sessions, posts, pages, messages, replies and notifications. Idempotent WordPress seed.
- Vercel API proxy with same-origin cookies; server-generated social preview metadata; original article redirects; sitemap and robots generation.
- Render blueprint and environment examples; Neon pooled/direct connection separation.
- Source snapshot: 18 pages, 9 posts, 118 media records, 292 copied image/PDF files. One original PDF returned 404; external video files remain on the WordPress host.

### Validation

- TypeScript checks passed for frontend, backend and Vercel functions before the final dependency refresh.
- API workflow tests passed: authentication/origin validation, resource publishing, contact/notifications, SMTP retry states and social metadata escaping.
- A separate PostgreSQL 17 test cluster was created under ignored `.local/postgres`, using port 55432. No existing database was changed.
- Initial migration, two seed passes and the real PostgreSQL integration workflow passed.
- Frontend modern/legacy production bundles built successfully. A Windows Prisma DLL lock during concurrent API execution was resolved by stopping the owned development server before regeneration.
- Browser UI inspection was attempted; the computer-use browser host reported unavailable. No screenshots or physical iPhone verification were claimed.
- Final check outcomes and Git delivery are recorded below after verification.

### Final verification

- Clean `npm ci` completed using the checked-in lockfile.
- Final Prisma version: 7.10.1 with PostgreSQL driver adapter. Patched Nodemailer, Zod and React Router versions are installed. Effect 3.22.5 is pinned/overridden for the Prisma CLI dependency; `npm audit` reports **0 vulnerabilities**.
- `npm run typecheck` passed for the frontend, backend and Vercel functions.
- `npm test` passed all three API/security/sharing workflows.
- `npm run test:database -w backend` passed the real PostgreSQL workflow, including login cookies and writes through the actual Vercel proxy handler over local HTTP.
- `npm run build` passed for modern/legacy frontend bundles and the compiled backend.
- The compiled backend started successfully, `/api/ready` returned ready and `/api/posts` returned the nine imported published articles.
- All 292 local image/PDF hashes match the media manifest. The supplied logo's hash matches its source file exactly.
- The original credentials video is retained as an external link. One historical Facebook-hosted careers image remains at its original external URL; the original image/PDF archive contains all recoverable WordPress-hosted images/PDFs.
- Git commit subject is `initial commit`. The repository uses the owner's public GitHub noreply identity for the local commit configuration.

### Remaining external setup

- Vercel, Render and Neon integrations were found but were not connected during implementation. Cloud deployment and domain cutover have not happened.
- Production database URLs, SMTP settings and a production admin account are still to be configured through secure environment settings.
- Historical article/page translation requires reviewed editorial content. Full historical translations are not claimed.
- Real SMTP delivery and physical iPhone 7/old Safari verification remain deployment checks.

### Commit convention

The requested subject for this delivery is exactly `initial commit`. No AGENTS.md file is created.

## 28 November 2026 — Orange identity and local administrator

- The user selected the orange of the existing Explore our services button (`#F27534`) as the shared brand accent for the public website and admin panel.
- Replaced the flattened header image with three independent elements: the existing quill symbol, the editable Thuta Nyana wordmark and the Research & Consultancy Services descriptor. The original full logo remains preserved.
- Added locally served Manrope, Noto Sans Myanmar and Noto Sans SC fonts. Reworked typography, warm surfaces, spacing, service/resource cards, dashboard metrics, sidebar and buttons. The dark theme now uses warm plum surfaces without black. Previous ocean preferences migrate to the new dark theme.
- Added staggered hero entrances, scroll reveals, card/image hover effects and gentle photo-caption motion. Reduced-motion preferences disable these effects; browsers without IntersectionObserver show the content immediately.
- Created a local administrator in the isolated development database. Credentials are not in Git. See `LOCAL_PREVIEW.md` for the current preview and manual startup instructions.
- Development API binding is restricted to loopback; production still binds the hosting service interface. Vite's default port is now 5188 and development origins accept both 5188 and the earlier 5173.
- Automatic backend startup was rejected by execution approval review with `blocked by policy`. The frontend remains available; a machine-local manual launcher is supplied for the user. No auth bypass was added.
- Browser inspection was attempted again, but the browser access host remained unavailable. Final checks for this revision are recorded after validation.

### Revision verification

- Local administrator creation and bcrypt password verification completed successfully against the isolated database. Passwords were not written to the repository.
- TypeScript checks, the modern/legacy production build, three API workflows and the PostgreSQL integration workflow passed. `npm audit` reported zero vulnerabilities.
- Website, `/admin`, the updated entry module, orange stylesheet and separate logo mark returned HTTP 200 from port 5188. Full browser visual inspection remains unavailable.
- The frontend preview and local database remain running for the user. The API is not running because automatic startup was rejected; `.local/start-api.cmd` is provided for manual use.

## 28 November 2026 — Single-page navigation and gradient canvas

- The preview process was no longer listening. Restarted Vite as a hidden background process on loopback port 5188, with PID and logs in ignored `.local` files. Added `scripts/start-preview.cmd` for a user-controlled restart.
- Converted the main website to one continuous Home, About, Services, Resources and Contact page. Primary desktop/mobile navigation uses section anchors with sticky-header offsets, active-section feedback and repeatable Home scrolling.
- Existing core URLs redirect to their matching section. Individual resource articles keep their sharing URLs; the full library remains accessible at `/resources/library`. Original source pages remain in the archive.
- About now shows each of the three original directors in a separate portrait-left/biography-right row. Mobile layouts stack those rows. Full biographies, consultancy team names and original company story are preserved.
- Service details open in a dialog within the page. Resource search/filter and the contact form are embedded in the main page.
- Replaced the native language select with an accessible, keyboard-operated MUI menu showing native language names and a selected-language check.
- Removed navigation underlines. Mouse clicks no longer leave the previous large focus rectangle; keyboard users retain a visible focus indicator.
- Applied a `#F27534` gradient background and coordinated blue/cyan from the supplied logo across the public and admin design system. No black surfaces were introduced.
- Browser inspection was attempted, but the browser access host remained unavailable. Validation includes TypeScript/build checks, section-scroll calculations, original director data and local HTTP responses; full browser layout verification is not claimed.

### Single-page verification

- Full TypeScript checks and the modern/legacy frontend build passed. The existing three API workflow tests passed.
- Checked all five section IDs, the Home scroll target, sticky-header offset, reduced-motion scroll mode and the three original director records with a local Node check.
- Main preview and updated source assets returned HTTP 200. The hidden preview process remained listening on port 5188 throughout the final checks.
- Core-page redirects and article/library route ordering are included in the Vercel configuration. The single-page source is documented for future Codex work.

## 28 November 2026 — Original submenus, one brand theme and restored portraits

- Adopted the owner's DRY, single-source-of-truth, reusable UI, separation-of-concerns and per-batch duplicate audit rules. Recorded ownership and future-session instructions in `ENGINEERING_GUIDELINES.md`, `DUPLICATE_CODE_AUDIT.md` and the continuation guide. No AGENTS.md file was created.
- Reused the existing single-page sections and restored the original Home, Activity, Services and Resources submenu children without duplicate navigation entries. Desktop dropdowns, mobile collapsible groups and footer links use one typed navigation configuration. News and Careers remain available.
- Removed the light/dark controls, dark palette/state/selectors and obsolete saved preference. One shared product configuration now supplies the #F27534 gradient, ivory header/cards and logo blue/cyan accents to public and admin screens. Existing black-free surfaces and reduced-motion/older-iOS fallbacks remain.
- Enlarged the original mark, aligned it with the separate company name and tagline, and consolidated responsive logo/header/menu styling in one owning stylesheet. Removed obsolete logo/palette overrides and native language-select rules.
- Edited each of the three original director portraits separately with built-in ImageGen, preserving the person's identity, expression and clothing while removing the circular blue/orange frame and balancing the lighting. Selected versioned assets are under `frontend/public/media/team`; originals and full biographies are preserved. Prompts, sources and rollback steps are in `IMAGE_EDITS.md`.
- Extracted the five admin page headings, resource/status table, loading and form-result states into shared components. Reused the existing sidebar. Moved post/contact schemas, validation limits, locale/status types and API path definitions into shared contracts used by frontend and backend. Existing server authorization remains centralized and mandatory.

### Verification for this revision

- Full TypeScript checks passed for frontend, backend and Vercel functions.
- All six API/contract/navigation tests passed. Tests check the shared validation rules, unique navigation destinations and original submenu page availability in addition to the existing authentication/publishing/contact/reply/sharing workflows.
- The real PostgreSQL integration test passed against the isolated localhost database.
- Modern and legacy frontend bundles and the compiled backend built successfully. Dependency audit reported zero vulnerabilities.
- All 292 recoverable original media files still match their manifest hashes; the full supplied logo also matches its source. The single pre-existing unavailable source PDF remains documented.
- Website, `/admin`, updated navigation/theme modules, stylesheet and all three new portrait assets returned HTTP 200 on port 5188. The existing preview process was kept running.
- Browser inspection was attempted but the browser access host was unavailable. No visual browser or physical iPhone verification is claimed. The API's previously rejected automatic startup remains a separate local limitation; use the existing manual launcher for admin/contact writes as documented in `LOCAL_PREVIEW.md`.
- Commit subject remains exactly `initial commit`. Refer to Git history and the delivery reply for the revision and remote CI status.

## 28 November 2026 — Compact dropdowns and stronger orange gradient

- The owner's screenshot showed the whole page dimming behind an oversized dropdown, with a large orange focus frame around its first item. Traced this to modal Menu/backdrop behaviour and the global link focus outline.
- Replaced navigation and language Menu wrappers with one reusable non-modal Popper/MenuList component. Popup opening no longer creates a backdrop, scroll lock or modal focus trap. Click-away, Escape/Tab closing, trigger focus return, ArrowDown opening, collision-aware placement, responsive resize closing and reduced-motion transitions are retained in the shared component.
- Aligned navigation popups with their full parent control and tightened paper width, row spacing, typography and corner radius. Added small directional icons and a contained keyboard focus indicator. Language menu badges/checks use the same compact surface. Original menu destinations and mobile left drawer structure are unchanged.
- Increased the orange saturation of page, hero and header gradient stops in the existing shared product configuration, keeping #F27534 as the base and ivory cards for readable content.
- Updated duplicate audit and component/style ownership documentation. Frontend TypeScript checks, modern/legacy production builds and all six existing API/contract/navigation tests passed. Preview and updated popup modules/styles/product configuration returned HTTP 200 on port 5188. Browser inspection was attempted but the browser access host remained unavailable; no direct visual/device verification is claimed.

## 28 November 2026 — Myanmar proportions and higher-resolution original logo

- The owner supplied the original 960 × 959 company logo and reported disproportionate Myanmar typography. Compared it with the displayed 150px mark; preserved the supplied JPEG byte-for-byte and retained all earlier assets.
- Used built-in ImageGen to extract a transparent symbol and refine its edges, keeping the original as the visual authority. Selected a 1254px RGBA version with transparency. Prompts, paths and rollback instructions are recorded in `IMAGE_EDITS.md`; this is an AI-assisted raster cutout, not a vector master.
- Shared product configuration/Brand now supplies the new mark across public header/footer, admin login/sidebar/mobile header and article bylines. Reduced the company name modestly (desktop 29.6px to 27.2px; mobile 20px to 19px) while retaining the separate editable name and descriptor.
- Centralized locale typography metrics for both MUI and CSS. Myanmar hero sizes are now 45.6px desktop and 32px mobile, with 600 heading weight, zero Latin tracking and script-appropriate leading. Adjusted section/admin headings, navigation, labels and mobile hero actions. English wordmarks/names and source biographies retain their own language styling; historical content is unchanged.
- Frontend TypeScript, modern/legacy production build and all six existing API/contract/navigation tests passed. Verified the original logo hash, transparent output dimensions/alpha and updated assets/entry points over local HTTP. Browser inspection was attempted but the browser access host was unavailable; no direct visual or physical-device test is claimed.
- Admin remains at `http://127.0.0.1:5188/admin`. Admin authentication/contact writes still need the existing manual API launcher, as documented in `LOCAL_PREVIEW.md`; no backend startup or authentication change was made in this UI batch.

## 28 November 2026 — Clean section paths and local account reminder

- Answered the owner's request for the existing local admin credentials from the session; did not reset the account or save a password in the repository.
- Replaced visible section hashes with clean paths: `/`, `/about-us`, `/services`, `/resources` and `/contact-us`. All five paths render the same complete single-page layout and scroll to their section. Repeat selection of Home/current section still scrolls. Modifier clicks and new-tab links retain native link behaviour.
- Centralized section paths and legacy aliases in `shared/config/sections.json`. React routes, links, scroll/active-section logic and Vercel preparation use this configuration. Removed deployment redirects that would otherwise recreate `/#services` URLs; updated sitemap entries and article return links.
- Existing hash bookmarks are replaced with their clean path while preserving query parameters. The skip-to-content link focuses the main content without adding a fragment. Article, library, admin and legacy informational routes remain distinct.
- The frontend preview had stopped listening; restarted it as a hidden loopback process on port 5188. The API was not started or changed; its existing manual launcher remains required for local admin login/contact writes.
- Frontend typecheck/build and nine API/contract/navigation tests passed, including canonical URLs, hash migration, trailing slashes, deployment redirects, repeat Home/scroll offsets, reduced motion and older-browser scrolling fallback. Direct preview paths and updated modules were checked over HTTP. Browser inspection was attempted but the browser access host remained unavailable, so direct browser interaction verification is not claimed.

## 28 November 2026 — Restored working local admin login

- The owner's 5189 login screenshot showed a connection error. Found that API port 4000 and the isolated database were offline, `backend/.env` was missing, and 5189 was absent from the default development origin list. User edits to `.env.example` were preserved and excluded from this commit; the template is not loaded at runtime.
- PostgreSQL could not bind the previous 55432 port because Windows now reserves 55366–55465. Restarted the same `.local/postgres` database on free loopback port 15432 and wrote the actual local configuration to ignored `backend/.env`. The system PostgreSQL service on 5432 and all existing application data/accounts were retained.
- Built and started the loopback API and restored the frontend at the owner's current `http://127.0.0.1:5189/admin` address. Added exact 5189 localhost/127.0.0.1 origins only inside the existing development guard. Production remains restricted to its configured origin.
- Verified actual login (200), authenticated account lookup (200), all nine admin resources (200) and logout (204) through the real frontend proxy with the existing account. No password reset or credential file in Git was needed.
- Added an idempotent `npm run local:start` Node launcher. It checks local configuration, starts missing existing database/API/frontend services, reuses healthy listeners, builds a missing API and checks readiness through the frontend. The ignored `.local/start-api.cmd` delegates to it. An initial PowerShell helper could not run under the machine's script policy and was replaced with native Node orchestration; no execution policy or security setting was changed.
- Validation: backend build and all ten API/contract/navigation tests passed, including allowed fallback ports and rejected foreign/lookalike/LAN origins. Actual proxied login/account/resources/logout passed. Two successive launcher runs reused the same three service process IDs, and the Node script syntax check passed. All three services were left running for the owner. Git delivery is reported with this revision.

## 28 November 2026 — Sample post information and cover

- Prepared a Myanmar-language sample knowledge article about creating a research question, with copy-ready values for every existing Create a post field. Markdown and companion JSON are under `document/examples`; the sample defaults to DRAFT with optional translations left empty.
- Generated an orange/blue research-themed conceptual cover with built-in ImageGen, inspected it, and saved it to `frontend/public/media/examples/research-question-cover-v1.png`. The complete prompt and provenance are in `document/examples/SAMPLE_POST.md`.
- The sample describes a hypothetical research question and makes no claim about an actual event or completed study. No post was written to the database or published. Existing media/editor behaviour is reused; no application code or account configuration was changed.
- Validation: sample data passes the existing shared post schema for draft and publish states (validation only); the 1734 × 907 RGB PNG is approximately 1.91:1 and returned HTTP 200 with the correct image MIME type through the active 5189 preview. No additional code tests were needed for this content-only batch.

## 28 November 2026 — Original-style logo proportions, stronger colour and production guide

- The owner's original-header reference showed a much larger quill with a clear horizontal name/descriptor. Enlarged the public mark from 76px to 104px, name from 27.2px to 32px and descriptor from 9.6px to 15.2px; the descriptor stays on one line on desktop. The header uses the wider MUI container. Enlarged mobile public, admin sidebar/header, login, drawer and footer profiles using the existing shared Brand and high-resolution transparent asset. Original files are unchanged.
- Consolidated all mark/name/descriptor dimensions into one CSS rule set and per-context variables. Shared admin sidebar width/main offset use one variable. Narrow layouts keep the left hamburger; longer Myanmar navigation uses the existing drawer earlier instead of crowding the larger brand.
- Increased saturation in the shared #F27534 page, hero and header gradients. Darkened body/secondary text to navy and the orange company name/descriptor to deeper readable tones. Increased body weight to 450 for Latin/Chinese and 500 for Myanmar, including Myanmar articles under another interface language. Added the installed local Myanmar 500 font; retained the smaller Myanmar heading scale and 16px inputs.
- Added document/VERCEL_PRODUCTION_MY.md with an ordered Vercel/Render/Neon dashboard guide, root build settings, environment variables, production admin creation, seed, SMTP, tests and domain cutover. Explained that local accounts/new posts are not migrated by the WordPress seed. Updated deployment, architecture, duplicate audit and future Codex instructions.
- Reviewed current official provider documentation. Render's blueprint now selects Node 24.x, within the existing supported Node range and the local verification runtime, instead of a stale fixed Node patch. The preview template's free plan remains explicit; the production guide describes the always-on paid/Shell requirement. No cloud resources, production accounts, SMTP messages or DNS changes were made.
- Validation: frontend TypeScript and modern/legacy production builds, backend build on Node 24 and all ten existing API/contract/navigation tests passed. Local home, /admin, /services, /api/ready, changed source modules and high-resolution mark returned HTTP 200 on 5189. Browser access host was unavailable, so direct visual/physical iPhone verification is not claimed. Local services and editorial records were preserved; unrelated backend/.env.example edits are excluded from delivery.

## 28 November 2026 — Owner cloud deployment and production admin setup helper

- Guided the owner through repository-root Vercel deployment, Vercel-managed Neon creation, GitHub repository access, Render Free service creation and proxy environment setup. The user performed all dashboard/account actions. Verified https://thutanyana-org.vercel.app/api/ready now returns 200 with status ready; earlier requests returned 503 before configuration.
- Production admin credentials are not automatically created by Vercel. The owner has not supplied production secrets and production admin creation is not yet verified. Added `npm.cmd run production:admin` for an interactive local terminal because Render Free lacks Shell access.
- The helper hides URL/password entry and disables readline history. It validates an explicit TLS Neon target, supplies credentials only in child-process environment, and reuses existing create-admin and non-overwriting WordPress seed CLIs. It never edits .env files, resets existing credentials, changes local accounts or adds a public signup endpoint. Error output does not forward raw database/connection messages. The owner chooses the login email/password.
- Added regression tests for rejection of local/lookalike/non-TLS targets, preservation of local environment values, hidden input/editing and cancellation. All thirteen root tests passed. Updated the production guide and deployment state. No actual production database mutation was executed by the agent; completion requires the owner to enter their private connection details in Terminal.

## 28 November 2026 — Visible numbered terminal prompts and immediate validation

- The owner uses VS Code Git Bash. Windows backslash paths failed there; the correct root path is /d/GitHub_Wzhtoo/thutanyana-org. Their latest screenshot reached the hidden password prompt while email/name prompts were absent.
- Fixed labels written outside readline, which could be erased on terminal redraw. Readline now owns each prompt. Admin email is step 1 of 5, with immediate validation and retry; display name, URL, password and repeat password follow. URL receipt and actual connection progress have distinct messages.
- Extracted the existing admin input schema to backend/scripts/admin-input.ts and reused it in both CLIs. No duplicate validation rules, account resets, default password or production DB writes were introduced. Secrets remain hidden with history disabled. Added regression tests for label preservation and rejection/retry of blank email, malformed URL, short password and mismatched confirmation. All fourteen root tests passed.
- Verified the revised command in an actual Windows PTY: blank email repeats step 1, a synthetic email advances to the visible display-name prompt, and the default name advances to the hidden Neon URL prompt. Cancelled before supplying a connection string, so no production database access occurred. A physical Git Bash session was not controlled by the agent.

## 28 November 2026 — Admin login password eye control

- The owner confirmed production admin access and requested a password visibility icon. Extended the existing login TextField with a right-side MUI eye/eye-off button. Passwords start hidden; the control toggles input type without submitting the form or clearing input, retains mouse focus, and exposes translated show/hide labels and pressed state for assistive technology.
- Reused existing theme sizing and three-language translation ownership. No authentication flow, password, API, database or production account was changed. Frontend TypeScript and modern/legacy builds passed, and the changed local admin module returned HTTP 200. Browser inspection was attempted but its access host remained unavailable; direct visual/device testing is not claimed.

## 28 November 2026 — Website/admin reading sizes and clearer primary actions

- The owner reported faint/small text across the website and showed a mobile dashboard where Create a post blended into the orange background. Audited all theme/CSS owners and found 10-13px responsive text rules and orange-on-orange action styling.
- Centralized body/button 16px, label 15px and caption 14px reading tokens in typography.ts and supplied them to MUI/CSS. Updated small declarations at their existing owners, removed the old trailing admin readability patch and raised all body weights to 500. Kept the independent logo sizing and Myanmar shaping/heading metrics.
- Primary actions now use deep logo-blue with white text; outlined controls have ivory surfaces. Form labels, helper text, placeholders and borders are stronger, with matching larger floating-label/notch metrics. Dashboard labels, tables, editor tabs/actions, inbox, public cards, navigation and footer text inherit the reading-size floors. Editor actions wrap; header height can grow and larger navigation labels use the existing left drawer below 1400px.
- Preserved #F27534 in the public canvas/hero/header identity. Admin work surfaces use a softer peach/ivory gradient from the same palette. Darkened accent text over orange and the blue public CTA background; no black surfaces or theme switching were added.
- Validation: frontend TypeScript and modern/legacy production builds passed; local /admin returned HTTP 200. Computed selected contrast ratios: main action/white 7.51:1, hover/white 10.25:1, main text/orange 4.89:1, secondary text/orange 4.55:1 and form text/ivory 13.71:1. Parsed all six CSS files to confirm reading declarations no smaller than 14px outside independent logo profiles. Browser access host was unavailable, so direct visual/iPhone/zoom verification and full WCAG conformance are not claimed. Reference: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html.
- Vercel deployment completed and the production CSS/entry assets expose the new reading/action/admin-canvas tokens. The initial Linux CI run found an existing terminal prompt test comparing raw output: Linux readline inserts ANSI cursor sequences between a prompt and its echoed text. Normalized those control sequences in the assertion while retaining secret-echo and prompt checks; no runtime helper or account behaviour changed.

## 28 November 2026 — Shared Public/Admin light/dark appearances and slim orange scrollbars

- The owner approved the readable Myanmar navigation, requested slim orange scrollbars, asked the public website to match the Admin canvas and explicitly restored light/dark switching. This supersedes the earlier single-mode instruction; updated current maintenance/continuation documentation accordingly.
- Added a typed appearance resolver backed by shared product base/light tokens and dark overrides. Body, public site, Admin, login and hero now share a single canvas-gradient token in each mode. Light uses the existing soft peach/ivory Admin palette; dark uses slate/blue surfaces without black. Orange/cyan/blue branding and the reading-size floors remain.
- Restored persisted, validated mode preference with safe storage fallbacks. Reused one SiteControls group and translated ThemeSwitcher in desktop headers, mobile left drawers and the login header. Narrow public/admin headers retain their logo, language and left hamburger layout. Locale translation identity is stable across mode changes to avoid restarting Admin polling/editor effects.
- Converted fixed surface/text values at existing CSS owners and themed form/alert/menu tokens so dark mode covers cards, sidebars, editor, inputs and overlays. Primary action foreground is explicit per mode; print has a light text/paper fallback. Original WordPress data/images, portraits, accounts, passwords and authentication were not changed.
- Added one scrollbar stylesheet: standard thin/orange track/thumb colours, 8px WebKit fallback and hover state, with native scrolling retained and forced-colour defaults. Older browsers/OS overlay scrollbars may retain native appearance. Reference: https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-color.
- Validation: all seventeen root tests passed, including new mode/profile isolation, selected contrast and non-black-surface tests. Frontend TypeScript and modern/legacy builds passed. Browser inspection was attempted but the access host remained unavailable; direct click, mobile screenshot, physical iPhone and complete WCAG verification are not claimed.

## 28 November 2026 — Neutral black Dark, Warm option and appearance-independent logo

- The owner now prefers actual black/charcoal Dark surfaces, adds Warm, requires fixed logo colours and asks for a slightly slimmer scrollbar. This explicitly supersedes the earlier non-black dark preference. Preserved the approved menu structure, original content/assets and readable type sizes.
- Extended the single appearance registry/resolver to Light/Warm/Dark. Light is clean neutral ivory, Warm preserves the approved peach/cream look with copper actions, and Dark uses neutral near-black/charcoal with orange accents. Warm is the canonical new-visitor/default fallback; existing valid saved choices remain. Public/Admin/login share their canvas per mode.
- Replaced the two-state theme toggle with translated, explicit radio choices using the existing DropdownMenu. Reused its keyboard/focus/click-away handling and SiteControls in existing desktop/header/mobile-drawer placements. Theme storage and locale/API/editor separation remain unchanged.
- Moved wordmark/descriptor colours outside appearance palettes into fixed brandIdentity tokens. Brand uses the same original mark, orange lettering and ivory backing in every theme, including the article byline mark. No image filters or asset edits were used. Backing does not alter layout dimensions; older Safari uses explicit positional properties.
- Reduced WebKit scrollbar fallback from 8px to 6px with a 1px track border. Supporting Blink/WebKit engines use that slimmer style; Firefox retains standard thin scrolling and forced-colour/native fallbacks remain. Scrolling is never hidden.
- Validation: all eighteen root tests passed, covering valid/default modes, distinct profile isolation, core contrast, neutral black Dark surfaces and invariant logo identity/readability. Frontend TypeScript and modern/legacy build passed. Browser inspection was attempted but its host remained unavailable; direct visual/click/iPhone checks are not claimed. Updated architecture, continuation, workflow and engineering rules to the latest request; no authentication, password or database changes.

## 28 November 2026 — Remove combined logo box on public/Admin/mobile

- The owner's screenshots rejected the large ivory logo rectangle introduced in the preceding batch. The raster symbol and editable company/descriptor were already separate DOM elements; the shared .brand::before pseudo-element created the combined visible box and extended beyond the link's actual dimensions.
- Removed that pseudo-element and its unused positioning/isolation at the shared stylesheet owner. Public header, Admin sidebar/header, login, drawers and footer now render the original transparent symbol plus independent editable text without a shared backing. Kept existing responsive size profiles, fixed identity colours and all three appearances. The article byline's image-only circle remains separate.
- Updated current architecture/maintenance/continuation guidance to keep the brand container transparent. Retained appearance/identity invariance tests and removed their obsolete shared-backing contrast assumption. Frontend TypeScript and modern/legacy production build passed; all eighteen root tests passed. Browser inspection was attempted but its host remained unavailable, so direct visual/mobile verification is not claimed. No image assets, credentials or authentication logic changed.
