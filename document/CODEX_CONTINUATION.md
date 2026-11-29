# Continuing this project with Codex

Owner-approved future security work (29 November 2026): read [ADMIN_SECURITY_ROADMAP.md](ADMIN_SECURITY_ROADMAP.md) before the next admin-security batch. It specifies TOTP for three individually provisioned admins, no public admin registration, database role/active checks, five-failure/15-minute account lockout, bcrypt reuse and audit logging. This is a documented future plan, not implemented functionality. Keep one shared backend authorization guard and follow its acceptance checklist.

Latest application release (29 November 2026): account dropdown, password recovery and admin sign-in scroll correction are deployed in production as `d9149b9` through [PR #2](https://github.com/wzhtoo/thutanyana-org/pull/2). Read the [verified release result](PROJECT_HISTORY.md#29-november-2026--account-recovery-application-deployed-to-production) and DEPLOYMENT's Administrator password recovery section. Production SMTP is absent, so recovery is unavailable until configured. Preserve the unrelated owner edit in `backend/.env.example`. Browser/device, actual SMTP receipt and authenticated production smoke verification remain outstanding; the future security roadmap is still planned.

နောက် Codex session မှာ ဤ repository ကိုဖွင့်ပြီး အောက်ပါစာသားကို အသုံးပြုနိုင်ပါသည်။

> Read document/PROJECT_HISTORY.md, document/ARCHITECTURE.md, document/ENGINEERING_GUIDELINES.md, document/DUPLICATE_CODE_AUDIT.md, document/WORKFLOW.md and document/DEPLOYMENT.md. Audit existing code for reuse before every batch; follow DRY, single sources of truth, reusable UI and separation of concerns. Inspect git status and the current implementation before editing. Continue the existing React/TypeScript + MUI frontend and Express/Prisma backend. Preserve the original WordPress content and the supplied logo. Use Vercel for frontend, Render for backend and Neon PostgreSQL. Keep the latest Light / Warm / black Dark appearances requested by the owner. Light is neutral ivory, Warm is the approved peach/cream look, Dark is neutral black/charcoal with orange accents. Logo colours must remain identical across appearances. Keep the logo symbol, company name and descriptor as separate elements on a transparent container; do not restore a combined background box. Public/admin/login must use one shared canvas per mode. Preserve the shared original submenu hierarchy, single-page section navigation, three languages, left hamburger and iPhone 7/iOS 12.5+ fallbacks. Keep originals when editing portraits; use document/IMAGE_EDITS.md for provenance. Run appropriate checks and update project history with the result. Do not create a file named AGENTS.md.

## ပထမဦးဆုံးစစ်ရန်

1. `git status --short` နှင့် `git log -3 --oneline` ကိုကြည့်ပါ။
2. `document/PROJECT_HISTORY.md` မှ နောက်ဆုံးစစ်ဆေးမှုနှင့် မပြီးသေးသောအဆင့်ကိုဖတ်ပါ။
3. Secrets ပါဝင်သော `.env` ဖိုင်များကို output မထုတ်ပါနှင့်။ `.env.example` နှင့် environment variable အမည်များကိုသာ စစ်ပါ။
4. Dependencies မရှိလျှင် `npm ci` လုပ်ပါ။ Database URL ကို development branch အတွက်သာ သုံးပါ။
5. `npm run typecheck`, `npm test` နှင့် `npm run build` ဖြင့် baseline စစ်ပါ။

## နောက်ဆက်လုပ်ရန်

- [REMAINING_WORK.md](REMAINING_WORK.md) ကို ဦးစွာဖတ်ပြီး ပြီးပြီးသား deployment/account setup ကို ထပ်မလုပ်ပါနှင့်။ Vercel/Render/Neon ချိတ်ပြီး production admin ဝင်နိုင်ကြောင်း ပိုင်ရှင်အတည်ပြုပြီးဖြစ်သည်။ Custom domain cutover နှင့် စာရင်းပါ smoke tests ကျန်သည်။ Configuration အသေးစိတ်ကို `VERCEL_PRODUCTION_MY.md` နှင့် `DEPLOYMENT.md` တွင် ကြည့်ပါ။ Local account/posts များသည် Neon သို့ seed ဖြင့် မပြောင်းပါ။
- နောက်ပြင်ဆင်မှုများကို feature branch → Pull Request → ပိုင်ရှင် review → merge ပုံစံသုံးပါ။ [WORKFLOW.md](WORKFLOW.md) နှင့် [handoff PR draft](PULL_REQUEST_DRAFT.md) ကို ဖတ်ပါ။ `main` တွင် auto-deploy ရှိနိုင်သဖြင့် review မတိုင်မီ `main` သို့ တိုက်ရိုက်မတင်ပါနှင့်။
- SMTP settings ဖြည့်ပြီး မိမိပိုင် test email သို့ အမှန်တကယ်ပို့စမ်းပါ။
- Browser service ပြန်ရလျှင် desktop/mobile screenshots စစ်ပါ။ Physical iPhone 7 နှင့် Safari စစ်ဆေးမှုကို သီးခြားမှတ်တမ်းတင်ပါ။
- မူရင်းစာသားကိုမပျောက်စေဘဲ လူဖြင့်စစ်ဆေးပြီးသော မြန်မာ/တရုတ် article translations ထည့်ပါ။
- မူရင်းဆိုက်မှပျောက်နေသော PDF ကို ပိုင်ရှင်ထံမှရရှိလျှင် media library ထဲထည့်ပြီး အချိတ်အဆက်ပြင်ပါ။

## ပြောင်းလဲရာတွင်ထိန်းသိမ်းရန်

- One brand with persisted Light / Warm / Dark appearances: neutral ivory Light, peach/cream Warm and black/charcoal Dark, orange `#F27534` accents and original logo blue/cyan. The earlier non-black restriction is superseded. Fixed brandIdentity in product.json owns logo wordmark/descriptor colours; never recolour/filter them per mode. Brand remains three independent parts on a transparent container, with no combined backing/pseudo-element. Its surface token is only for the article byline image circle. Product identity/palette: shared/config/product.json. API paths/validation/types: shared/contracts. Navigation tree: frontend/src/config/navigation.ts. Header/logo/menu styles: styles/navigation.css. Keep five root section IDs and the separate symbol, name and tagline. Appearance resolver: frontend/src/theme/appearance.ts. Shared controls: components/Controls.tsx. The shared theme dropdown offers all three modes in desktop headers, mobile left drawers and login. appearance.ts owns the supported modes and Warm default; retain saved valid choices. Scrollbar styling belongs in styles/scrollbars.css.
- Typography metrics/fonts: frontend/src/theme/typography.ts; script-aware sizing/spacing: styles/typography.css. Body weight is 500 in all languages. Shared readingSizes tokens supply 16px body/buttons, 15px labels and 14px captions at the default root size; do not shrink them on mobile or append competing blanket overrides. Light primary actions use deep blue/white, Warm uses copper/white and Dark uses peach/dark text. Public/admin/login and hero share the same canvas token per appearance; keep #F27534 as the brand accent. Keep Myanmar's smaller heading scale and zero Latin tracking; retain at least 16px form text. Header/sidebar/footer/drawer brand dimensions use CSS variable profiles in navigation.css with one mark/name/tagline implementation. Keep the larger original-style desktop emblem and one-line orange descriptor; adjust narrow profiles instead of adding competing logo selectors. Read IMAGE_EDITS.md before changing the original-logo cutout or portraits. The owner's supplied JPEG and earlier assets must remain unchanged.
- Clean section URLs and legacy aliases: shared/config/sections.json. Keep the complete single-page layout while navigating to `/`, `/about-us`, `/services`, `/resources` and `/contact-us`. Old hash links must migrate without leaving a fragment in the address bar. Do not reintroduce hash redirects in the Vercel generator or hardcode separate section paths in UI components.
- Avoid flex gap, aspect-ratio, dynamic viewport units, CSS colour mixing and required backdrop-filter. Use existing grid/flex fallbacks and 16px form text.
- Do not add a production auth bypass or default password. Admin writes must stay authenticated.
- New posts should use Markdown; WordPress HTML must continue to pass through DOMPurify.
- Never replace existing editorial records during an import. Use checked-in SQL migrations rather than `db push` for deployments.
- Preserve the requested commit subject `initial commit` unless the user changes that instruction.
