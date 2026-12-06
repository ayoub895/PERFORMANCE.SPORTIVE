# حزمة مصدر PERFORMANCE SPORTIVE — 6 ديسمبر 2026

هذه الحزمة تحتوي على المصدر، ملفات Supabase، الاختبارات، ملفات النشر ونسخة `dist` المعاد بناؤها من هذا المصدر.

- المشروع المقصود: PERFORMANCE SPORTIVE فقط.
- Supabase المستهدف: `sfgoqejvbyrbboxluult`.
- الأدوار النشطة: Platform Owner وDirector وAdmin وCoach.
- قبول الدعوة يفعّل العضوية مباشرة بعد جلسة Auth ومطابقة البريد، دون موافقة Platform Owner ودون شرط تأكيد البريد في RPC.
- رابط الدعوة من Supabase ضمني (implicit)؛ يستعيده التطبيق على صفحة الدعوة فقط، ويبقى PKCE افتراضياً لبقية التطبيق. migration `0040` تجعل إعادة المحاولة بعد انقطاع الشبكة آمنة دون تكرار العضوية.
- البرامج المرتبطة بسنة تحمل `training_year_id`؛ البرامج المؤسسية العامة تبقى منفصلة عن السنة.
- لا توجد بيانات BARÈME أصلية رقمية داخل ZIP المصدر؛ لا تختلق أو تستبدل القيم الفارغة.

## تحقق قبل النشر

شغّل `npm ci` ثم `npm test`, `npm run verify:static`, `npm run test:supabase`, `npm run build`, `npm run verify:release`.

**ملاحظة:** أُعيد بناء `dist/` من هذا المصدر بتاريخ 6 ديسمبر بعد نجاح `npm test` و`verify:static` و`test:supabase` و`npm run build` (65 ملفاً). يبقى اختبار دعوة حقيقي عبر البريد ومراجعة إعدادات Supabase مطلوبين قبل النشر. Migrations 0038 و0039 و0040 محلية ولم تُطبّق على Supabase الحي ضمن هذه العملية.
