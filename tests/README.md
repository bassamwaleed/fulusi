# اختبار قواعد Firestore محليًا (بدون لمس الإنتاج)

بيشغّل محاكي Firestore على القواعد الجديدة وبيتحقق من كل حالة "تم لما".

    cd tests
    npm i --no-audit --no-fund firebase @firebase/rules-unit-testing
    npx firebase emulators:exec --only firestore --project demo-fulusi "node rules.test.mjs"

محتاج Java 21 لو firebase-tools حديث؛ مع Java 11 استخدم firebase-tools@13.

## اللي بيتأكد منه
- حساب جديد يحاول يكتب stats e=3 → مرفوض (ثغرة الإحالات).
- كتابة e=1 أول مرة → مسموحة، و+1 بعدها → مسموحة.
- القفز من 2 لـ5000، أو e سالب أو نص، أو m أكبر من e، أو حقل زيادة، أو مستخدم تاني يكتب stats غيرك → كلها مرفوضة.
- مستخدم مجاني وصل حد الحركات (freeMaxTx) → إضافة حركة جديدة مرفوضة، وتحت الحد مسموحة، ولما الاشتراكات تتقفل الحركات مسموحة دايماً.
