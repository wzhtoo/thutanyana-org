# လွှဲပြောင်းမှတ်တမ်းနှင့် နောက်လုပ်ရန်

နောက်ဆုံးပြင်ဆင်ရက် — 29 November 2026

## လက်ရှိအခြေအနေ

- Website: https://thutanyana-org.vercel.app/
- Admin: https://thutanyana-org.vercel.app/admin
- Production application release, 29 November 2026: account dropdown၊ password recovery နှင့် sign-in scroll ပြင်ဆင်မှုကို `d9149b9` / [PR #2](https://github.com/wzhtoo/thutanyana-org/pull/2) ဖြင့် တင်ပြီး live frontend/API ကို စစ်ပြီးဖြစ်သည်။ [အတည်ပြုရလဒ်](PROJECT_HISTORY.md#29-november-2026--account-recovery-application-deployed-to-production) ကို ကြည့်ပါ။ Production SMTP မချိတ်ရသေးသဖြင့် password recovery မဖွင့်ထားသေးပါ။ Actual email receipt၊ authenticated production sign-in/out နှင့် browser/device QA ကျန်သည်။
- Vercel frontend၊ Render API နှင့် Neon database ချိတ်ဆက်ပြီးဖြစ်သည်။ `/api/ready` မှ HTTP 200 ရရှိခဲ့ပြီး ပိုင်ရှင်က production admin ဖန်တီးခြင်းနှင့် ဝင်ရောက်နိုင်ခြင်းကို အတည်ပြုပြီးဖြစ်သည်။ Password ကို ပိုင်ရှင်ကိုယ်တိုင် သတ်မှတ်ထားသည်။ Repository တွင် production password မသိမ်းထားပါ။
- ယခင် application baseline သည် `7390801` ဖြစ်သည်။ ထို batch အတွက် root tests 18 ခု၊ frontend typecheck နှင့် modern/legacy build အောင်မြင်ခဲ့ပြီး GitHub CI နှင့် Vercel deployment အောင်မြင်ခဲ့သည်။ ဤစာရင်းသည် ပြီးခဲ့သည့် batch ၏ စစ်ဆေးချက်ဖြစ်သည်။ လက်ရှိ release ရလဒ်ကို အပေါ်က link တွင် ကြည့်ပါ။
- Light / Warm / black Dark၊ မပြောင်းလဲသော logo အရောင်၊ transparent logo symbol နှင့် သီးခြား company name/descriptor ကို main/Admin တွင် တူညီစွာ အသုံးပြုထားသည်။
- `thutanyana.org` custom domain သို့ DNS ပြောင်းခြင်း မလုပ်ရသေးပါ။ Production deployment ရှိပြီးဖြစ်ခြင်းနှင့် မူရင်း domain လွှဲပြောင်းခြင်းသည် သီးခြားအဆင့်များဖြစ်သည်။

## နောက် Admin security batch

- [ ] Admin ၃ ယောက်အတွက် ပိုင်ရှင်သတ်မှတ်ထားသော [Admin security roadmap](ADMIN_SECURITY_ROADMAP.md) ကို အကောင်အထည်ဖော်ရန် — TOTP 2FA၊ public registration ပိတ်ထားမှု၊ database role/active check၊ password မှားမှု ၅ ကြိမ်အတွက် ၁၅ မိနစ် lockout နှင့် audit log။ အသေးစိတ်သတ်မှတ်ချက်နှင့် acceptance checklist ကို ထိုဖိုင်တစ်ခုတည်းတွင် ထိန်းသိမ်းမည်။ ယခု မှတ်တမ်းတင်ထားခြင်းသာဖြစ်ပြီး feature များ ထည့်ပြီးပြီဟု မသတ်မှတ်ရ။

## Custom domain မပြောင်းမီ လုပ်ရန်

ပြီးဆုံးသည့်အခါ checkbox ဖြည့်ပြီး စစ်ဆေးသည့်ရက်နှင့် ရလဒ်ကို အောက်တွင် မှတ်တမ်းတင်ပါ။ အသေးစိတ် commands/configuration များကို [deployment guide](DEPLOYMENT.md) နှင့် [မြန်မာလို deployment guide](VERCEL_PRODUCTION_MY.md) တွင်သာ ထိန်းသိမ်းပါ။

- [ ] WordPress files/database နှင့် လက်ရှိ DNS records ကို backup ယူပါ။ Neon backup/recovery နည်းလမ်းနှင့် ပြန်လည်အသုံးပြုနိုင်မည့် release ကို သတ်မှတ်ပါ။
- [ ] Desktop နှင့် 375 × 667 mobile တွင် English / မြန်မာ / 中文၊ Light / Warm / Dark၊ logo၊ ဘယ်ဘက် drawer၊ dropdown၊ keyboard navigation နှင့် စာရှည်များကို စစ်ပါ။ Physical iPhone 7 / iOS 12.5+ Safari စစ်ဆေးမှု ကျန်သည်။ Legacy build အောင်မြင်ခြင်းကို device စစ်ပြီးဟု မယူဆပါနှင့်။
- [ ] Production admin ဖြင့် draft → preview → publish → edit → archive ကို စမ်းပါ။ Public article၊ cover image၊ clean URL နှင့် sign-out ကို စစ်ပါ။ စမ်းသပ်ပို့စ်ကို archive လုပ်ပြီး ရလဒ်မှတ်တမ်းတင်ပါ။
- [ ] Contact form မှ မိမိ၏ test message ပို့ပြီး Inbox နှင့် notification bell တွင် ပေါ်ကြောင်း စစ်ပါ။
- [ ] Admin မှ email reply အမှန်တကယ်ပို့လိုပါက Render တွင် SMTP ဖြည့်ပြီး test recipient ဆီ ရောက်ကြောင်း စစ်ပါ။ SPF/DKIM ကို mail provider အတိုင်း ပြင်ဆင်ပါ။ SMTP delivery မစစ်ရသေးပါ။ Inbox သည် website contact messages အတွက်ဖြစ်ပြီး Gmail synchronization မဟုတ်ပါ။
- [ ] Article URL ဖြင့် Facebook / LinkedIn / X share preview၊ title၊ description နှင့် cover image စစ်ပါ။
- [ ] Render Free cold start ကို စမ်းပြီး အသုံးပြုမည့် hosting plan ကို ဆုံးဖြတ်ပါ။ Sleep ပြီးနောက် request နှေးခြင်းကြောင့် Vercel proxy timeout ဖြစ်နိုင်သည်။ အမြဲအသင့်ရှိရန် လိုပါက always-on instance ကို စဉ်းစားပါ။
- [ ] Vercel Domains တွင် apex နှင့် www ကို ချိတ်ပါ။ Dashboard ပြသသော DNS records အတိုင်းသာ ပြောင်းပြီး mail records ထိန်းထားပါ။ HTTPS နှင့် www → apex redirect စစ်ပါ။
- [ ] Canonical domain ပြောင်းသည့်အခါ Vercel `SITE_URL` နှင့် Render `FRONTEND_URL` ကို `https://thutanyana.org` အဖြစ် ညှိပြီး နှစ်ဖက် redeploy လုပ်ပါ။ `BACKEND_URL` သည် Render origin ဖြစ်ပြီး `/api` မပါရပါ။ Matching `API_PROXY_SECRET` ကို မပြောင်းဘဲထားပါ။ Domain အသစ်မှ admin write/contact/share/ready စစ်ဆေးမှု ထပ်လုပ်ပါ။

## Content နှင့် နောက်ထပ်တိုးချဲ့ရန်

- [ ] မရရှိခဲ့သော မူရင်း `Youth_employ_opp_140423.pdf` ကို ပိုင်ရှင်ထံမှ ရယူပြီး source link ပြင်ပါ။ အခြား PDF ကို အစားမထိုးပါနှင့်။ အသေးစိတ်နှင့် external video/Facebook image ကန့်သတ်ချက်များကို [content migration](CONTENT_MIGRATION.md) တွင် ကြည့်ပါ။
- [ ] မြန်မာ/တရုတ် historical article translations ကို လူဖြင့်စစ်ဆေးပြီး ထည့်ပါ။ Interface ဘာသာပြန်ခြင်းသည် article အားလုံးကို ဘာသာပြန်ပြီးဟု မဆိုလိုပါ။
- [ ] Local တွင် ရေးထားသော sample/new posts များကို production တွင် လိုပါက production Admin မှ တစ်ကြိမ်သာ ပြန်ဖန်တီးပါ။ [Sample post](examples/SAMPLE_POST.md) ကို သုံးနိုင်သည်။ WordPress seed သည် local authored posts/accounts/messages ကို Neon သို့ မရွှေ့ပါ။ Production database ကို reset မလုပ်ပါနှင့်။
- [ ] Binary image upload လိုအပ်လာပါက storage provider နှင့် upload workflow ကို သီးခြားစီမံပါ။ လက်ရှိ media library နှင့် HTTPS image URL နည်းလမ်းကို ဆက်သုံးနိုင်သည်။

## နောက် release မတိုင်မီ GitHub PR

1. `main` မှ feature branch တစ်ခု ခွဲပြီး ပြင်ဆင်ပါ။ Commit subject ကို ပိုင်ရှင်၏ စည်းမျဉ်းအတိုင်း `initial commit` သုံးပါ။
2. Branch ကို push ပြီး **base: main / compare: မိမိ branch** ဖြင့် Pull Request ဖွင့်ပါ။ ယခု handoff PR အတွက် [အသင့်ရေးထားသောစာ](PULL_REQUEST_DRAFT.md) ရှိသည်။
3. **Files changed** ကိုဖတ်ပြီး CI result စစ်ပါ။ PR description တွင် မိမိရေးချင်သော ရည်ရွယ်ချက်၊ screenshot နှင့် လက်ခံစစ်ဆေးမှုကို ဖြည့်ပါ။ Secrets မထည့်ပါနှင့်။
4. Vercel Preview မှ UI ကို review လုပ်ပါ။ Production API သည် exact origin စစ်သောကြောင့် preview မှ admin write စမ်းရန် သီးခြား backend/Neon branch နှင့် matching origin လိုသည်။ Preview ကို production database သို့ အလိုအလျောက် ချိတ်မထားပါနှင့်။
5. ပိုင်ရှင် review ပြီးမှ merge လုပ်ပါ။ `main` auto-deploy ဖွင့်ထားပါက merge ပြီးနောက် Vercel/Render deploy စတင်နိုင်သည်။ PR တစ်ခုဖွင့်ထားခြင်းက `main` သို့ တိုက်ရိုက် push ကို မပိတ်ပင်ပါ။ PR ဖြင့်သာ release လုပ်ရန် GitHub branch rule နှင့် deployment settings ကို ပိုင်ရှင်က သတ်မှတ်နိုင်သည်။

ဤ handoff branch တွင် documentation နှင့် PR template သာ ပါဝင်သည်။ ယခင် `main` တွင် ရှိပြီးသား application changes များကို ဤ PR က အသစ်ထပ်တင်ခြင်း မဟုတ်ပါ။ GitHub PR ကို ပိုင်ရှင်ကိုယ်တိုင် စာဖြည့်ပြီး ဖွင့်ရန် ပြင်ဆင်ထားခြင်းဖြစ်ပြီး merge မလုပ်ထားပါ။

## စစ်ဆေးရလဒ် မှတ်တမ်း

| စစ်ဆေးချက် | ရက်စွဲ / စစ်ဆေးသူ | ရလဒ် / အထောက်အထား |
| --- | --- | --- |
| Desktop / mobile / iPhone | မစစ်ရသေး | |
| Production post workflow | မစစ်ရသေး | |
| Contact / notifications / SMTP | မစစ်ရသေး | |
| Social preview | မစစ်ရသေး | |
| Backup / domain / canonical origin | မပြီးသေး | |

နောက် Codex session ကို [continuation guide](CODEX_CONTINUATION.md) ဖြင့်စပြီး ဤ checklist တွင် ပြီးပြီးသားများကို ထပ်မလုပ်ဘဲ လက်ရှိအခြေအနေအတိုင်း ဆက်လုပ်ပါ။
