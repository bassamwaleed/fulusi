# src/core — إيه اللي في كل ملف

ده تقسيم أولي لملف واحد كبير (app.js) على 7 ملفات. التقسيم **بأسماء** بس: كل ملف لسه بيستورد كل الملفات التانية، فمفيش حدود حقيقية بينهم لسه. ده دين تقني معروف، مش الهدف النهائي.

| الملف | السطور | فيه إيه فعلاً |
|---|---|---|
| `config.js` | 547 | تهيئة Firebase والـhandles، قايمة التصنيفات وأدواتها، ساعة التطبيق ومفاتيح التخزين، ومنطق الاشتراك والميزات (access, subOn, featOk, offer, ads, teaser, subBar). |
| `actions.js` | 523 | كل اللي المستخدم بيدوس عليه: قفل التطبيق والـPIN، المايك، إشعارات الويب، فحص الأدمن، سجل الأخطاء، ومسار الحفظ (`save`/`commit`) اللي بيكتب الحركة. |
| `entries.js` | 568 | موديل الحركة: قراءة التاريخ والمبلغ، إضافة حركة، اللودر، أدوات الديون والأقساط، وشاشة الميزانية. |
| `notify.js` | 23 | حسابات التنبيهات المحلية: مين اتشاف، مين اتأجل، ومين اتبعت. |
| `render.js` | 226 | مسار الرسم: `renderBase` و`render`، بوابة التثبيت، ستاك زرار الرجوع، وأدوات قفل الشيت. |
| `reports.js` | 186 | شاشات التقارير وتصدير CSV/PDF، تبديل المحفظة، شاشة السجل، وتقرير الشهر. |
| `ui-shell.js` | 511 | هيكل التطبيق: شيت الحركة، شاشة الدخول، التور، شاشة الضيف ونقل بياناته، الشل بالهيرو والتاب بار، وجداول parser الكتابة السريعة. |

مفيش ملف فوق 800 سطر دلوقتي (أكبرهم `entries.js` بـ568). لو أي ملف كبر عن كده، ده مش مبرر لتقسيم تاني في نفس الـPR — التقسيم الجاي لازم يبقى بالمجال (domain) مش بالسطور.

## الاستيراد الدائري (دين تقني معروف)

السبعة كلهم بيستوردوا بعض. الشكل الحالي:

```
actions   → config entries render ui-shell
config    → actions entries notify render ui-shell
entries   → actions config render reports ui-shell
notify    → actions config entries render reports ui-shell
render    → actions config entries notify reports ui-shell
reports   → actions config entries render ui-shell
ui-shell  → actions config entries render reports
```

يعني أي ملف بيوصل لأي ملف. عمليًا ده شغال لأن كل الاستخدام جوه الدوال (مفيش استخدام على مستوى الموديول)، لكنه بيمنع أي اختبار أو إعادة استخدام مستقلة، وأي نقل دالة من ملف لملف بيكسر حاجة من غير ما تبان.

## أسماء مجالات مقترحة بعد كده (اقتراح، مش منفّذ)

`config.js` الاسم مش دقيق: هو فيه حاجات مختلفة الطبيعة. لو دخلنا تقسيم بالمجال، الشكل المقترح:

- `firebase.js` — التهيئة والـhandles بس.
- `billing.js` — الاشتراك والميزات: `access`, `subOn`, `featOk`, `offerHtml`, `adBannerHtml`, `teaserHtml`, `watchAd`, `subBar`.
- `catalog.js` — التصنيفات والتصنيفات الفرعية وأدواتها (`CATS`, `syncCats`, `subList`, `subOf`, `catLabel`, `rowT`).
- `clock.js` — `refreshClock`, `TODAY`, مفاتيح التخزين.

مش هنعملهم في الـPR ده.
