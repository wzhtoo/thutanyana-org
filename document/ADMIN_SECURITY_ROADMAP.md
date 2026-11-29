# Admin security — နောက်ပိုင်း အကောင်အထည်ဖော်မည့် အစီအစဉ်

သတ်မှတ်ရက် — 29 November 2026

ပိုင်ရှင်၏ ဆုံးဖြတ်ချက် — သတ်မှတ်ထားသော Admin ၃ ယောက်အတွက် အောက်ပါ ကာကွယ်မှု ၅ ခုကို နောက် security batch တွင် အကောင်အထည်ဖော်မည်။

ဤဖိုင်သည် နောင်လုပ်ဆောင်ရန် သတ်မှတ်ချက်ဖြစ်သည်။ ယခု batch တွင် document သာ ပြင်ထားပြီး 2FA၊ RBAC၊ account lockout သို့မဟုတ် audit log ကို ထည့်ပြီးပြီဟု မဆိုလိုပါ။ Admin ၃ ယောက်လုံး production တွင် ဖန်တီးပြီးဖြစ်ကြောင်းလည်း ဤမှတ်တမ်းက အတည်မပြုပါ။

## လက်ရှိ code နှင့် ရည်မှန်းချက်

| အပိုင်း | လက်ရှိ repository code | နောက်လုပ်ရန် |
| --- | --- | --- |
| Login | Email + password၊ bcrypt၊ database session | Admin ၃ ယောက်လုံး TOTP 2FA |
| Registration | Public sign-up/register route မရှိ၊ internal create-admin CLI ရှိ | Public registration ပိတ်ထားမှုနှင့် mass-assignment ကာကွယ်မှုကို ဆက်ထိန်းပြီး regression test ထည့်ရန် |
| Authorization | Shared `requireAdmin` က session နှင့် expiry ကို database မှ စစ်သည် | Database role နှင့် active status ကို request တိုင်း ထပ်စစ်ရန် |
| Login attempts | IP တစ်ခုလျှင် ၁၅ မိနစ်အတွင်း login request ၁၀ ကြိမ် ကန့်သတ်ထားသည် | Password မှားမှု ၅ ကြိမ်အတွက် account ကို ၁၅ မိနစ် ယာယီပိတ်ရန်၊ IP limit နှင့် တွဲသုံးရန် |
| Audit | သီးခြား security audit table မရှိ | `audit_logs` နှင့် လိုအပ်သော event မှတ်တမ်းများ ထည့်ရန် |

ဤနှိုင်းယှဉ်ချက်သည် source code စစ်ဆေးချက်ဖြစ်ပြီး live deployment settings သို့မဟုတ် production security audit ရလဒ် မဟုတ်ပါ။

## 1. Admin ၃ ယောက်လုံးအတွက် TOTP 2FA

- Google Authenticator / Authy ကဲ့သို့ TOTP authenticator ဖြင့် အတည်ပြုမှုတစ်ဆင့် ထပ်ထည့်မည်။ Admin တစ်ယောက်စီ၏ account နှင့် secret သီးခြားဖြစ်ရမည်။
- Email + password မှန်ရုံဖြင့် admin API သုံးနိုင်သော full session မထုတ်ရ။ TOTP စစ်ပြီးမှ session ကို admin အသုံးပြုခွင့်ပေးမည်။ Login အဆင့်ကြား challenge မှ admin API သို့ မဝင်နိုင်ရ။
- Setup ကို TOTP code အမှန်ဖြင့် အတည်ပြုပြီးမှ 2FA ဖွင့်ထားသည်ဟု သတ်မှတ်မည်။ Secret ကို server ဘက်တွင် encrypted သိမ်းပြီး QR/secret ကို logs ထဲ မရေးရ။
- တစ်ကြိမ်သုံး recovery codes ကို hash လုပ်သိမ်းမည်။ Authenticator ပျောက်ခြင်း၊ ပြန်ချိတ်ခြင်းနှင့် 2FA ဖြုတ်ခြင်းအတွက် identity ပြန်စစ်သည့် recovery လုပ်ငန်းစဉ် သတ်မှတ်မည်။
- ရှိပြီးသား Forgot password သည် password ကိုသာ ပြန်သတ်မှတ်ရမည်။ 2FA ကို ကျော်ခွင့်ပေးခြင်း၊ inactive account ကို ပြန်ဖွင့်ခြင်း မဖြစ်ရ။ TOTP/recovery-code စမ်းသပ်မှုကိုလည်း ကန့်သတ်မည်။
- Password တစ်ခုတည်း ခိုးခံရမှုအတွက် ထပ်ဆင့်ကာကွယ်မှု ရရှိမည်။ TOTP သည် phishing အားလုံးကို တားနိုင်သည့် နည်းလမ်းမဟုတ်သဖြင့် password နှင့် code နှစ်ခုလုံး လှည့်ယူခံရမှုကိုပါ ထည့်စဉ်းစားမည်။

## 2. Public Admin sign-up ကို ဆက်လက်ပိတ်ထားခြင်း

- `/register`၊ `/signup` နှင့် ၎င်းတို့၏ API ပုံစံများမှ public admin ဖန်တီးခွင့် မပေးရ။ Frontend ခလုတ်ဖျောက်ထားခြင်းတစ်ခုတည်းကို ကာကွယ်မှုအဖြစ် မသုံးရ။
- Request body ထဲမှ `role: "admin"`၊ `is_active: true` သို့မဟုတ် permission ဆိုင်ရာ field များကို client ဆုံးဖြတ်ခွင့် မပေးရ။ Shared validation နှင့် server-side allowlist ဖြင့် mass assignment ကို ကာကွယ်မည်။
- ပိုင်ရှင်က သတ်မှတ်ထားသော Admin ၃ ယောက်ကိုသာ ရှိပြီးသား internal CLI သို့မဟုတ် ထိန်းချုပ်ထားသော seed ဖြင့် explicit create လုပ်မည်။ Email allowlist ၃ ခုကို application code ထဲ hardcode မလုပ်ရ။
- Seed ထပ်လုပ်ခြင်းကြောင့် account ထပ်ပေါ်ခြင်း၊ password ပြန်ပြောင်းခြင်း၊ inactive admin ပြန်အသက်ဝင်ခြင်း မဖြစ်ရ။ Default/shared password မထည့်ရ။

## 3. Database-backed role နှင့် active status

- ရှိပြီးသား Prisma `User` model ကို ဆက်သုံးပြီး `role` နှင့် active status ထည့်မည်။ စည်းမျဉ်းမှာ `role = 'admin'` နှင့် `is_active = true` ဖြစ်မှသာ admin အခွင့်အရေးရမည်။ TypeScript/Prisma naming ကို `isActive` သုံးပါက database `is_active` နှင့် mapping ကို တစ်နေရာတည်းတွင် သတ်မှတ်မည်။
- လက်ရှိ authentication သည် opaque cookie token ဖြစ်ပြီး user ID ပါသော JWT မဟုတ်ပါ။ Token hash မှ `Session.userId` ကို ရှာပြီး ဆက်စပ် `User` ၏ role/active status ကို admin API request တိုင်း database မှ စစ်မည်။
- Session ရှိနေသော်လည်း role မမှန်ခြင်း၊ inactive ဖြစ်ခြင်း၊ user မရှိတော့ခြင်း သို့မဟုတ် session သက်တမ်းကုန်ခြင်းအတွက် backend မှ deny လုပ်မည်။ Permission စစ်ဆေးမှုကို ရှိပြီးသား shared `requireAdmin` တွင်သာ ထိန်းသိမ်းမည်။
- Admin ကို ဖြုတ်ရန် `is_active = false` ပြောင်းပြီးနောက် နောက်လာသည့် request မှစ၍ session အဟောင်းဖြင့်ပါ ဝင်မရရ။ Login၊ 2FA challenge နှင့် password recovery တွင်လည်း inactive policy တူညီရမည်။
- Schema migration တွင် လက်ရှိ account များကို စစ်ဆေးပြီး explicit backfill လုပ်မည်။ နောင်ဖန်တီးသမျှ user အားလုံးကို default admin မပေးရ။

## 4. Login rate limiting နှင့် ယာယီ account lockout

- သတ်မှတ်ချက် — account တစ်ခုအတွက် ၁၅ မိနစ်အတွင်း password မှားမှု ၅ ကြိမ်ရှိလျှင် နောက်ထပ် ၁၅ မိနစ် login ယာယီပိတ်မည်။ လက်ရှိ ၁၀ requests/IP limit ရှိခြင်းကို ဤ account lockout ပြီးစီးခြင်းဟု မယူဆရ။
- Failed-attempt count၊ observation window နှင့် `lockedUntil` ကို database သို့မဟုတ် shared store တွင် atomic စီမံပြီး server restart / instance ပြောင်းခြင်းဖြင့် ကန့်သတ်မှု မပျောက်ရ။ IP နှင့် account အလိုက် ကန့်သတ်မှု နှစ်မျိုးကို တွဲသုံးမည်။
- မမှန်သော login၊ unknown account နှင့် locked account တို့အတွက် account ရှိ/မရှိ ခန့်မှန်းနိုင်သည့် အသေးစိတ်အဖြေ မပေးရ။ Lockout ကို အမြဲတမ်း account ပိတ်သည့်ပုံစံ မလုပ်ရ။ ပစ်မှတ်ထား၍ account ပိတ်အောင်လုပ်ခြင်းကိုလည်း ထည့်စဉ်းစားမည်။
- TOTP နှင့် recovery-code မှားမှုကို သီးခြားကန့်သတ်ပြီး အခြား login အဆင့်မှ limit ကျော်နိုင်သော လမ်းကြောင်း မရှိရ။
- Password hash အတွက် ရှိပြီးသား bcrypt implementation ကို ဆက်သုံးမည်။ Shared new-password policy ကို setup/reset တို့တွင် တူညီစွာသုံးပြီး plaintext password မသိမ်းရ။ နောင် Argon2id ပြောင်းလိုပါက hash migration ကို သီးခြားစီမံမည်။

## 5. Audit log

- `audit_logs` table တွင် actor user ID၊ အချိန် (UTC)၊ action၊ target type/ID၊ success/failure နှင့် request ID ကို မှတ်တမ်းတင်မည်။ Anonymous failure များတွင် actor ID မရှိနိုင်ကြောင်း schema က လက်ခံရမည်။
- Login အောင်မြင်/မအောင်မြင်ခြင်း၊ lockout၊ logout၊ password reset၊ 2FA setup/recovery/disable၊ role/active-status ပြောင်းခြင်းနှင့် resource create/edit/publish/archive/delete တို့ကို မှတ်တမ်းတင်မည်။ ရှိပြီးသား resources သည် archive သုံးနေသဖြင့် အမှန်တကယ်လုပ်သည့် action အတိုင်း မှတ်တမ်းတင်ရမည်။
- ရှိပြီးသား Inbox/email reply ကဲ့သို့ အရေးကြီး admin လုပ်ဆောင်ချက်များကိုလည်း event စာရင်းထဲ ထည့်မည်။ Password၊ session/reset token၊ OTP၊ TOTP secret၊ recovery code နှင့် email/message အပြည့်အစုံတို့ကို log ထဲ မထည့်ရ။
- Data ပြောင်းလဲမှုနှင့် သက်ဆိုင်သော audit event ကို transaction တစ်ခုတည်းတွင် သိမ်းနိုင်အောင် စီမံမည်။ Failed login ကဲ့သို့ မအောင်မြင်သော လုပ်ဆောင်ချက်လည်း မှတ်တမ်းကျန်ရမည်။
- Audit ကြည့်ခွင့်ကို backend permission ဖြင့် ကန့်သတ်ပြီး ပုံမှန် admin UI မှ log ပြင်/ဖျက်ခွင့် မပေးရ။ Retention၊ backup နှင့် log ထဲရှိ ကိုယ်ရေးအချက်အလက် ထိန်းသိမ်းမှုကို deployment အစီအစဉ်တွင် သတ်မှတ်မည်။

## အကောင်အထည်ဖော်ချိန် လက်ခံစစ်ဆေးရန်

- [ ] Admin ၃ ယောက်လုံး ကိုယ်ပိုင် account နှင့် TOTP setup/recovery လုပ်နိုင်ပြီး password တစ်ခုတည်းဖြင့် admin API မသုံးနိုင်ကြောင်း စမ်းရန်။
- [ ] Public registration၊ client-supplied role/active fields နှင့် direct admin API requests တို့မှ အခွင့်အရေးတိုးမရကြောင်း စမ်းရန်။
- [ ] Valid session ရှိနေစဉ် account ကို inactive / non-admin ပြောင်းပြီး နောက် request ချက်ချင်းပိတ်ကြောင်း စမ်းရန်။
- [ ] Password မှားမှု ၅ ကြိမ်၊ ၁၅ မိနစ် lockout၊ အချိန်ကျော်ပြီး ပြန်ဝင်နိုင်ခြင်း၊ restart/parallel requests နှင့် OTP limits ကို စမ်းရန်။
- [ ] Forgot password က 2FA ကို မကျော်နိုင်ခြင်း၊ inactive account မပြန်ဖွင့်ခြင်းနှင့် reset ပြီး session အဟောင်းများ ပိတ်ခြင်းကို စမ်းရန်။
- [ ] အောင်မြင်/မအောင်မြင်သော security events နှင့် admin data changes အတွက် audit မှတ်တမ်းရှိပြီး secrets မပါကြောင်း စမ်းရန်။
- [ ] Isolated database ပေါ်တွင် migration/backfill/integration tests၊ frontend/API checks နှင့် staging ပေါ်တွင် Admin ၃ ယောက်၏ enrollment ကို စစ်ပြီးမှ production rollout လုပ်ရန်။

Shared contracts၊ auth guard၊ SMTP/password recovery နှင့် Prisma modules များကို ပြန်သုံးပြီး [engineering rules](ENGINEERING_GUIDELINES.md) အတိုင်း batch တိုင်း duplicate audit လုပ်ရမည်။ Release ကို [ရှိပြီးသား review/deployment workflow](WORKFLOW.md#production-changes) အတိုင်း ဆက်လုပ်ရမည်။

ရည်မှန်းချက်မှာ Email + strong password + 2FA + rate limiting/account lockout + backend role/active check + audit log ကို တွဲသုံးရန်ဖြစ်သည်။ Controls ပါဝင်ခြင်းတစ်ခုတည်းကို production လုံခြုံရေး အာမခံချက်အဖြစ် မသတ်မှတ်ဘဲ implementation၊ recovery နှင့် deployment စစ်ဆေးမှု အောင်မြင်ခြင်းကို အတည်ပြုပြီးမှ release လုပ်မည်။
