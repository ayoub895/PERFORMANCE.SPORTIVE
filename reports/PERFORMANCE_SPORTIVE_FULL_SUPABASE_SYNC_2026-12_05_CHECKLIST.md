# قائمة التحقق — PERFORMANCE SPORTIVE (التسليم الكامل 2026-12-05)

**التاريخ:** 5 ديسمبر 2026  
**النسخة:** PERFORMANCE-SPORTIVE-FULL-SUPABASE-SYNC-2026-12-05

> هذا الملف تقرير مختصر وقائمة تحقق. التفاصيل الكاملة في `reports/PERFORMANCE_SPORTIVE_FULL_SUPABASE_SYNC_2026-12_05.md`.

## النتيجة العامة

| البند | النتيجة |
|---|---|
| اختبارات الوحدة `npm test` | **PASS — 226/226** |
| الفحص الثابت `npm run verify:static` | **PASS — 49/49** |
| فحوصات Supabase الثابتة `npm run test:supabase` | **PASS — 321/321** |
| البناء الإنتاجي `npm run build` | **PASS** |
| `npm run verify:release` | **PASS — 9/9** |
| أرشفة/حذف/عزل/صلاحيات السنة (وضع محلي) | **PASS (unit)** |
| التسليم النهائي (ZIP + SHA-256) | **PASS (build/verify)** |

**الحالة:** `LOCAL READY WITH DOCUMENTED LIMITATIONS`

## قائمة التحقق — ما تم تنفيذه واختباره

- [x] مسار العمل الرسمي فقط: `P.S.F\P.S.F 00`.
- [x] Supabase المستهدف: `sfgoqejvbyrbboxluult` — بدون أي مشروع آخر.
- [x] هوية صاحب المنصة: `ayoubmalleh772@gmail.com` / `daf76198-448d-43c9-924a-6445178d429a`.
- [x] الأدوار المعتمدة: `platform_owner` / `director` / `admin` / `coach`.
- [x] migration 0037 (التنظيف الشامل للسنة) محلية وإضافية/آمنة.
- [x] مسار الأرشفة والحذف عبر RPC صريح + GUC `app.retention_cleanup`.
- [x] صلاحية الأرشفة/الحذف: Platform Owner + Director فقط.
- [x] عزل المؤسسة والسنة المستهدفة.
- [x] إزالة كل بيانات التلاميذ عند الأرشفة (نتائج، حضور، قياسات، Hooper، جلسات، ملاحظات، rehab، إلغاءات، كراس المدرب، تدقيق).
- [x] الحذف النهائي يزيل سجل السنة دون نسخة أرشيفية ولا بيانات شخصية/رياضية.
- [x] لا حذف لمستخدمي Auth أو المؤسسة أو البيانات الخارج نطاق السنة.
- [x] لا Reset/Truncate/Drop، لا تعطيل RLS، لا تغيير كلمات المرور.
- [x] الدعوات: token hash فقط، single-use، expiry، cancel، accept — الاختبارات محدثة.
- [x] الأسباب الأربعة للغياب، ربع العلامات SUR20، BMI للبالغين 18+، Hooper (4–28)، بيانات الإنتاج، السجلات التاريخية.

## قائمة التحقق — ما لم يُنفَّذ (BLOCKED / NOT TESTED)

- [ ] دخول المالك الحقيقي عبر Supabase Dashboard (كلمة المرور المقدمة رُفضت سابقاً).
- [ ] تطبيق migration 0035 و0037 على المشروع الحي.
- [ ] اختبار RLS/RPC/Storage/Edge Functions تحت جلسة مالك حقيقية.
- [ ] بريد حقيقي / PDF بصري / GitHub / Cloudflare.
- [ ] اختبار يدوي في المتصفح.

## المخرجات

- الأرشيف النهائي: `PERFORMANCE-SPORTIVE-FULL-SUPABASE-SYNC-2026-12-05.zip`
- SHA-256: يُسجَّل في `PERFORMANCE-SPORTIVE-FULL-SUPABASE-SYNC-2026-12_05.zip.sha256` — لا يُضمَّن داخل الأرشيف.
- قائمة التحقق الكاملة: `reports/PERFORMANCE_SPORTIVE_FULL_SUPABASE_SYNC_2026-12_05.md`
