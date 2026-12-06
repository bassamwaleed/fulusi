# فلوسي

تطبيق ويب عربي (مصري) لتنظيم المصاريف اليومية: تسجيل الدخل والمصروفات، الديون والأقساط، الجمعيات، المشتريات المؤجلة، حدود شهرية لكل نوع مصروف، تقارير، وتنبيهات مواعيد الدفع. بيشتغل كموقع وكـPWA على الموبايل، وفيه نسخة APK للأندرويد.

بيانات كل مستخدم في حسابه على Firebase (Auth + Firestore)، ومفيش أي حساب بنكي أو بطاقة داخل التطبيق.

## الستاك

- **الواجهة:** JavaScript خام مقسّم على modules، من غير framework. `index.html` هو نقطة الدخول.
- **البناء:** Vite 5 (`npm run build` → `dist/`، مع hash للملفات).
- **الاستضافة:** Vercel، و`vercel.json` فيه الـrewrites وترويسات الأمان (منها CSP).
- **البيانات:** Firebase Auth + Firestore، والقواعد في `firestore.rules`.
- **التنبيهات:** Cloudflare Worker (`fulusi-push`) بيشتغل كل 15 دقيقة، وكود النسخة الشغالة محفوظ في `worker/fulusi-push-live.js`.
- **الاختبارات:** Vitest للوحدات، وFirebase Emulator لقواعد Firestore.

## تشغيل محلي

```bash
npm install
npm run dev        # vite على بورت 5173
npm run build      # يبني dist/
npm run preview    # يعرض dist/ على 4173
```

إعدادات Firebase (المشروع `fulusi-bassam`) في `firebaseConfig` أول `src/core01.js`. لو هتشتغل على مشروع تاني، غيّرها هناك وكمان rewrites الـ`__/auth` و`__/firebase` في `vercel.json`.

## الاختبارات

```bash
npm test                 # 41 اختبار vitest: parseBankSms، parseAll، parseQuick، zakatCalc + حارس التقسيم
npm run check:freevars   # يتأكد إن مفيش اسم مستخدم في src/ من غير تعريف أو استيراد
npm run test:rules       # قواعد Firestore على الإيموليتر (22 حالة)
```

`test:rules` بيشتغل من `tests/rules` بـ`package.json` لوحده عشان ما يحمّلش firebase-tools على بناء Vercel. محتاج Java + أول مرة:

```bash
cd tests/rules && npm install && npm test
```

الاختبارات دي هي اللي بتمسك الأخطاء اللي بتعدي بصمت: تقسيم ملف لموديولات جديدة ونسيان استيراد دالة، أو تغيير في نص رسالة بنك بيكسر قراءة المبلغ.

## النشر على Vercel

1. اربط الريبو بمشروع Vercel.
2. Build Command: `npm run build` — Output Directory: `dist`.
3. `vercel.json` بيتكفّل بالباقي: rewrites لـ`/go/:name` وFirebase Auth، وترويسات الأمان (CSP بدون `unsafe-inline` للسكريبتات).

نسخة الـbuild بتتسجّل في `__APPVER__` (نسخة `package.json` + أول 7 حروف من `VERCEL_GIT_COMMIT_SHA`)، وبتظهر في سجل الأخطاء عشان تعرف الخطأ جه من أنهي نشر.

## قواعد Firebase

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

القواعد بتغطي: `/stats` (عدّاد الإحالات، بيمنع القفز), `/entries` (حد النسخة المجانية), `/refclm` (شروط استحقاق الإحالة), `/errlog` (سجل الأخطاء: أقصى 200 حرف + اسم الملف والسطر والنسخة), والإدارة.

### ترتيب النشر (مهم)

القواعد الجديدة أشد من القديمة، فلو نزلت قبل العميل الجديد هتوقف كتابة المستخدمين القدام:

1. انشر نسخة العميل الجديدة على Vercel (متوافقة مع القواعد القديمة والجديدة).
2. استنى لحد ما الـservice worker يتحدّث عند المستخدمين (كام يوم).
3. شغّل `FIREBASE_SA=... node scripts/reconcile-stats.mjs --dry-run`، راجع الناتج، وبعدها شغّله من غير `--dry-run`.
4. انشر القواعد: `firebase deploy --only firestore:rules`.

العملاء القدام (PWA مفتوحة من زمان أو WebView جوه الـAPK) ممكن تفشل كتابتهم بعد الخطوة 4 لحد ما يتحدّثوا، لأنهم لسه بيحاولوا يرفعوا `stats.e` والعميل الجديد بس هو اللي بطل يكتبه.

**أي تغيير في حقول `errlog` لازم يتنشر مع القواعد في نفس الوقت** — لو التطبيق بعت حقول جديدة والقواعد لسه قديمة، الكتابة هتترفض بصمت.

## بناء الـAPK

`Fulusi.apk` في جذر الريبو هو غلاف حوالين نفس الموقع (WebView)، وبيتحدّث لوحده لأن المحتوى بييجي من الموقع. إعادة بناء الـAPK مش موثّقة في الريبو؛ لو محتاج نسخة جديدة استخدم نفس الأداة اللي بنيت بيها النسخة الحالية، وبعدها ارفعها على GitHub Releases بدل ما تتخزن في الريبو.

## الأسرار والمتغيرات

| الاسم | فين | الاستخدام |
| --- | --- | --- |
| `FIREBASE_SA` | Cloudflare Worker + GitHub Actions | Service account JSON لـfirebase-admin (إرسال التنبيهات وقراءة البيانات) |
| `TESTKEY` | Cloudflare Worker | مفتاح لتشغيل إشعار تجريبي يدوي |
| `DRYRUN` | Cloudflare Worker (اختياري) | تشغيل بدون إرسال فعلي |
| `OAUTH_TOKEN` | Cloudflare Worker (اختياري) | توكن إضافي للـworker |
| `VERCEL_GIT_COMMIT_SHA` | Vercel | بيتقرأ وقت البناء لتسجيل نسخة التطبيق |

مفيش أي سر في الريبو. مفاتيح Firebase اللي في الواجهة (`apiKey` وغيره) مفاتيح عمومية بطبيعتها، والحماية الحقيقية في `firestore.rules`.

## هيكل الملفات

```
index.html            نقطة دخول التطبيق
src/main.js           تحميل التطبيق + شاشة الانتظار + شاشة إعادة المحاولة
src/app.js            الربط: المستمعين، التوجيه، بدء المزامنة
src/state.js          الحالة المشتركة (S) والهيكل الفاضي (EMPTY)
src/firebase.js       إعادة تصدير Firebase SDK
src/core01.js         الحساب والاشتراك والميزات المدفوعة والإحالات
src/core02.js         الحفظ والمزامنة، القفل (PIN)، المايك، الإشعارات، سجل الأخطاء
src/core03.js         الشيتات والإدخال السريع (parseAll / parseQuick) وشاشات الدخول
src/core04.js         الرئيسية، الديون، الجمعيات، المرتب، الميزانيات
src/core05.js         المحافظ والمصادر، التقارير، تصدير CSV، حذف الحساب
src/core06.js         أدوات مساعدة (تواريخ وأرقام)
src/core07.js         الرسم والتوجيه والطبقات (render) وشاشة إعادة المحاولة
src/views/            شاشات ثانوية بتتحمّل عند الطلب (lists, panels)
src/lib/              أدوات مستقلة: format, icons, sms, gold, sheet-css
tests/unit/           اختبارات vitest
tests/rules/          اختبارات قواعد Firestore على الإيموليتر
scripts/              أدوات مساعدة (فحص الأسماء، سكربتات التنبيهات)
static/               manifest، service worker، الأيقونات
worker/               كود Cloudflare Worker للتنبيهات
```

ملفات `app.v110.js` … `app.v143.js` في الجذر دي بقايا الإصدارات القديمة قبل ما البناء يتولّى الـhashing؛ `index.html` هو اللي بيحدد النسخة الشغالة، والملفات دي مرشحة للحذف في تاسك التنضيف.

## ترخيص

مشروع شخصي، كل الحقوق محفوظة لصاحبه.
