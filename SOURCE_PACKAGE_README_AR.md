# حزمة مصدر PERFORMANCE SPORTIVE — 6 ديسمبر 2026

هذه الحزمة تحتوي على المصدر، ملفات Supabase، الاختبارات، ملفات النشر ونسخة `dist` المرفقة في ZIP الأصلي.

- المشروع المقصود: PERFORMANCE SPORTIVE فقط.
- Supabase المستهدف: `sfgoqejvbyrbboxluult`.
- الأدوار النشطة: Platform Owner وDirector وAdmin وCoach.
- قبول الدعوة يفعّل العضوية مباشرة بعد جلسة Auth ومطابقة البريد، دون موافقة Platform Owner ودون شرط تأكيد البريد في RPC.
- البرامج المرتبطة بسنة تحمل `training_year_id`؛ البرامج المؤسسية العامة تبقى منفصلة عن السنة.
- لا توجد بيانات BARÈME أصلية رقمية داخل ZIP المصدر؛ لا تختلق أو تستبدل القيم الفارغة.

## تحقق قبل النشر

شغّل `npm ci` ثم `npm test`, `npm run verify:static`, `npm run test:supabase`, `npm run build`, `npm run verify:release`.

**ملاحظة:** `dist/` المرفق لم يُعد بناؤه بعد تعديلات 6 ديسمبر بسبب تعذر تثبيت الاعتماديات في بيئة إعداد الحزمة. أعد بناءه محلياً قبل النشر. Migrations 0038 و0039 محلية ولم تُطبّق على Supabase الحي ضمن هذه العملية.
