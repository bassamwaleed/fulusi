# مراجعة `innerHTML` في فلوسي

> الجرد تحت **بيتولّد بسكربت**، مش مكتوب بالإيد: `node scripts/list-innerhtml.mjs`. أي تعديل في `src/` بيتغيّر الجدول معاه، والاختبار `tests/unit/innerhtml-guard.test.js` بيفشل لو الجدول والدوك مش متطابقين. عشان كده مفيش أرقام سطور هنا: السطر بيتحرك مع أي تعديل، والمرجع هو الملف واسم الدالة.

## الخلاصة

- **36 موضع** لـ`innerHTML` في **9 ملفات**، على **35 سطر** (سطرين فيهم موضعين كل واحد: `paintGold` في `config.js`). منهم **35 إسناد** و**1 قراءة** (`gretro` في `entries.js`). التوزيع: `ui-shell` 17، `render` 5، `config` 4، `entries` 3، `actions` 2، `gm` 2، `main` 1، `lists` 1، `panels` 1.
- مفيش `insertAdjacentHTML`، ولا `outerHTML`، ولا `document.write` في `src/` خالص (الاختبار بيفشل لو ظهروا).
- صفحة الجمعية العامة (`src/gm.js`) عندها `esc()` خاص بيها، وكل حاجة جاية من مستند الجمعية (اسم الجمعية، نص التاريخ) بتعدّي عليه، والأرقام بتتطبع بـ`money()`؛ الصفحة بتقرا مستند واحد بالتوكن ومش بتكتب حاجة.
- مفيش `onclick="..."` أو أي event handler مكتوب جوه template بـ`${}`، ومفيش `href`/`src` بيتحط فيه قيمة من غير `esc()` — سواء باقتباس مزدوج أو مفرد.
- **مفيش مشكلة اتلقت في الدوال والمواضع اللي اتراجعت (القايمة تحت) والاختبارات اللي اتعملت (القايمة تحت).** ده مش حكم على حاجة برّه الجدول — شوف قسم «خارج المراجعة».

## القاعدة اللي الكود ماشي عليها

1. أي قيمة جاية من `S.store` أو `S.sh` أو من input المستخدم بتتحط في HTML عن طريق `esc(...)`.
2. أي HTML بيتكوّن من أكتر من جزء بيتعمل في دالة بترجّع سترينج (`srcPick`, `srcWarn`, `chipsHtml`, `mdHtml`, `incHtml`, `smsHtml`, `goalNote`, `XH`, `FXH`)، والدوال دي هي المسؤولة عن الـescaping جواها.
3. الأرقام بتتحط عن طريق `fmt` / `num` / `digits` / `mkey` — كلها بترجّع نص رقمي مش HTML.
4. مفيش event handler inline؛ كل الأحداث بتتربط بعد الرسم.
5. البيانات اللي جاية من مستخدم تاني (الجمعيات المشتركة، أكواد المشاركة، أعضاء الجمعية) بتتعامل زي أي بيانات مستخدم: `esc()` على كل نص و`fmt()` على كل رقم.

## الجرد (كل مواضع `innerHTML`)

| الملف | الدالة | نوع الاستخدام |
|---|---|---|
| `src/core/actions.js` | `lkPad` | إسناد |
| `src/core/actions.js` | `errTxt` | إسناد |
| `src/core/config.js` | `watchAd` | إسناد |
| `src/core/config.js` | `proView` | إسناد |
| `src/core/config.js` | `paintGold` | إسناد |
| `src/core/config.js` | `paintGold` | إسناد |
| `src/core/entries.js` | `gretro` | قراءة |
| `src/core/entries.js` | `gretro` | إسناد |
| `src/core/entries.js` | `gretro` | إسناد |
| `src/core/render.js` | `gateView` | إسناد |
| `src/core/render.js` | `renderBase` | إسناد |
| `src/core/render.js` | `renderBase` | إسناد |
| `src/core/render.js` | `bootRetry` | إسناد |
| `src/core/render.js` | `armBoot` | إسناد |
| `src/core/ui-shell.js` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js` | `drawSheet0` | إسناد |
| `src/core/ui-shell.js` | `authView` | إسناد |
| `src/core/ui-shell.js` | `draw` | إسناد |
| `src/core/ui-shell.js` | `shell` | إسناد |
| `src/core/ui-shell.js` | `shell` | إسناد |
| `src/core/ui-shell.js` | `qPrev` | إسناد |
| `src/core/ui-shell.js` | `qPrev` | إسناد |
| `src/core/ui-shell.js` | `qPrev` | إسناد |
| `src/core/ui-shell.js` | `qPrev` | إسناد |
| `src/core/ui-shell.js` | `qAsk` | إسناد |
| `src/core/ui-shell.js` | `done` | إسناد |
| `src/core/ui-shell.js` | `qAsk` | إسناد |
| `src/core/ui-shell.js` | `qAsk` | إسناد |
| `src/core/ui-shell.js` | `quickAdd` | إسناد |
| `src/gm.js` | `fail` | إسناد |
| `src/gm.js` | `paint` | إسناد |
| `src/main.js` | `showRetry` | إسناد |
| `src/views/lists.js` | `pwarn` | إسناد |
| `src/views/panels.js` | `settingsView` | إسناد |

الإجمالي: 36 موضع في 9 ملف
- `src/core/actions.js`: 2
- `src/core/config.js`: 4
- `src/core/entries.js`: 3
- `src/core/render.js`: 5
- `src/core/ui-shell.js`: 17
- `src/gm.js`: 2
- `src/main.js`: 1
- `src/views/lists.js`: 1
- `src/views/panels.js`: 1

الاسم في عمود «الدالة» هو أقرب دالة حاوية للموضع. الموضعين في `main.js` اللي مكتوب عليهم `showRetry` واحد منهم جوه `showRetry` والتاني في كود البوت اللي بيحوّل من `github.io` (مش جوه دالة) — الاتنين نصوص ثابتة مفيش فيها أي مدخل مستخدم. الموضع الجديد في `render.js` هو شاشة التحميل اللي بتتعرض بدل المحتوى لحد ما `config` والاشتراك يوصلوا (`renderBase`)، ونصها ثابت.

## دوال بناء HTML (المراجعة الحقيقية)

الجدول ده لكل دالة بتبني HTML بترجّع سترينج. «القيم المتداخلة» هي كل `${...}` جوه الدالة، والحكم على أساسها.

| الدالة | الملف | القيم المتداخلة | الحكم |
|---|---|---|---|
| `gmCards` | `entries.js` | `gmTurn(g,f)` (HTML مبني جوه)، `esc(g.n)`، `fmt` أرقام، `g.i` id رقمي | آمن |
| `gmTurn` | `entries.js` | `f.k` رقم، `gmPayD(g,f.k)` نص تاريخ | آمن |
| `gmLog` | `entries.js` | `esc(en.nt)` على ملاحظة الدفعة، و`fmt(en.a)` على المبلغ (رقم)، و`mname(k)` على اسم الشهر | آمن |
| `gmFormHtml` | `entries.js` | `esc(f.note)`، `esc(f.err)`، `esc(f.a)`، `esc(f.date)`، `esc(i.l)` مصدر الدخل، `FXH(...)` (بـ`esc`) | آمن |
| `inSharesHtml` | `entries.js` | `inCard(s)` (HTML)، `esc(S.shCodeMsg)`، ثوابت | آمن |
| `inCard` | `entries.js` | `esc(d.n)`، `esc(d.p)`، `esc(s.oe)`، `fmt(rem)`، `d.w` مقارنة | آمن |
| `shBox` | `entries.js` | `esc(S.shMsg)`، `esc(m.e)`، `esc(m.n\|\|m.e)`، `fmtCode(c)` (حروف من كود مُولَّد)، `key`/`m.id` ids | آمن |
| `shItem` | `entries.js` | مفاتيح رقمية + ثوابت (بترجّع بيانات مش HTML) | آمن |
| `gmAddForm` | `entries.js` | `i+1` رقم، `FXH(...)`، `shChips()` | آمن |
| `dformFields` | `entries.js` | `S.dform.w` مقارنة على قيم ثابتة، أرقام `fmt`، `esc(...)` على أي نص من المستخدم | آمن |
| `histHtml` | `entries.js` | `payLink(x,p)`، `ds` من أرقام تاريخ، `fmt(p.a)` | آمن |
| `nextLine` | `entries.js` | `fmt` + ثوابت | آمن |
| `roHtml` | `entries.js` | `fmt(...)`، `mname(...)`، `p.net<0` مقارنة، `sg(...)` | آمن |
| `emptyCard` | `entries.js` | `esc(t)` | آمن |
| `payLink` | `entries.js` | `fmt` + ثوابت | آمن |
| `offerHtml` | `config.js` | `a.left` رقم، `esc(pm)`، `esc(po)` | آمن |
| `adBannerHtml` | `config.js` | ثوابت | آمن |
| `teaserHtml` | `config.js` | ثوابت | آمن |
| `rowT` | `config.js` | `esc()` على كل جزء نصي (`incSrc().l`, `x.n`, `x.nt`, `catLabel`, `subOf().l`) | آمن |
| `rowIc` | `config.js` | مفاتيح تصنيفات ثابتة | آمن |
| `hlQ` | `config.js` | `esc(q)` قبل التقسيم | آمن |
| `lockCard` | `config.js` | `FN[k]\|\|k` (ثوابت)، `esc(k)` | آمن |
| `smsHtml` | `actions.js` | `esc(w)` لكل سطر، `esc(S.sh.smst)` | آمن |
| `mdHtml` | `actions.js` | `esc(S.sh.note)`، مفاتيح تصنيفات، `b.i`/`c.v` ids | آمن |
| `incHtml` | `actions.js` | `esc(S.sh.inn)`، `esc(i.l)`، `i.v` id | آمن |
| `srcPick` | `actions.js` | `esc(f.n)`، `f.i` رقم، `attr` اسم أتريبيوت ثابت | آمن |
| `srcWarn` | `actions.js` | `esc(f.n)`، `fmt`/`fmtS` أرقام | آمن |
| `goalBox` | `actions.js` | `esc(g.n)`، `g.t` رقم، `p` رقم | آمن |
| `goalNote` | `actions.js` | `fmt` + ثوابت | آمن |
| `chipsHtml` | `ui-shell.js` | `name` اسم أتريبيوت ثابت، `l` نص ثابت من الكود | آمن |
| `XH` / `FXH` | `render.js` | `esc(t)` | آمن |
| `shell` | `ui-shell.js` | `esc(...)` على الإيميل/أسماء المحافظ/التصنيفات، `fmt` أرقام | آمن |
| `budgetView` | `entries.js` | `esc(x.l)`، `fmt`، `Math.round` | آمن |
| `salaryView` | `entries.js` | `esc(f.n)`، `fmt`، ids | آمن |
| `homeView` | `entries.js` | `emptyCard(...)`، `fmt`، `esc(...)` على الملاحظات والأسماء | آمن |
| `monthReport` | `reports.js` | `mname`، `fmt`، `roHtml(s)`، `monthPicker()` | آمن |
| `logView` | `reports.js` | `hlQ(rowT(x), q)` (الاتنين بيعملوا `esc`)، `fmt` | آمن |

## خارج المراجعة

الحاجات دي **مش** متغطية بالجدول فوق، وبتتعامل على إنها مسؤولية تانية:

- **`index.html`** وأي HTML ثابت في الصفحة: مفيش فيه `innerHTML` من `src/`، بس فيه نصوص ثابتة — مراجعته مش جزء من الجرد ده.
- **دوال بتبني HTML ومش في الجدول فوق**: `renderBase`، `gateView`، `authView`، `guestView`، `quickAdd`، `qPrev`، `qAsk`، `done`، `draw`، `drawSheet0` — دي بتكتب في `innerHTML` مباشرة (مدرجة في جدول الجرد) ومش من عائلة «دالة ترجّع سترينج»، فحكمها من الجرد نفسه + الحارس، مش من الجدول التاني.
- **`fmtCode`**: بيرجّع كود مشاركة مُولَّد من النظام (حروف/أرقام)، مش نص مستخدم.
- **محتوى جاي من Firestore لسه مش متحقق منه على السيرفر** (مثلاً لو حد كتب في مستند بإيده من الكونسول): الـ`esc()` بيحمي العرض، بس التحقق من شكل البيانات نفسه مش موضوع المراجعة دي.

## الاختبار بدل الادعاء

`tests/unit/xss-render.test.js`:

- بيرمي payloads: `<img src=x onerror=alert(1)>`، `</script><svg onload=1>`، `' onfocus='x`، و`"><b>x</b>`.
- في الحقول دي: ملاحظة حركة، اسم هدف، تصنيف مخصص، مصدر دخل، محفظة، اسم شخص وملاحظة في جمعية/مشاركة، كود مشاركة، **اسم الجمعية**، **اسم وإيميل عضو في قايمة المشاركة**، **رسالة المشاركة `shMsg`**، **رسالة الكود `shCodeMsg`**، **ملاحظة الدفعة في سجل الجمعية**، **ملاحظة نموذج الجمعية**.
- الدوال المتغطية: `rowT`، `mdHtml`، `incHtml`، `srcPick`، `srcWarn`، `inCard`، `inSharesHtml`، `shBox`، `shItem`، `gmCards`، `gmTurn`، `gmLog`، `gmFormHtml`، `histHtml`، `chipsHtml`، `qChipHtml`، `XH`، `FXH`.
- بيركّب HTML من الدوال دي بـstate تجريبي، بيحطه في jsdom، وبيتأكد إن:
  - شكل الـDOM بنفس القيمة العادية وبنفس الـpayload متطابق،
  - مفيش أي attribute بيبدأ بـ`on`،
  - النص ظاهر زي ما هو في `textContent` للدوال اللي بتطبع القيمة.
- **إثبات إن الاختبار بيمسك غياب `esc()`**: شيلت `esc()` من `inCard` مؤقتًا (في نسخة محلية مش مدفوعة) وشغّلت الاختبار — **فشل 3 من 4 payloads** (`Tests 3 failed | 77 passed`)، ورجع يعدّي أول ما رجّعت `esc()`. التفاصيل في وصف الـPR.
- **الـpayload اللي عدّى (`' onfocus='x`)**: ده payload بيأثر في سياق **الأتريبيوت** بس، والدوال دي بتحط نص المستخدم في **نص العنصر** مش في أتريبيوت، فمفيش سياق يتأثر. اللي بيغطي الأتريبيوت فعلًا هو الحارس (`href`/`src` ممنوع فيهم `${}` من غير `esc`، باقتباس مزدوج أو مفرد) مش اختبار الـpayload.
- الحارس `tests/unit/innerhtml-guard.test.js` بقى بميزانية **لكل ملف**، وبيفشل لو ملف جديد ظهر فيه `innerHTML` أو لو ملف زاد عن ميزانيته أو اتشال من الجدول، وبيغطي الاقتباس المفرد في `href`/`src` كمان، **وبيقارن جدول الجرد في الدوك بمخرَج `scripts/list-innerhtml.mjs`**.

## تغطية صفحات كاملة بعد المراجعة

اتضاف `shell` و`logView` لاختبار XSS بنفس مقارنة شكل DOM بالقيمة العادية والـpayload. التغطية تشمل اسم المحفظة والإيميل، والبحث `q` وملاحظة الحركة. بيتأكد كمان إن البحث بيظهر في قيمة input زي ما اتكتب، ومن غير event attributes. `homeView` لسه متراجع بالكود بس ومش متغطّي باختبار payload منفصل.
