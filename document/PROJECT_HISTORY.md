# Project history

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
