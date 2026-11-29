# Architecture

```mermaid
flowchart LR
  Visitor[Visitor / Admin] --> Vercel[Vercel: React + MUI]
  Vercel --> Proxy[Same-origin /api proxy]
  Proxy --> Render[Render: Express API]
  Render --> Prisma[Prisma + PostgreSQL driver]
  Prisma --> Neon[Neon PostgreSQL]
  Render --> SMTP[SMTP email provider]
  Vercel --> Media[Original local images / PDFs]
```

## Frontend

- React 18 is retained for the older iOS browser baseline. MUI 5 provides the design system. TypeScript checks component boundaries and API response shapes.
- Public content is bundled from a reproducible WordPress snapshot. Published resources refresh from the API. If the API cannot be reached, the snapshot remains readable.
- The article editor supports Markdown, preserved WordPress HTML, cover selection from the original media library, tags, categories, original language and optional complete translations.
- HTML rendering passes through DOMPurify. Markdown does not execute raw HTML. The source archive is data, never application instructions or executable plugin code.
- Admin code is loaded separately. Admin routes require an authenticated API session even if someone loads the client-side route directly.
- Language and Light/Warm/Dark preferences use localStorage with safe fallbacks when storage is unavailable. Only supported modes are accepted; invalid historical theme names return to light. A single appearance resolver and provider drive public, admin, login and portal surfaces.

## API and data

- Feature modules contain route orchestration. Shared request validation and inferred types live in `shared/contracts/content.ts`; API paths live in `shared/contracts/routes.ts`. The SMTP service is isolated for workflow testing.
- Prisma uses the PostgreSQL adapter and a small connection pool. Application queries use Neon's pooled URL; migrations use the direct URL from `prisma.config.ts`.
- Passwords use bcrypt. Sessions use random opaque cookies, with only token hashes stored in PostgreSQL. Cookies are HttpOnly, SameSite=Lax and Secure in production; lifetime is eight hours.
- `shared/contracts/auth.ts` owns email/login/reset validation and the new-password policy, also used by account setup CLIs. `AuthProvider` owns browser session state; shared AccountMenu/PasswordField/AuthPage components reuse the existing dropdown, preferences, Brand and form feedback. This UI state never replaces backend authorization.
- Password recovery reuses the SMTP transport and trusted `FRONTEND_URL`. One hashed, 15-minute, single-use reset token per user is persisted with a per-account cooldown. Mail work follows the generic accepted response so account lookups/SMTP latency are not exposed. Login, token replacement and reset consumption share one user-row lock; consuming a token, updating its password and revoking sessions are atomic. Reset links use fragments and never auto-login the user. Email jobs run in the API process: a service restart before SMTP acceptance can lose a delivery; request a new link after the cooldown and inspect provider logs. A durable mail queue is a future reliability improvement.
- Mutating requests require a permitted Origin and the custom `X-Requested-With` header. The Vercel proxy forwards these headers and session cookies without exposing credentials to browser JavaScript.
- Production API traffic also requires a shared server-only proxy secret. This keeps the Render origin from bypassing the trusted Vercel path or supplying forged proxy headers. Only health/readiness endpoints remain directly accessible.
- Contact submissions create a message and notification together. Bell notifications poll every 30 seconds while the tab is visible. Message read state and notification read state are separate.
- SMTP replies have persisted SENDING/SENT/FAILED states and a unique request ID to protect retries. SENT means accepted by the SMTP transport; final recipient delivery depends on the mail provider.
- Posts are archived rather than permanently deleted. Published timestamps remain stable across edits.

## Boundaries

- This inbox contains website contact submissions. It does not synchronize a Gmail/Outlook mailbox or ingest replies from external email clients.
- Media selection uses the copied library or an HTTPS image URL. New binary upload storage is not configured; Render's ephemeral filesystem is not used for uploads.
- Interface, home-page copy and editorial translations are supported in three languages. Historical pages/posts retain their original wording; missing translations display an explicit original-language notice.
- The snapshot is a migration fallback. If a historical article is archived in the database and the API is subsequently unavailable, its bundled original can still be shown. If removal must be absolute, remove it from the snapshot and redeploy as well.
- No actual cloud database, SMTP account, production admin account or domain change is embedded in this repository.

## Current identity and motion

The shared design system uses #F27534 accents, neutral ivory Light, approved peach/cream Warm and black/charcoal Dark surfaces. Public/admin/login and the hero share one canvas-gradient token per mode. Product identity, base/Light tokens, Warm/Dark overrides and fixed brandIdentity live in `shared/config/product.json`; `theme/appearance.ts` resolves the supported mode; `frontend/src/theme/theme.ts` supplies both MUI tokens and CSS variables from it. `styles/navigation.css` owns header, navigation triggers and brand sizing; `styles/dropdown.css` owns shared popup/item sizing and focus states; `styles/brand.css` owns component refinements; `styles/single-page.css` owns section layouts. The shared brand renders the original symbol and two editable text elements. Its wordmark/descriptor colours come from fixed brandIdentity tokens, never appearance overrides. The transparent symbol, company name and descriptor remain independent elements on a transparent container; there is no combined backing or badge. Only the article byline image retains an image-only circle. One rule set styles these elements; CSS variable profiles fit the public header, admin sidebar/header, drawer, login and footer. Desktop uses a larger emblem with a one-line orange descriptor, following the original header proportions. Myanmar labels switch to the existing left menu earlier when needed. Admin sidebar width and main offset share one CSS variable. Fonts are served locally from Fontsource packages. Motion is progressive enhancement with reduced-motion support. Development API traffic binds to loopback; the current preview is 5189 (see LOCAL_PREVIEW.md).

## Single-page public navigation

The five primary sections remain one continuous page, with clean URLs `/`, `/about-us`, `/services`, `/resources` and `/contact-us`. `shared/config/sections.json` is the source for canonical paths and legacy aliases, consumed by React routing, section links/scrolling and Vercel redirect/sitemap generation. SectionLink handles repeated selection of the current section; useSectionNavigation handles offsets, active sections, direct loads, browser history and migration from old hash bookmarks. For example, `/#services` becomes `/services` using replace navigation. The navigation tree retains the original Home/Activity/Services/Resources hierarchy. Parent section links scroll; their chevrons open accessible MUI menus. Mobile uses the same tree in collapsible groups inside the left drawer. Service details use a dialog. Resources and Contact expose embedded variants. About extracts all three biographies from the preserved snapshot and uses versioned edited portraits with original path fallbacks. Articles keep their routes and metadata; original informational pages remain accessible through `/pages/:slug`.

Navigation and language popups use `components/ui/DropdownMenu` with MUI Popper/MenuList, not a modal. Opening them does not dim or lock the page. The shared component handles click-away closing, Escape/Tab focus return, resize closing, collision-aware positioning and reduced-motion transitions. MUI MenuList supplies arrow/Home/End navigation; triggers also open with ArrowDown. Keyboard focus uses a contained blue inset indicator rather than the global orange link outline. Dialogs and mobile drawers retain their intended modal behaviour.

## Maintenance ownership

Read `ENGINEERING_GUIDELINES.md` and update `DUPLICATE_CODE_AUDIT.md` for each implementation batch. `components/ui` holds shared page headers, tables, loading and form feedback. Admin uses the same brand and palette. Authorization remains centralized in the backend guard; shared browser contracts contain no server secrets or database imports.

## Script-aware typography and company logo

`theme/typography.ts` supplies font families, MUI locale metrics and Myanmar size variables. `styles/typography.css` applies a smaller Myanmar heading scale, 600 heading weight, zero Latin letter-spacing, and sufficient line height for vowel/tone marks. Its `:lang(my)` selectors respect nested `lang="en"` wordmarks, director names and English source prose. Mobile Myanmar hero actions stack to avoid a cramped secondary link; form input text remains at least 16px.

`shared/config/product.json` points to the transparent cutout made from the owner's higher-resolution original. The supplied JPEG is preserved byte-for-byte and remains the authority; original image files and the former mark are retained. Extraction prompts and saved paths are in `IMAGE_EDITS.md`. All public/admin Brand instances share the same asset/name/descriptor, including the mobile admin header; no separate admin logo implementation exists.

Body weight is 500 for all three languages, with the Myanmar 500 font served locally. Script-aware body prose uses the same Myanmar metric even under another interface language. Reading sizes are centralized in typography.ts: body/button 1rem, labels .9375rem and captions .875rem. Theme and CSS consume these tokens; responsive layouts do not shrink reading text below the caption size. Brand logotype profiles remain independent. Darker ink, muted text, wordmark and descriptor colours come from the shared product palette. The smaller Myanmar heading scale is retained.

Light primary actions use deep logo-blue/white, Warm uses copper/white and Dark uses peach/dark text. Orange remains the shared brand accent. Public, admin and login use the same soft canvas token in each appearance. Outlined actions and inputs use light surfaces, stronger outlines and visible labels/placeholders. MUI's floating label/outline legend scales match at .875 for larger labels. Header height can grow with content; larger public navigation labels use the existing left drawer below 1400px. Existing component styles own their reading sizes; do not add another late blanket readability override.
