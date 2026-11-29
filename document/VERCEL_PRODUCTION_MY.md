# Thuta Nyana — Production တင်ရန် အဆင့်လိုက်လမ်းညွှန်

ဤ repository အတွက် 28 November 2026 တွင် စစ်ဆေးပြင်ဆင်ထားသော လမ်းညွှန်ဖြစ်ပါသည်။ Cloud deployment၊ production account ဖန်တီးခြင်းနှင့် DNS ပြောင်းခြင်းတို့ကို ယခု revision တွင် မပြုလုပ်ရသေးပါ။

အသုံးပြုမည့်ပုံစံမှာ **Vercel → Render → Neon** ဖြစ်သည်။ Vercel က React website၊ Admin UI၊ API proxy နှင့် article sharing metadata ကို ပေးမည်။ Render က Express API ကို run မည်။ Neon က PostgreSQL database ဖြစ်သည်။ Admin login အလုပ်လုပ်ရန် သုံးခုလုံး ချိတ်ဆက်ပြီးရပါမည်။

## 1. မစတင်မီ ပြင်ဆင်ရန်

1. GitHub repository `wzhtoo/thutanyana-org` ၏ `main` branch ကို အသုံးပြုပါ။ နောက်ဆုံး UI revision GitHub သို့ ရောက်ပြီးကြောင်း စစ်ပါ။
2. WordPress files/database ကို backup သိမ်းပါ။ Domain ကို အဆင့် 8 အထိ မပြောင်းသေးပါနှင့်။
3. Vercel၊ Render နှင့် Neon account များတွင် sign in ဝင်ပါ။ Repository ချိတ်ရန် GitHub access ပေးပါ။
4. Production admin အတွက် မိမိအသုံးပြုမည့် email နှင့် password manager တွင် သိမ်းထားသော သီးခြား password ကို ပြင်ဆင်ပါ။ Password သည် 15+ characters (maximum 72 UTF-8 bytes) ဖြစ်ရမည်။ Local preview password သည် production account မဟုတ်ပါ။
5. ဤ guide မှ example domain များကို copy မလုပ်ဘဲ dashboard တွင် တကယ်ရလာသော URL ဖြင့် အစားထိုးပါ။ URL origin ဆိုသည်မှာ `https://example.com` အထိသာ ဖြစ်ပြီး `/admin`၊ `/api` နှင့် နောက်ဆုံး `/` မထည့်ပါနှင့်။

Project သည် Node 22.12+ နှင့် 24 ကို support လုပ်ထားသည်။ ဤ production လမ်းညွှန်တွင် **Node `24.x`** ကို Vercel/Render နှစ်ခုလုံး၌ ရွေးပါ။ Provider default သည် အနာဂတ်တွင် ပြောင်းနိုင်သဖြင့် version ကို တိတိကျကျ ရွေးထားပါ။ [Vercel Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), [Render Node version](https://render.com/docs/node-version)။

## 2. Neon database ဖန်တီးရန်

1. Neon dashboard တွင် **New project** ရွေးပြီး `thutanyana-production` ကဲ့သို့ အမည်ပေးပါ။ Production အတွက် သီးခြား project/branch ကို သုံးပါ။
2. Render API နှင့် နီးစပ်သော region ကို ရွေးပါ။ Database name နှင့် role ကို မှတ်ထားပါ။
3. **Connect** တွင် production branch၊ database နှင့် role မှန်ကြောင်း စစ်ပါ။
4. Connection pooling ဖွင့်ပြီး ရလာသော connection string ကို Render ၏ `DATABASE_URL` အတွက် သိမ်းထားပါ။ Hostname တွင် `-pooler` ပါလေ့ရှိသည်။
5. Connection pooling ပိတ်ပြီး ရလာသော direct connection string ကို Render ၏ `DIRECT_URL` အတွက် သိမ်းထားပါ။
6. Neon ပေးထားသော SSL parameters ကို ထိန်းထားပါ။ နှစ်ခုလုံး၌ `sslmode=require` ပါရမည်။ Connection strings များကို Git၊ frontend code သို့မဟုတ် chat ထဲ မထည့်ပါနှင့်။

ဤ project ၏ Prisma 7 runtime သည် `@prisma/adapter-pg` ကို သုံးသည်။ Runtime URL ကို `backend/src/lib/db.ts` က ဖတ်ပြီး migrations အတွက် direct URL ကို `backend/prisma.config.ts` က ဖတ်သည်။ Driver ပြောင်းရန် သို့မဟုတ် schema ထဲ database password ရေးရန် မလိုပါ။ [Neon connection pooling](https://neon.com/docs/connect/connection-pooling), [Prisma 7 connection pools](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/databases-connections/connection-pool)။

## 3. Vercel project ကို အရင်ဖန်တီးရန်

ပထမ deploy ၏ ရည်ရွယ်ချက်မှာ Render တွင် သတ်မှတ်ရန် တကယ့် frontend production URL ရရှိဖို့ ဖြစ်သည်။ API မချိတ်ရသေးချိန် website ၏ မူရင်း content ကို ကြည့်နိုင်သော်လည်း Admin login မရသေးပါ။

1. Vercel dashboard → **Add New → Project** သို့ သွားပါ။
2. GitHub repository **wzhtoo/thutanyana-org** ကို Import လုပ်ပါ။
3. အောက်ပါ settings များကို သတ်မှတ်ပါ။ `vercel.json` က build/output settings ကို ပေးထားပြီးသားဖြစ်သည်။

| Setting           | ဖြည့်ရန်                                                          |
| ----------------- | -------------------------------------------------------------- |
| Production Branch | `main`                                                         |
| Framework Preset  | `Vite`                                                         |
| Root Directory    | Repository root — default `./` အတိုင်းထားပါ။ `frontend` မရွေးပါနှင့်။ |
| Install Command   | `npm ci`                                                       |
| Build Command     | `npm run build -w frontend`                                    |
| Output Directory  | `frontend/dist`                                                |
| Node.js Version   | `24.x` — Project Settings ၏ build settings တွင် စစ်ပါ။            |

4. **Deploy** လုပ်ပါ။ Build အောင်မြင်ပြီးနောက် project ၏ production domain ကို copy လုပ်ပါ။ ဥပမာ `https://your-project.vercel.app`။ Deploy တစ်ခုချင်းစီအတွက် ထုတ်ပေးသော random preview URL ကို မယူပါနှင့်။
5. Node version ကို ပထမ Import form တွင် မရွေးနိုင်လျှင် Project Settings တွင် `24.x` သတ်မှတ်ပြီး Redeploy လုပ်ပါ။

Repository root ကို ထားမှ `api/proxy.ts`၊ `api/article.ts` နှင့် `shared/` များ deploy ထဲ ပါမည်။ Frontend folder တစ်ခုတည်း တင်ခြင်းဖြင့် project တစ်ခုလုံး အလုပ်မလုပ်နိုင်ပါ။ [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite), [Build configuration](https://vercel.com/docs/builds/configure-a-build)။

## 4. Render backend API တင်ရန်

1. Render dashboard → **New → Web Service** ကို ရွေးပါ။
2. တူညီသော GitHub repository နှင့် `main` branch ကို ချိတ်ပါ။
3. Region ကို Neon နှင့် နီးစပ်အောင် ရွေးပါ။
4. အောက်ပါ values ကို ဖြည့်ပါ။

| Setting            | ဖြည့်ရန်                                                       |
| ------------------ | ----------------------------------------------------------- |
| Name               | ဥပမာ `thutanyana-api` — ရနိုင်သောအမည်ကို ရွေးပါ။                   |
| Language / Runtime | `Node`                                                      |
| Root Directory     | အလွတ်ထားပါ — repository root ကို သုံးရန်။                          |
| Build Command      | `npm ci --include=dev && npm run build -w backend`          |
| Start Command      | `npm run db:migrate -w backend && npm run start -w backend` |
| Health Check Path  | `/api/ready`                                                |
| Instance Type      | Production အတွက် sleep မဝင်သော paid instance ကို ရွေးပါ။          |

Repository ၏ `render.yaml` ကို Blueprint ဖြင့် သုံးလည်းရသည်။ ထို template တွင် preview အတွက် `plan: free` ဖြစ်နေသဖြင့် production တင်ရာတွင် instance type ကို စစ်ရွေးပါ။ Free service တွင် idle sleep နှင့် Shell မရသည့် ကန့်သတ်ချက်များရှိသည်။ ဤ guide ၏ seed/admin setup သည် Render Dashboard Shell ကို သုံးမည်။ [Render free limits](https://render.com/docs/free), [Shell availability](https://render.com/docs/ssh)။

5. **Environment** တွင် အောက်ပါ values ထည့်ပါ။

| Variable           | Value                                            |
| ------------------ | ------------------------------------------------ |
| `NODE_VERSION`     | `24.x`                                           |
| `NODE_ENV`         | `production`                                     |
| `FRONTEND_URL`     | အဆင့် 3 မှ exact Vercel production origin           |
| `DATABASE_URL`     | Neon pooled connection string                    |
| `DIRECT_URL`       | Neon direct connection string                    |
| `TRUST_PROXY`      | `2` — လက်ရှိ Vercel → Render path အတွက် configuration |
| `API_PROXY_SECRET` | အောက်ပါအတိုင်း generate လုပ်ထားသော သီးခြား secret       |

`API_PROXY_SECRET` ကို local terminal တွင် တစ်ကြိမ် generate လုပ်ပြီး password manager တွင် သိမ်းနိုင်ပါသည်။

```powershell
node --input-type=module -e "import { randomBytes } from 'node:crypto'; console.log(randomBytes(32).toString('hex'))"
```

ရလာသော value ကို Render နှင့် အဆင့် 6 ရှိ Vercel တွင် **တူညီစွာ** သုံးပါ။ Blueprint က secret generate လုပ်ပေးပြီးသားဆိုလျှင် ထို value ကိုပဲ Vercel သို့ copy လုပ်ပါ။ Secret နှစ်ခု မတူရပါ။ `VITE_` prefix မတပ်ပါနှင့်။

6. Service ကို create/deploy လုပ်ပါ။ Build logs တွင် migrations ပြီးစီးပြီး server ready ဖြစ်သည်အထိ စောင့်ပါ။ `PORT` ကို Render ပေးထားသော value အတိုင်း backend က ဖတ်သုံးမည်ဖြစ်၍ ကိုယ်တိုင် 4000 သတ်မှတ်ရန် မလိုပါ။
7. Render ပေးသော တကယ့် URL ၏ `/api/ready` ကို ဖွင့်ပါ။ HTTP 200 နှင့် ready result ပြရမည်။ ဥပမာ `https://your-api.onrender.com/api/ready`။

Production API ၏ health/readiness မှလွဲ၍ အခြား endpoints များသည် Vercel proxy secret လိုအပ်သည်။ Render `/api/posts` ကို browser မှ တိုက်ရိုက်ဖွင့်ရာ၌ 403 ရခြင်းသည် configuration အရ ဖြစ်နိုင်သည်။ Proxy chain ကို ပြောင်းလျှင် `TRUST_PROXY` ကို actual hops နှင့် ပြန်စစ်ပါ။ `true` ဖြင့် အားလုံး trust မလုပ်ပါနှင့်။ [Express proxy configuration](https://expressjs.com/en/guide/behind-proxies/), [Render Web Services](https://render.com/docs/web-services)။

## 5. မူရင်း content နှင့် production admin ဖန်တီးရန်

### Render Free သုံးထားလျှင်

Free service တွင် Shell မရပါ။ ဤ repository ကို ဖွင့်ထားသော VS Code Terminal မှ အောက်ပါ command ကို run ပါ။

```powershell
npm.cmd run production:admin
```

မေးလာသည့် numbered steps အတိုင်း **admin email → display name → production Neon DIRECT_URL → password → password အတည်ပြုချက်** ကို ဖြည့်ပါ။ Email မမှန်/လွတ်နေလျှင် step 1 မှ မကျော်ပါ။ URL နှင့် password သည် screen ပေါ် မပေါ်ပါ။ Paste/type ပြီး Enter နှိပ်ပါ။ URL လက်ခံပြီးလျှင် `Production Neon URL received` ပြမည်။ Password သည် 15+ characters (maximum 72 UTF-8 bytes) ဖြစ်ရပါမည်။ URL/password ကို chat၊ command arguments သို့မဟုတ် .env.example ထဲ မရေးပါနှင့်။ Git Bash မှ repository root သို့ ဝင်ရန် `cd /d/GitHub_Wzhtoo/thutanyana-org` သုံးပါ။

ဤ helper သည် local .env ကို မပြင်ဘဲ မိမိထည့်သော Neon URL ကို child processes အတွက်သာ သုံးမည်။ ရှိပြီးသား account ကို reset မလုပ်ဘဲ လက်ရှိ create-admin CLI ကို ပြန်သုံးသည်။ Account အသစ်ရပြီးနောက် မူရင်း WordPress content ကို existing seed ဖြင့် import လုပ်ပေးမည်။ Local database/account များကို မပြောင်းပါ။ Neon schema migrations ကို Render start command က ပြုလုပ်ပြီးဖြစ်ရပါမည်။

`Administrator created` ပြလျှင် production website ၏ `/admin` တွင် **မိမိခုဖြည့်ခဲ့သော email/password** ဖြင့် ဝင်ပါ။ Password ကို Vercel က အလိုအလျောက် ထုတ်မပေးပါ။ Existing account message ပြလျှင် ယင်း account ၏ password ကို မပြောင်းပေးပါ။

### Paid Render Shell သုံးလျှင်

Render service → **Shell** ကို ဖွင့်ပါ။ Shell သည် repository root တွင် ရှိကြောင်း `pwd` နှင့် `ls` ဖြင့် စစ်ပြီး root `package.json`၊ `backend`၊ `frontend` ရှိကြောင်း အတည်ပြုပါ။

မူရင်း WordPress content ကို တစ်ကြိမ် import လုပ်ရန်:

```sh
npm run db:seed -w backend
```

Seed သည် မူရင်း page 18 ခုနှင့် post 9 ခုကို import လုပ်ပြီး ပြင်ဆင်ထားသော existing records များကို overwrite မလုပ်ပါ။ Production တွင် `db push`၊ `migrate reset` သို့မဟုတ် database reset မသုံးပါနှင့်။

Admin အတွက် Render → Environment တွင် ယာယီထည့်ပါ:

| Variable         | ဖြည့်ရန်                                                   |
| ---------------- | ------------------------------------------------------- |
| `ADMIN_EMAIL`    | မိမိ၏ production admin email                              |
| `ADMIN_NAME`     | Admin display name                                      |
| `ADMIN_PASSWORD` | Password manager တွင် သိမ်းထားသော 15+ character password (maximum 72 UTF-8 bytes) |

Environment ကို Save/deploy လုပ်ပြီး အသစ်ဖွင့်သော Shell မှ run ပါ:

```sh
npm run admin:create -w backend
```

`Administrator created` ပြလျှင် `ADMIN_PASSWORD` ကို Render Environment မှ ဖယ်ပြီး Save/deploy လုပ်ပါ။ Login အတွက် ထို variable ကို ထိန်းထားရန် မလိုပါ။ Account သည် Neon database တွင် password hash ဖြင့် ရှိနေမည်။ `This admin already exists` ပြလျှင် ထို command က password ကို reset မလုပ်ပေးပါ။ မိမိမှတ်ထားသော production password ဖြင့် ဝင်ရမည်။

Local database တွင် ဖန်တီးထားသော account၊ sample post၊ draft နှင့် inbox messages များသည် Neon ထဲ အလိုအလျောက် မပြောင်းပါ။ လက်ရှိ sample article ကို production တွင် ပြန်တင်လိုလျှင် [SAMPLE_POST.md](examples/SAMPLE_POST.md) မှ စာသားများကို production Admin တွင် ဖြည့်နိုင်ပါသည်။ Cover `/media/examples/research-question-cover-v1.png` သည် Git ထဲရှိသောကြောင့် frontend deploy နှင့် ပါလာမည်။ Local records အားလုံးကို ပြောင်းလိုလျှင် သီးခြား data migration အဖြစ် စီစဉ်ပါ။

## 6. Vercel နှင့် API ချိတ်ရန်

1. Vercel project → **Settings → Environment Variables** သို့ သွားပါ။
2. အောက်ပါ variables သုံးခုကို **Production** environment အတွက် ထည့်ပါ။

| Variable           | Value                                                                 |
| ------------------ | --------------------------------------------------------------------- |
| `BACKEND_URL`      | Render origin — ဥပမာ `https://your-api.onrender.com`။ `/api` မထည့်ပါနှင့်။ |
| `SITE_URL`         | လက်ရှိ canonical frontend origin — အဆင့် 3 မှ production `.vercel.app` URL  |
| `API_PROXY_SECRET` | Render တွင် ထည့်ထားသော secret အတူတူ                                         |

3. `VITE_API_URL` ကို မထည့်ပါနှင့်။ ရှိနေပါက ဖယ်ပါ။ Frontend သည် same-origin `/api` ကို သုံးပြီး cookie login ကို proxy က ပို့ပေးမည်။ Database URLs၊ SMTP password နှင့် admin password တို့ကို Vercel တွင် ထည့်ရန် မလိုပါ။
4. **Deployments → latest Production deployment → Redeploy** လုပ်ပါ။ Environment ပြောင်းလဲမှုများသည် deploy အသစ်တွင်သာ သက်ရောက်သည်။ [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)။
5. Vercel URL ၏ `/api/ready` ကို ဖွင့်ပါ။ HTTP 200 ရရမည်။ ထို့နောက် Vercel `/admin` တွင် အဆင့် 5 မှ production account ဖြင့် ဝင်ပါ။

Production variables များကို Preview အတွက် အလိုအလျောက် မသုံးပါနှင့်။ Preview တွင် admin writes စမ်းလိုလျှင် သီးခြား backend/Neon branch နှင့် ထို preview ၏ exact `FRONTEND_URL` လိုအပ်သည်။ Production origin guard က random preview domains အားလုံးကို ခွင့်မပြုထားပါ။

## 7. Domain မပြောင်းမီ စမ်းရန်

1. Public website တွင် logo၊ မူရင်းပုံများ၊ About director သုံးယောက်နှင့် EN/MY/中文 ကို စစ်ပါ။
2. `/services`၊ `/about-us`၊ `/resources/library` နှင့် article URL တစ်ခုကို direct ဖွင့်/refresh စမ်းပါ။ Section URLs တွင် `#` မပါရပါ။
3. `/admin` မှ login → draft save → preview → publish → edit → archive → sign out လုပ်စမ်းပါ။ Test article ကို သီးခြားသိသာသောအမည်ဖြင့် သုံးပါ။
4. မိမိပိုင် test email ဖြင့် contact form ပို့ပြီး Admin Inbox/notification တွင် ရောက်ကြောင်း စစ်ပါ။
5. Article sharing preview ကို Facebook/LinkedIn/X တွင် စစ်ပါ။ Canonical URL နှင့် cover image သည် လက်ရှိ production frontend domain မှ ဖြစ်ရမည်။
6. Desktop နှင့် mobile 375 × 667 တွင် စာအချိုး၊ logo၊ dropdown၊ ဘယ်ဘက် hamburger နှင့် horizontal overflow ကို စစ်ပါ။ Physical iPhone 7/iOS 12.5+ စစ်ဆေးမှုကိုလည်း သီးခြားလုပ်ပါ။

Homepage ပြရုံဖြင့် backend ချိတ်ဆက်ပြီးဟု မယူဆပါနှင့်။ Bundled WordPress fallback ကြောင့် API မရှိလည်း မူရင်းစာမျက်နှာများကို ပြနိုင်သည်။ `/api/ready` နှင့် အမှန်တကယ် Admin save/login ကို စမ်းမှ သိနိုင်မည်။

Email reply သုံးရန် Render Environment တွင် `SMTP_HOST`၊ `SMTP_PORT`၊ `SMTP_SECURE`၊ `SMTP_USER`၊ `SMTP_PASSWORD`၊ `SMTP_FROM` ကို provider အတိုင်း ဖြည့်ပြီး redeploy လုပ်ပါ။ Port 465 အတွက် `SMTP_SECURE=true`၊ STARTTLS 587 အတွက် `false` ဖြစ်သည်။ Provider ၏ SPF/DKIM နှင့် hosting plan ၏ outbound SMTP support ကို စစ်ပါ။ မိမိပိုင် test address သို့ reply ပို့ပြီး receipt ကို စစ်ပါ။ SMTP မသတ်မှတ်ရသေးလျှင် Admin Send ကို ပိတ်ထားမည်။

## 8. thutanyana.org domain ချိတ်ရန်

အထက်ပါ `.vercel.app` စမ်းသပ်မှု အောင်မြင်ပြီးမှ ဤအဆင့်ကို လုပ်ပါ။

1. Vercel → **Settings → Domains → Add** တွင် `thutanyana.org` ထည့်ပါ။ `www.thutanyana.org` ကိုပါ ထည့်ပြီး apex `thutanyana.org` သို့ redirect လုပ်ပါ။
2. Domain registrar/DNS provider တွင် Vercel dashboard က **ထို project အတွက် ပြသသော exact DNS records** ကို ဖြည့်ပါ။ အခြား tutorial မှ IP address ကို မခန့်မှန်းသုံးပါနှင့်။ လက်ရှိ email အတွက် MX၊ SPF၊ DKIM နှင့် DMARC records များကို ထိန်းထားပါ။
3. Vercel တွင် domain/HTTPS ready ဖြစ်ကြောင်း စစ်ပါ။ [Vercel domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)။
4. Render `FRONTEND_URL` ကို `https://thutanyana.org` ပြောင်းပြီး deploy လုပ်ပါ။
5. Vercel Production `SITE_URL` ကို `https://thutanyana.org` ပြောင်းပြီး Redeploy လုပ်ပါ။ `BACKEND_URL` နှင့် secret သည် တူညီနေမည်။
6. `https://thutanyana.org/api/ready`၊ `/admin`၊ public sections၊ contact နှင့် article sharing ကို ထပ်စမ်းပါ။ `www` redirect ကိုလည်း စစ်ပါ။

ဤပြောင်းလဲမှုပြီးနောက် Admin ကို canonical `https://thutanyana.org/admin` မှပဲ အသုံးပြုပါ။ Render က custom domain တစ်ခုကို exact origin အဖြစ် ခွင့်ပြုထားသဖြင့် ယခင် `.vercel.app` origin မှ writes များသည် 403 ရနိုင်သည်။ WordPress backup နှင့် DNS မပြောင်းမီ record values များကို rollback အတွက် သိမ်းထားပါ။

## အများဆုံးတွေ့နိုင်သော ပြဿနာများ

| လက္ခဏာ                                      | စစ်ရန်                                                                                                                  |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `Unable to connect` / 502 / 503            | Render service ready ဖြစ်သလား၊ `BACKEND_URL` မှန်သလား၊ Vercel function logs တွင် upstream timeout ရှိသလား စစ်ပါ။              |
| Vercel `/api/ready` ရသော်လည်း login/save 403 | Secret နှစ်ဖက်တူသလား၊ `FRONTEND_URL` သည် browser မှ လက်ရှိအသုံးပြုသော exact origin ဟုတ်သလား၊ env ပြင်ပြီး deploy နှစ်ဖက်လုပ်ပြီးပြီလား စစ်ပါ။ |
| Login 401 / invalid credentials            | Production account ကို production Neon တွင် ဖန်တီးထားသလား၊ local account သုံးနေသလား စစ်ပါ။                                     |
| Website ပြသော်လည်း Admin data မရ             | Fallback content ဖြစ်နိုင်သည်။ Vercel `/api/ready`၊ Render logs နှင့် Neon connection strings ကို စစ်ပါ။                         |
| Direct article refresh 404                 | Root Directory သည် repository root ဟုတ်သလား၊ `vercel.json` နှင့် `api/article.ts` deploy ထဲ ပါသလား စစ်ပါ။                     |
| Environment ပြင်သော်လည်း အရင်အတိုင်း              | Settings သိမ်းပြီး Vercel Redeploy / Render deploy လုပ်ပါ။                                                                 |
| Local sample post မပါ                      | Seed က မူရင်း WordPress records ကိုသာ import လုပ်သည်။ အဆင့် 5 ရှိ sample pack ကို production Admin မှ ပြန်ဖြည့်ပါ။                     |
| Email reply Send ပိတ်နေ                      | Render SMTP variables ပြည့်စုံသလား၊ provider/port/authentication မှန်သလား စစ်ပါ။                                             |

## နောင် update တင်ရန်

UI ပြင်ပြီး GitHub `main` သို့ push လုပ်လျှင် Git auto-deploy ချိတ်ထားသည့် Vercel/Render က build ပြန်လုပ်မည်။ Render start command က checked-in migrations ကို အရင် apply လုပ်သည်။ Production data ကို မပျောက်စေရန် migration များကို backward compatible ရေးပြီး database backup ယူပါ။ Environment ပြောင်းလျှင် deploy အသစ် လုပ်ပါ။ Local အလုပ်ဆက်လုပ်ရာတွင် production Neon URL ကို local `.env` ထဲ မပြောင်းထည့်ဘဲ development database ကိုသာ သုံးပါ။
