# Continuing this project with Codex

နောက် Codex session မှာ ဤ repository ကိုဖွင့်ပြီး အောက်ပါစာသားကို အသုံးပြုနိုင်ပါသည်။

> Read document/PROJECT_HISTORY.md, document/ARCHITECTURE.md, document/WORKFLOW.md and document/DEPLOYMENT.md. Inspect git status and the current implementation before editing. Continue the existing React/TypeScript + MUI frontend and Express/Prisma backend. Preserve the original WordPress content and the supplied logo. Use Vercel for frontend, Render for backend and Neon PostgreSQL. Do not introduce black backgrounds, borders, overlays or shadows. Keep the #F27534 gradient canvas with logo blue/cyan accents, single-page section navigation, three interface languages, left mobile hamburger and iPhone 7/iOS 12.5+ fallbacks. Run appropriate checks and update project history with the result. Do not create a file named AGENTS.md.

## ပထမဦးဆုံးစစ်ရန်

1. `git status --short` နှင့် `git log -3 --oneline` ကိုကြည့်ပါ။
2. `document/PROJECT_HISTORY.md` မှ နောက်ဆုံးစစ်ဆေးမှုနှင့် မပြီးသေးသောအဆင့်ကိုဖတ်ပါ။
3. Secrets ပါဝင်သော `.env` ဖိုင်များကို output မထုတ်ပါနှင့်။ `.env.example` နှင့် environment variable အမည်များကိုသာ စစ်ပါ။
4. Dependencies မရှိလျှင် `npm ci` လုပ်ပါ။ Database URL ကို development branch အတွက်သာ သုံးပါ။
5. `npm run typecheck`, `npm test` နှင့် `npm run build` ဖြင့် baseline စစ်ပါ။

## နောက်ဆက်လုပ်ရန်

- Cloud deployment အတွက် Vercel/Render/Neon ဆက်သွယ်မှုများ အတည်ပြုပြီး `DEPLOYMENT.md` အတိုင်း deploy လုပ်ပါ။ Domain မပြောင်းမီ preview ကို စစ်ပါ။
- SMTP settings ဖြည့်ပြီး မိမိပိုင် test email သို့ အမှန်တကယ်ပို့စမ်းပါ။
- Browser service ပြန်ရလျှင် desktop/mobile screenshots စစ်ပါ။ Physical iPhone 7 နှင့် Safari စစ်ဆေးမှုကို သီးခြားမှတ်တမ်းတင်ပါ။
- မူရင်းစာသားကိုမပျောက်စေဘဲ လူဖြင့်စစ်ဆေးပြီးသော မြန်မာ/တရုတ် article translations ထည့်ပါ။
- မူရင်းဆိုက်မှပျောက်နေသော PDF ကို ပိုင်ရှင်ထံမှရရှိလျှင် media library ထဲထည့်ပြီး အချိတ်အဆက်ပြင်ပါ။

## ပြောင်းလဲရာတွင်ထိန်းသိမ်းရန်

- Theme colours: orange `#F27534` gradient with logo blue `#087fae` and cyan `#00bfd6`; dark card `#25566e`. Current tokens and section layouts are in styles/single-page.css and theme/theme.ts. Keep five root section IDs and the separate symbol, name and tagline.
- Avoid flex gap, aspect-ratio, dynamic viewport units, CSS colour mixing and required backdrop-filter. Use existing grid/flex fallbacks and 16px form text.
- Do not add a production auth bypass or default password. Admin writes must stay authenticated.
- New posts should use Markdown; WordPress HTML must continue to pass through DOMPurify.
- Never replace existing editorial records during an import. Use checked-in SQL migrations rather than `db push` for deployments.
- Preserve the requested commit subject `initial commit` unless the user changes that instruction.
