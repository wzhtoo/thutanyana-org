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
- Language and theme preferences use localStorage with a safe fallback when storage is unavailable.

## API and data

- Feature modules contain routes and validation. The SMTP service is isolated for workflow testing.
- Prisma uses the PostgreSQL adapter and a small connection pool. Application queries use Neon's pooled URL; migrations use the direct URL from `prisma.config.ts`.
- Passwords use bcrypt. Sessions use random opaque cookies, with only token hashes stored in PostgreSQL. Cookies are HttpOnly, SameSite=Lax and Secure in production; lifetime is eight hours.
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

The shared design system uses a `#F27534` gradient canvas with the logo's blue/cyan accents and blue dark surfaces. MUI tokens live in `frontend/src/theme/theme.ts`; base branding lives in `styles/brand.css` and the current single-page layout/colours live in `styles/single-page.css`. The brand component renders the original symbol and two editable text elements. Fonts are served locally from Fontsource packages. Scroll reveals are progressive enhancement with IntersectionObserver and respect reduced-motion preferences. Development API traffic binds to loopback, and the default frontend port is 5188.

## Single-page public navigation

The five primary sections live on the root page and are addressed by hash. SectionLink handles repeated selection of the current anchor; useSectionNavigation handles offsets, active sections and legacy route changes. Service details use a dialog. Resources and Contact expose embedded variants. About extracts the original three biographies from the preserved WordPress snapshot. Articles retain their own routes and metadata; original informational pages remain accessible through `/pages/:slug`. Current gradient and layout refinements are in `styles/single-page.css`.
