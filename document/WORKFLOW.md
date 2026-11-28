# Development and editorial workflow

## Development

1. Read `PROJECT_HISTORY.md`, `ARCHITECTURE.md`, `ENGINEERING_GUIDELINES.md` and the relevant feature module.
2. Run `git status --short` before editing. Preserve the user's unrelated work.
3. Install from the lockfile with `npm ci`. Copy environment examples locally; never commit credentials.
4. Use a development database or Neon branch. Apply `npm run db:migrate`, then seed.
5. Run `npm run dev`. Vite proxies `/api` to port 4000 in development.
6. Before each batch, search existing code with `rg` and record reuse/duplication findings in `DUPLICATE_CODE_AUDIT.md`. Change code in the owning component/module. Source content lives under `shared/content`, public identity under `shared/config`, and schemas/API paths under `shared/contracts`. Extend existing shared UI before adding another implementation.
7. Run typecheck, affected workflow tests and a production build. Database changes also require a new SQL migration and the real database test.
8. Review `git diff --check` and the diff. Commit messages for this initial delivery use exactly `initial commit`, as requested.

## Resources publishing

1. Sign in at `/admin` and choose Resources → Create a post.
2. Enter a title, editable URL slug, introduction and article body.
3. Choose Markdown for new articles. Imported WordPress posts can retain HTML.
4. Select a cover from the existing library or provide an HTTPS image URL. Set category and optional tags.
5. Set the original language; add complete translations in the language tabs as available.
6. Save draft, preview, then Publish article. Public resource pages read published database posts.
7. Use the article's Facebook, LinkedIn, X/Twitter, WhatsApp, Telegram or copy-link controls. Compatible mobile browsers also expose native sharing.
8. Archive a post to remove it from the live API listing. For absolute removal of a historical article, also remove its fallback snapshot entry and redeploy.

## Contact and email

1. Website visitors submit the contact form. A database message and notification are created together.
2. Open Inbox to read a message. The unread message count updates separately from the notification bell.
3. With SMTP configured, write a reply and send. Inspect the recorded result. The inbox does not synchronize external email clients.
4. Mark notifications as read when reviewed. Notification polling runs every 30 seconds for a visible tab.

## Verification scope

- API tests exercise authentication, origin protection, draft/publish/archive, contact persistence boundaries, notification read state, SMTP success/failure and retry idempotency.
- The PostgreSQL integration test verifies migrations/seeding, session records, publishing visibility and message/notification relations.
- CI repeats the seed to detect accidental duplication.
- Browser QA must cover desktop and 375 × 667, all Light/Warm/Dark appearances, three languages, keyboard-operated submenus, long Myanmar titles and left-side drawers. A successful build is not proof of old Safari compatibility.

## Production changes

Use the connected deployment services or follow `DEPLOYMENT.md`. Run schema migrations before features depending on new columns. Back up the database, keep compatible releases available for rollback, and never reset or drop a production database to fix migration errors.

## Pull request before the next release

1. Start a feature branch from current `main`; keep unrelated local work out of the commit. Use the requested commit subject `initial commit`.
2. Push the feature branch and open a GitHub Pull Request with `main` as base. The owner writes/edits the description before submitting it. Use `.github/pull_request_template.md` for future PRs and [the prepared handoff draft](PULL_REQUEST_DRAFT.md) for this documentation branch.
3. Review Files changed and wait for the PR's own Verify workflow. Record actual checks and outstanding device tests. CI provides an isolated PostgreSQL database; never run integration tests against production.
4. Review UI on Vercel Preview when applicable. Preview admin writes need a separate backend/database and exact matching `FRONTEND_URL`; production rejects arbitrary preview origins.
5. Merge after owner review. A merge to `main` can trigger configured Vercel/Render production auto-deployments. A PR alone does not prevent direct pushes; configure GitHub branch rules if PR-only merging is required. Cloud settings and repository rules have not been changed by this handoff.
6. Verify the deployed release and update [remaining work](REMAINING_WORK.md). The live `.vercel.app` deployment already exists; the original custom-domain cutover remains separate.
