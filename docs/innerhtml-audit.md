# مراجعة `innerHTML` في فلوسي

> **الأرقام هنا على commit `4d0d2a7`** (فرع `task4-innerhtml` بعد rebase على `task3-split`، يعني بعد إعادة تسمية `core01–07` لـ`src/core/`). أي commit بعد كده الأرقام بتتحرك، فالمرجع هو الـcommit مش الملف.

## الخلاصة

- **36** استخدام لكلمة `innerHTML` في 8 ملفات، منهم **35 إسناد فعلي** (`=` أو `+=`) وواحد قراءة (`entries.js:379`). التوزيع: `ui-shell` 18، `render` 5، `config` 4، `entries` 3، `actions` 2، `main` 2، `lists` 1، `panels` 1.
- مفيش `insertAdjacentHTML`، ولا `outerHTML`، ولا `document.write` في `src/` خالص (الاختبار بيفشل لو ظهروا).
- مفيش `onclick="..."` أو أي event handler مكتوب جوه template بـ`${}`، ومفيش `href`/`src` بيتحط فيه قيمة من غير `esc()` — سواء باقتباس مزدوج أو مفرد.
- **مفيش ثغرة XSS قابلة للتنفيذ** لقيتها في الـ36 موضع. الحكم ده مبني على جدول الدوال تحت + اختبار `tests/unit/xss-render.test.js` اللي بيرمي payloads في الحقول ويشوف الـDOM.

## القاعدة اللي الكود ماشي عليها

1. أي قيمة جاية من `S.store` أو `S.sh` أو من input المستخدم بتتحط في HTML عن طريق `esc(...)`.
2. أي HTML بيتكوّن من أكتر من جزء بيتعمل في دالة بترجّع سترينج (`srcPick`, `srcWarn`, `chipsHtml`, `mdHtml`, `incHtml`, `smsHtml`, `goalNote`, `XH`, `FXH`)، والدوال دي هي المسؤولة عن الـescaping جواها.
3. الأرقام بتتحط عن طريق `fmt` / `num` / `digits` / `mkey` — كلها بترجّع نص رقمي مش HTML.
4. مفيش event handler inline؛ كل الأحداث بتتربط بعد الرسم.
5. البيانات اللي جاية من مستخدم تاني (الجمعيات المشتركة، أكواد المشاركة، أعضاء الجمعية) بتتعامل زي أي بيانات مستخدم: `esc()` على كل نص و`fmt()` على كل رقم.

## الجرد (كل مواضع `innerHTML`)

| المكان | الدالة | نوع الاستخدام |
|---|---|---|
| `src/main.js:11` | `showRetry` | إسناد |
| `src/main.js:25` | `reload` | إسناد |
| `src/core/actions.js:16` | `lkPad` | إسناد |
| `src/core/actions.js:42` | `errTxt` | إسناد |
| `src/core/config.js:293` | `watchAd` | إسناد |
| `src/core/config.js:329` | `proView` | إسناد |
| `src/core/config.js:508` | `paintGold` | إسناد (×2: أسعار الدهب + الزكاة) |
| `src/core/entries.js:379` | `gretro` | قراءة/تصفير |
| `src/core/entries.js:383` | `gretro` | إسناد |
| `src/core/render.js:125` | `gateView` | إسناد |
| `src/core/render.js:150` | `renderBase` | إسناد |
| `src/core/render.js:152` | `renderBase` | إسناد |
| `src/core/render.js:174` | `bootRetry` | إسناد |
| `src/core/render.js:184` | `armBoot` | إسناد |
| `src/core/ui-shell.js:12` | `drawSheet0` | إسناد (تصفير) |
| `src/core/ui-shell.js:17` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js:23` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js:42` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js:82` | `authView` | إسناد |
| `src/core/ui-shell.js:143` | `draw` (التور) | إسناد |
| `src/core/ui-shell.js:154` | `guestView` | إسناد |
| `src/core/ui-shell.js:231` | `shell` (الصيانة) | إسناد |
| `src/core/ui-shell.js:241` | `shell` | إسناد |
| `src/core/ui-shell.js:462` | `qPrev` | إسناد (تصفير) |
| `src/core/ui-shell.js:464` | `qPrev` | إسناد (تصفير) |
| `src/core/ui-shell.js:469` | `qPrev` | إسناد |
| `src/core/ui-shell.js:475` | `qPrev` | إسناد (تصفير) |
| `src/core/ui-shell.js:485` | `qAsk` | إسناد |
| `src/core/ui-shell.js:486` | `done` | إسناد (تصفير) |
| `src/core/ui-shell.js:491` | `done` | إسناد |
| `src/core/ui-shell.js:492` | `done` | إسناد (تصفير) |
| `src/core/ui-shell.js:498` | `quickAdd` | إسناد |
| `src/views/lists.js:98` | `pwarn` | إسناد |
| `src/views/panels.js:111` | `upd` | إسناد |

## دوال بناء HTML (المراجعة الحقيقية)

الجدول ده لكل دالة بتبني HTML بترجّع سترينج. «القيم المتداخلة» هي كل `${...}` جوه الدالة، والحكم على أساسها. الأرقام على نفس الـcommit فوق.

| الدالة | الملف:السطر | القيم المتداخلة | الحكم |
|---|---|---|---|
| `gmCards` | `entries.js:346` | `gmTurn(g,f)` (HTML مبني جوه، نصوصه `esc`)، `fmt`/`Math.max` أرقام، `g.i` id رقمي، `esc(d.n)` | آمن |
| `gmTurn` / `gmLog` / `gmFormHtml` | `entries.js` | أسماء الأعضاء `esc(m.e)` / `esc(m.n)`، مبالغ `fmt`، ids رقمية | آمن |
| `inSharesHtml` | `entries.js:507` | `inCard(s)` (HTML)، `esc(S.shCodeMsg)`، ثوابت | آمن |
| `inCard` | `entries.js:500` | `esc(d.n)`، `esc(d.p)`، `esc(s.oe)`، `fmt(rem)`، `d.w` مقارنة | آمن |
| `shBox` | `entries.js:512` | `esc(S.shMsg)`، `esc(m.e)`، `esc(m.n\|\|m.e)`، `fmtCode(c)` (حروف من كود مُولَّد)، `key`/`m.id` ids، نصوص ثابتة | آمن |
| `shItem` | `entries.js:524` | مفاتيح رقمية + ثوابت | آمن |
| `gmAddForm` | `entries.js:329` | `i+1` رقم، `FXH(...)`، `shChips()` | آمن |
| `dformFields` | `entries.js:312` | `S.dform.w` مقارنة على قيم ثابتة، أرقام `fmt`، `esc(...)` على أي نص من المستخدم | آمن |
| `histHtml` | `entries.js:303` | `payLink(x,p)`، `ds` من أرقام تاريخ، `fmt(p.a)`، `esc(...)` على الملاحظة | آمن |
| `nextLine` | `entries.js:270` | `fmt` + ثوابت | آمن |
| `roHtml` | `entries.js:51` | `fmt(...)`، `mname(...)`، `p.net<0` مقارنة، `sg(...)` | آمن |
| `emptyCard` | `entries.js:192` | `esc(t)` | آمن |
| `payLink` | `entries.js:294` | `fmt` + ثوابت | آمن |
| `offerHtml` | `config.js:269` | `a.left` رقم، `esc(pm)`، `esc(po)` | آمن |
| `adBannerHtml` | `config.js:277` | ثوابت | آمن |
| `teaserHtml` | `config.js:283` | ثوابت | آمن |
| `rowT` | `config.js:61` | `esc()` على كل جزء نصي (`incSrc().l`, `x.n`, `x.nt`, `catLabel`, `subOf().l`) | آمن |
| `rowIc` | `config.js:51` | مفاتيح تصنيفات ثابتة | آمن |
| `hlQ` | `config.js:63` | `esc(q)` قبل التقسيم | آمن |
| `lockCard` | `config.js:261` | `FN[k]\|\|k` (ثوابت)، `esc(k)` | آمن |
| `smsHtml` | `actions.js:452` | `esc(w)` لكل سطر، `esc(S.sh.smst)` | آمن |
| `mdHtml` | `actions.js:509` | `esc(S.sh.note)`، مفاتيح تصنيفات، `b.i`/`c.v` ids | آمن |
| `incHtml` | `actions.js:487` | `esc(S.sh.inn)`، `esc(i.l)`، `i.v` id | آمن |
| `srcPick` | `actions.js:336` | `esc(f.n)`، `f.i` رقم، `attr` اسم أتريبيوت ثابت | آمن |
| `srcWarn` | `actions.js:338` | `esc(f.n)`، `fmt`/`fmtS` أرقام | آمن |
| `chipsHtml` | `ui-shell.js:262` | `name` اسم أتريبيوت ثابت، `l` نص ثابت من الكود | آمن |
| `goalBox` | `actions.js:346` | `esc(g.n)`، `g.t` رقم، `p` رقم | آمن |
| `goalNote` | `actions.js:342` | `fmt` + ثوابت | آمن |
| `XH` / `FXH` | `render.js:197` / `199` | `esc(t)` | آمن |
| `shell` | `ui-shell.js:229` | `esc(...)` على الإيميل/أسماء المحافظ/التصنيفات، `fmt` أرقام، `ini` من أول حرف مرفوع بـ`esc` | آمن |
| `budgetView` | `entries.js:117` | `esc(x.l)`، `fmt`، `Math.round` | آمن |
| `salaryView` | `entries.js:166` | `esc(f.n)`، `fmt`، ids | آمن |
| `homeView` | `entries.js:194` | `emptyCard(...)`، `fmt`، `esc(...)` على الملاحظات والأسماء | آمن |
| `monthReport` | `reports.js:123` | `mname`، `fmt`، `roHtml(s)`، `monthPicker()` | آمن |
| `logView` | `reports.js:48` | `hlQ(rowT(x), q)` (الاتنين بيعملوا `esc`)، `fmt` | آمن |

**اللي اتأكدت منه بالأولوية** (بيانات مستخدم تاني): `gmCards`، `inCard`، `inSharesHtml`، `shBox`، `shItem`، `gmTurn`، وأكواد المشاركة (`fmtCode` بياخد كود متولّد من النظام مش من المستخدم). كلها بتعدي على `esc()`.

## الاختبار بدل الادعاء

بدل جملة «جربته في المتصفح»، فيه اختبار حقيقي: `tests/unit/xss-render.test.js`.

- بيرمي payloads: `<img src=x onerror=alert(1)>`، `</script><svg onload=1>`، `' onfocus='x`، و`"><b>x</b>`.
- في الحقول دي: ملاحظة حركة، اسم هدف، تصنيف مخصص، مصدر دخل، محفظة، اسم شخص وملاحظة في جمعية/مشاركة، وكود مشاركة.
- بيركّب HTML من الدوال دي بـstate تجريبي، بيحطه في jsdom، وبيتأكد إن:
  - مفيش عنصر `img`/`svg`/`b` اتولّد من الـpayload،
  - مفيش أي attribute بيبدأ بـ`on`،
  - النص ظاهر زي ما هو في `textContent`.
- الحارس `tests/unit/innerhtml-guard.test.js` بقى بميزانية **لكل ملف** (مش رقم إجمالي)، وبيفشل لو ملف جديد ظهر فيه `innerHTML` أو لو ملف زاد عن ميزانيته أو اتشال من الجدول، وبيغطي الاقتباس المفرد في `href`/`src` كمان.
