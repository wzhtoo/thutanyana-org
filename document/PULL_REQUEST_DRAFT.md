# ယခု handoff အတွက် GitHub Pull Request စာ

**Base branch:** `main`

**Compare branch:** `docs/production-handoff`

GitHub တွင် **Compare & pull request** ကိုနှိပ်ပြီး အောက်ပါ title နှင့် description ကို ကူးထည့်နိုင်ပါသည်။ မိမိရေးချင်သော စာကို ပြင်ရေးပြီးမှ **Create pull request** နှိပ်ပါ။ ဤဖိုင်သည် ရေးရန်အသင့်ပြင်ထားသော draft ဖြစ်ပြီး GitHub တွင် PR ဖွင့်ပြီးဟု မဆိုလိုပါ။

## Title

```text
Document production handoff and pull request workflow
```

## Description — အောက်ပါစာကို ကူးထည့်ရန်

```markdown
## ပြောင်းလဲမှု

Thuta Nyana website နှင့် Admin အတွက် လက်ရှိ production အခြေအနေ၊ custom domain မပြောင်းမီ ကျန်သည့်အလုပ်များနှင့် နောက် release များကို Pull Request ဖြင့် review လုပ်မည့် workflow ကို မှတ်တမ်းတင်ထားသည်။

- `document/REMAINING_WORK.md` တွင် domain/DNS၊ backup၊ mobile/Safari၊ post/contact/email နှင့် social preview စစ်ဆေးရန် စာရင်းထည့်ထားသည်။
- Deployment မှတ်တမ်းတွင် production admin ဖန်တီးပြီး ဝင်ရောက်နိုင်ကြောင်း ပိုင်ရှင်အတည်ပြုထားသည့်အတိုင်း ပြင်ထားသည်။
- နောက် PR များအတွက် reusable GitHub template နှင့် workflow/continuation links ထည့်ထားသည်။

ဤ PR တွင် documentation နှင့် PR template သာ ပြောင်းလဲသည်။ Application UI/API/database schema ပြောင်းလဲမှု မပါဝင်ပါ။ ယခင် application revisions များသည် `main` နှင့် Vercel production တွင် ရှိပြီးဖြစ်သည်။

## စစ်ဆေးမှု

- Markdown local links နှင့် `git diff --check` ကို စစ်ထားသည်။
- Application baseline `7390801` တွင် root tests 18 ခု၊ frontend typecheck/build နှင့် GitHub CI အောင်မြင်ခဲ့သည်။ ဤ docs PR ၏ CI result ကို သီးခြားကြည့်ရန်။
- Physical iPhone/Safari၊ SMTP delivery နှင့် custom domain cutover ကို ပြီးစီးသည်ဟု မယူဆပါ။ ကျန်သည့်အလုပ်များကို checklist တွင် မှတ်တမ်းတင်ထားသည်။

## ပိုင်ရှင် မှတ်ချက်

ဒီနေရာတွင် မိမိရေးချင်သော စာ၊ review မှတ်ချက်နှင့် နောက်ဆက်လုပ်လိုသောအလုပ်များကို ဖြည့်ပါ။

## Merge မလုပ်မီ

- [ ] Files changed နှင့် documentation ကို ဖတ်ပြီးပြီ။
- [ ] ဤ PR ၏ GitHub CI အောင်မြင်ပြီးပြီ။
- [ ] ကျန်အလုပ်စာရင်းနှင့် domain မပြောင်းရသေးသည့်အခြေအနေကို သိရှိလက်ခံပြီးပြီ။
- [ ] `main` merge က auto-deploy စတင်နိုင်ကြောင်း သိရှိပြီး release လုပ်ရန် အသင့်ဖြစ်ပြီ။
```

ဤ PR merge ပြီးမှ `.github/pull_request_template.md` သည် default branch တွင် ရောက်မည်ဖြစ်သဖြင့် နောက် PR များတွင် အလိုအလျောက် အသုံးပြုနိုင်ပါမည်။ ပထမ handoff PR အတွက် အထက်ပါ description ကို ကိုယ်တိုင်ကူးထည့်ပါ။
