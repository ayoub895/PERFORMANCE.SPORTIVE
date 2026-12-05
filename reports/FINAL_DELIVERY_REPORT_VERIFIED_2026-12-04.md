# التقرير النهائي للتسليم — PERFORMANCE SPORTIVE

**التاريخ:** 4 ديسمبر 2026  
**مسار العمل المعتمد:** `C:\Users\Admin\Documents\Default Project\tadrib-appjet-source\P.S.F\P.S.F 00`  
**نوع التقرير:** تسليم محلي نهائي — لا نشر، لا migration على قاعدة حية، ولا تعديل إنتاج  
**البيئة:** Windows، Node.js `v26.13.0`، npm `11.20.0`، Vite `8.3.8`

> كل نتيجة أدناه مصنفة PASS / FAIL / BLOCKED / NOT TESTED. لا يوجد ادعاء نجاح بالاستنتاج. لا يحتوي هذا الملف على كلمة مرور، ولا على `service_role`، ولا على مفتاح سري. المفتاح العام (publishable) مستخدم محلياً في بناء `dist` فقط، وهو مستبعد من الأرشيف.

---

## A. الملخص التنفيذي

تم توحيد هوية صاحب المنصة والمشروع الجديد في المصدر والاختبارات وSQL والإعدادات والسكربتات و`dist`، وإضافة حقل `scale` المفقود إلى BARÈME SUR20 عبر migration جديدة additive/idempotent. ثم أُعيد توليد `MASTER_SETUP.sql`، وأُعيد تشغيل الاختبارات والبناء والتحقق.

| البند | النتيجة | التصنيف |
|---|---|---|
| اختبارات الوحدة `npm test` | **225/225 ناجح**، 0 فشل، 0 تخطٍّ | PASS |
| الفحص الثابت `npm run verify:static` | **49/49 ناجح** | PASS |
| فحوصات Supabase الثابتة `npm run test:supabase` | **314/314 ناجح** | PASS (STATIC ONLY) |
| البناء الإنتاجي `npm run build` | ناجح — 2405 وحدة، `dist/` 65 ملفاً، 7,085,895 بايت | PASS |
| `npm run verify:release` | **9/9 ناجح** | PASS |
| فحص `dist` للهوية والمشروع | لا UUID قديم، لا ref قديم؛ UUID جديد 3 مرات، URL جديد مرة، مفتاح publishable مرتان | PASS |
| Supabase Auth health للمشروع الجديد | HTTP 200، `sb-project-ref: sfgoqejvbyrbboxluult` | PASS |
| دخول صاحب المنصة | `invalid_credentials` بكلمة المرور المقدمة | BLOCKED |
| قراءة الجداول بمفتاح publishable دون جلسة | HTTP 401 `permission denied` (متوقع لغياب JWT) | EXPECTED / BLOCKED |
| تطبيق migration 0035 على المشروع الحي | لم يُنفّذ (لا صلاحية قاعدة بيانات، ولا موافقة على تنفيذ SQL) | BLOCKED |
| بريد حقيقي / PDF بصري / GitHub / Cloudflare | لم تُختبر أو لم تُنفّذ | NOT TESTED / BLOCKED |

**الخلاصة:** النسخة **جاهزة محلياً مع قيود موثقة**. ليست Production Ready، لأن التحقق الحي من جلسة المالك وRLS/RPC والمخطط الفعلي، وتطبيق migration 0035، والبريد، وPDF العربي، والنشر ما زالت غير منفذة أو محجوبة.

---

## B. الهوية والمشروع المعتمدان

| العنصر | القيمة المعتمدة |
|---|---|
| بريد صاحب المنصة | `ayoubmalleh772@gmail.com` |
| UUID صاحب المنصة | `daf76198-448d-43c9-924a-6445178d429a` |
| Supabase URL | `https://sfgoqejvbyrbboxluult.supabase.co` |
| Project Ref | `sfgoqejvbyrbboxluult` |
| المفتاح العام | publishable key صالح، مخزّن محلياً في `.env.production` ومستبعد من ZIP |
| الأدوار | `platform_owner`, `director`, `admin`, `coach` فقط — لا Supervisor |

**تأكيدات:**
- `src/lib/permissions.js` يعرّف `PLATFORM_OWNER_EMAIL` و`PLATFORM_OWNER_USER_ID` بالقيم الجديدة.
- `src/lib/db.js` يزرع حساب المالك المحلي بالـ UUID الجديد.
- `src/lib/supabase/dbAdapter.js` يتحقق من البريد والـ UUID الجديدين.
- `supabase/functions/account-management/index.ts` مربوط بالـ UUID الجديد.
- `supabase/MASTER_SETUP.sql` يحتوي الـ UUID الجديد 27 مرة، وref الجديد 3 مرات، ولا يحتوي الهوية القديمة.
- `env.example` و`supabase/.env.example` يشيران إلى URL/ref الجديدين مع placeholder للمفتاح، لا مفتاح حقيقي.
- `dist` يحتوي URL الجديد وref الجديد وUUID الجديد، ولا يحتوي UUID/ref القديمين.

**مراجع قديمة متبقية:** 14 تقريراً تاريخياً فقط (مثل `BUILD_STATUS.md` و`DIST_COMPLETENESS_AUDIT_REPORT.md` وتقارير 2026-11/12) تحتوي بصمات الهوية/المشروع القديمين (تبدأ بـ `beb2a281…` و`dnauapl…`) كسجل تاريخي. هذه ليست ملفات runtime، ولا إعدادات، ولا SQL، ولا `dist`، ولا اختبارات نشطة. لم تُعدّل لأنها سجل تاريخي، وهي موثقة هنا صراحة.

---

## C. نطاق الفحص

- **292 ملفاً نصياً نشطاً** في المشروع (بعد استبعاد `node_modules`, `.git`, `.vite`, `.cache`, `dist-cache`, `dist-audit`, `CLEANUP-QUARANTINE`, الأرشيفات، والملفات الثنائية).
- **317 مدخلاً** في ZIP المعتمد السابق.
- **320 مدخلاً** في manifest المشروع الحالي (بعد إضافة migration 0035 والاختبار الجديد وملف الحالة الحالية).
- **65 ملفاً** في `dist` بإجمالي **7,085,895 بايت**.
- فحص المصدر، الاختبارات، SQL، migrations، patches، Edge Functions، السكربتات، الإعدادات، `env.example`، `supabase/.env.example`، `MASTER_SETUP.sql`، `README`، ووثائق Supabase.
- فحص `dist` كاملاً للهوية والـ URL والمفتاح العام.
- استخراج ZIP المعتمد ومقارنة كل بايتاته بالمشروع الحالي (CRC32 + SHA-256).
- لم يُنفّذ أي SQL، ولا migration، ولا Reset، ولا حذف بيانات، ولا تعديل على قاعدة حية.

---

## D. التعديلات المنفذة

### D.1 توحيد الهوية والمشروع

استُبدلت الهوية القديمة (UUID يبدأ بـ `beb2a281…`) بالجديدة `daf76198-448d-43c9-924a-6445178d429a`، وref القديم (يبدأ بـ `dnauapl…`) بالجديد `sfgoqejvbyrbboxluult` في **43 ملفاً** من المصدر والاختبارات وSQL والإعدادات والسكربتات والتوثيق النشط.

### D.2 إضافة `scale` إلى BARÈME SUR20

- `supabase/migrations/0003_institution_configuration.sql`: أُضيف العمود `scale text not null default 'integer'` مع قيد `sur20_barmes_scale_check check (scale in ('integer', 'quarter'))`.
- `supabase/migrations/20261204200000_0035_sur20_barme_scale.sql`: migration جديدة **additive/idempotent** تستخدم `add column if not exists` وتضيف القيد فقط إن لم يكن موجوداً. لا تعيد كتابة صفوف، ولا تحذف بيانات.
- `src/lib/supabase/dbAdapter.js`: أُضيف `scale` إلى أعمدة `sur20Barmes`، فأصبح الحفظ إلى Supabase لا يُسقط الحقل.
- `src/lib/calc.js` كان يدعم أصلاً `marksForScale` و`QUARTER_MARKS` (81 مستوى، بما فيها 0.25 و1.25 و1.50 و1.75 و20)؛ الاختبار الجديد يثبت أن السلوك opt-in وأن الشبكة القديمة 21 مستوى تبقى دون تغيير.

### D.3 الاختبارات والسكربتات

- `tests/identity-and-scale.test.js` — اختبار جديد يثبت الهوية الجديدة، غياب القديمة من الملفات النشطة، ربط Edge Function، وجود `scale` في 0003 و0035 وdbAdapter، وخلو `dist` من UUID/ref القديمين.
- `supabase/tests/run-static-checks.mjs` — تحديث توقعات الهوية/URL/ref والتحقق من migration 0035.
- `scripts/verify-static.mjs` — تحديث توقعات الهوية/URL/ref.
- `scripts/verify-release-assets.mjs` — تحديث المشروع المتوقع وإصلاح الإيجابية الكاذبة القديمة (`je&&!Pe`) بفحص مصدر `permissions.js` بدلاً من اسم متغير minified.
- `scripts/build-supabase-package.mjs` — تحديث `projectRef` وإعادة توليد `MASTER_SETUP.sql`.

### D.4 البناء المتصل

- أُنشئ `.env.production` محلياً بـ URL الجديد والمفتاح العام الجديد، ثم `npm run build`.
- `dist` الناتج يحتوي المشروع الجديد والمفتاح العام، ولا يحتوي أي هوية قديمة.
- `.env.production` **مستبعد من ZIP** بواسطة `EXCLUDED_FILE_RE`، ولا يُوزّع.

### D.5 توضيح الوضع الحالي للوثائق

- أُضيف `supabase/CURRENT_STATUS.md` كمرجع حالٍ يفرّق بين ما تم التحقق منه وما لم يتم.
- أُضيفت لافتة تاريخية موحّدة إلى وثائق Supabase التي كانت تصف المشروع القديم على أنها حالة حية، وتم توضيح أن migration 0035 محلية ولم تُطبَّق على المشروع الجديد.
- عُدّلت عناوين/فقرات `README.md` و`MIGRATION_ORDER.md` و`SCHEMA.md` و`SETUP_GUIDE.md` و`VALIDATION.md` و`EXECUTION_GUIDE.md` لتقول صراحة إنها تاريخية، وإن المشروع الجديد لم يُتحقق منه حياً.
- لا توجد الآن وثيقة نشطة تدّعي أن المشروع الجديد طُبّقت عليه migrations أو أنه جاهز للإنتاج.

---

## E. الملفات التي تختلف في الأرشيف الجديد عن الأرشيف المعتمد

المقارنة الفعلية بعد استخراج ZIP المعتمد (317 مدخلاً) تُظهر:
- **53 ملفاً معدّلاً** (يشمل هذا التقرير و7 ملفات وثائق أُضيفت إليها توضيحات تاريخية).
- **45 ملفاً مضافاً**: 42 حزمة `dist` جديدة + migration 0035 + اختبار الهوية + `supabase/CURRENT_STATUS.md`.
- **42 ملفاً محذوفاً**: حزم `dist` القديمة التي استبدلها البناء.
- إجمالي manifest الجديد: **320 مدخلاً**.

### E.1 الملفات المعدّلة (53)

```text
README_AR.md
SUPABASE_PENDING_CHANGES.md
dist/index.html
env.example
reference/LOCAL_PREPARATION_ADDENDUM_2026-11-22.md
reference/database/migrations/004_ROLE_INVITATION_STATUS_RETENTION_NOTES.md
reference/database/migrations/004_role_invitation_status_retention_addendum.sql
reports/FINAL_DELIVERY_REPORT_VERIFIED_2026-12-04.md
scripts/build-supabase-package.mjs
scripts/verify-release-assets.mjs
scripts/verify-static.mjs
src/lib/db.js
src/lib/permissions.js
src/lib/supabase/dbAdapter.js
supabase/MASTER_SETUP.sql
supabase/README.md
supabase/docs/ARCHITECTURE.md
supabase/docs/ATOMIC_INSTITUTION_CREATION.md
supabase/docs/AUTH_INVITATION_WORKFLOW.md
supabase/docs/DECISIONS_REQUIRING_APPROVAL.md
supabase/docs/DEPENDENCY_CONFLICT_REPORT.md
supabase/docs/EXECUTION_GUIDE.md
supabase/docs/LEGACY_SUPABASE_ARTIFACTS.md
supabase/docs/MIGRATION_ORDER.md
supabase/docs/PRODUCTION_SYNC_2026-11-25.md
supabase/docs/RISK_RECHECK.md
supabase/docs/RLS_PERMISSIONS_MATRIX.md
supabase/docs/SCHEMA.md
supabase/docs/SECURITY_GUIDE.md
supabase/docs/SETUP_GUIDE.md
supabase/docs/VALIDATION.md
supabase/functions/account-management/index.ts
supabase/migrations/0003_institution_configuration.sql
supabase/migrations/0014_platform_owner_identity.sql
supabase/migrations/0015_platform_owner_runtime_compatibility.sql
supabase/migrations/0016_platform_owner_account_lifecycle.sql
supabase/migrations/0017_platform_owner_institution_scope_repair.sql
supabase/migrations/0018_platform_owner_visibility_invitations.sql
supabase/migrations/20261129122336_0022_remove_supervisor_use_platform_owner.sql
supabase/migrations/20261201182624_0034_finalize_platform_owner_and_retire_legacy_role.sql
supabase/migrations/RECONSTRUCTION_AUDIT_2026-11-30.md
supabase/patches/0013_coach_sessions_audit_notebook.sql
supabase/patches/0014_sessions_rls_initplan_fix.sql
supabase/tests/run-static-checks.mjs
tests/core-remediation.test.js
tests/db.test.js
tests/deletion-and-cleanup.test.js
tests/institution-access-repair.test.js
tests/notebook-and-status.test.js
tests/platform-owner-scope-and-programs.test.js
tests/platform-owner-supervisor-removal.test.js
tests/reports-exports.test.js
tests/roles-and-invitations.test.js
```

> `supabase/.env.example` عُدّل أيضاً في شجرة العمل (استبدال ref)، لكنه مستبعد من ZIP بقاعدة الأمان `\.env*`؛ القالب المعتمد في الأرشيف هو `env.example`.

### E.2 الملفات المضافة (45)

```text
supabase/CURRENT_STATUS.md
supabase/migrations/20261204200000_0035_sur20_barme_scale.sql
tests/identity-and-scale.test.js
```

بالإضافة إلى **42 حزمة `dist/assets/*.js` جديدة** نتجت عن البناء (منها `dist/assets/index-DVQYiAQE.js` و`dist/assets/reports-CYjdwsTS.js`).

### E.3 الملفات المحذوفة (42)

42 حزمة `dist/assets/*.js` قديمة استُبدلت بالكامل أثناء `vite build` (منها `dist/assets/index-CWN1ydvT.js` القديمة). لا يوجد حذف لأي ملف مصدر أو اختبار أو migration أو تقرير.

---

## F. نتائج الاختبارات والبناء

### F.1 `npm test`

```
tests 225
pass 225
fail 0
cancelled 0
skipped 0
todo 0
duration_ms 12577.8824
```

**PASS — 225/225.**

### F.2 `npm run verify:static`

```
checks: 49
passed: 49
failed: 0
skipped: 0
```

**PASS — 49/49.**

### F.3 `npm run test:supabase`

```
checks: 314
passed: 314
failed: 0
```

**PASS — 314/314 (STATIC ONLY).** لا يثبت هذا الفحص تشغيل SQL على قاعدة حية.

### F.4 `npm run build`

```
vite v8.3.8 building client environment for production...
✓ 2405 modules transformed.
✓ built in 15.88s
dist/assets/index-DVQYiAQE.js   726.47 kB │ gzip: 207.73 kB
dist/assets/reports-CYjdwsTS.js 1,326.39 kB │ gzip: 562.41 kB
```

- `dist`: 65 ملفاً، 7,085,895 بايت.
- **PASS.**

### F.5 `npm run verify:release`

```
verify:static: 49/49
test:supabase: 314/314
verify-release-assets: 9/9
```

**PASS — 9/9.**

### F.6 فحص `dist` للهوية

| النمط | العدد في `dist` |
|---|---|
| UUID القديم (يبدأ بـ `beb2a281…`) | 0 |
| ref القديم (يبدأ بـ `dnauapl…`) | 0 |
| UUID الجديد `daf76198...` | 3 |
| ref الجديد `sfgoqejvbyrbboxluult` | 1 |
| URL الجديد `https://sfgoqejvbyrbboxluult.supabase.co` | 1 |
| بادئة المفتاح العام `sb_publishable_` | 2 |

**PASS.**

### F.7 اختبار BARÈME / scale

الاختبار `quarter-point scale is opt-in and keeps legacy BARÈME grids unchanged` ناجح ضمن `npm test`:
- `SUR20_MARKS.length === 21`.
- `QUARTER_MARKS.length === 81`.
- `QUARTER_MARKS[1] === 0.25` و`QUARTER_MARKS[80] === 20`.
- `marksForScale(undefined).length === 21`.
- `barme.scale === 'quarter'` في fixture الاختبار.

**PASS (UNIT).** التطبيق الفعلي على قاعدة حية يحتاج migration 0035.

---

## G. اختبار Supabase الجديد (حي، قراءة فقط)

**المشروع:** `https://sfgoqejvbyrbboxluult.supabase.co`  
**المفتاح:** publishable key صالح (لم يُطبع، ولم يُضمَّن في التقرير أو ZIP).

| الفحص | النتيجة | التصنيف |
|---|---|---|
| `GET /auth/v1/health` | HTTP 200، GoTrue v2.199.0، `sb-project-ref: sfgoqejvbyrbboxluult` | PASS |
| `GET /auth/v1/settings` | HTTP 200، email enabled، `mailer_autoconfirm=false` | PASS |
| `POST /auth/v1/token?grant_type=password` للبريد `ayoubmalleh772@gmail.com` | HTTP 400 `invalid_credentials` | BLOCKED |
| `GET /rest/v1/institutions` بمفتاح publishable دون JWT | HTTP 401 `42501 permission denied` | EXPECTED |
| `GET /rest/v1/sur20_barmes` بمفتاح publishable دون JWT | HTTP 401 `42501 permission denied` | EXPECTED |
| `GET /rest/v1/profiles` بمفتاح publishable دون JWT | HTTP 401 `42501 permission denied` | EXPECTED |
| `GET /rest/v1/invitations` بمفتاح publishable دون JWT | HTTP 401 `42501 permission denied` | EXPECTED |

**تفسير:** رفض `anon` للجداول متوقع لأن الصلاحيات ممنوحة للدور `authenticated` بعد تسجيل الدخول، وليس لغياب المخطط. لكن **لم نتمكن من إثبات** RLS/RPC/`app.my_context`/رؤية المؤسسات/`scale` على القاعدة الحية لأن دخول المالك فشل.

**سبب فشل الدخول:** الحساب مؤكد حسب تأكيد صاحب المشروع، لكن كلمة المرور المقدمة رُفضت. لم تُكرَّر المحاولات أكثر من مرتين لتجنب قفل الحساب أو rate limit. الحل المطلوب: إعادة تعيين كلمة مرور المالك من Supabase Dashboard → Authentication → Users، ثم إعادة اختبار الجلسة. لا نملك `service_role` ولا نستخدمه.

---

## H. تسليم ZIP

### H.1 الأرشيف المعتمد السابق (محفوظ)

- **الاسم:** `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04.zip`
- **المسار:** `C:\Users\Admin\Documents\Default Project\tadrib-appjet-source\P.S.F\P.S.F 00\PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04.zip`
- **الحجم:** 10,816,018 بايت
- **التاريخ:** 2026-12-04 20:26:44
- **المداخل:** 317
- **SHA-256:** `F41A2227C7FFC2D85F480BECD9839D94866F2D8956A8B968C21A8227BD737801`

### H.2 النسخة الاحتياطية

- **الاسم:** `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04.BACKUP-20261204.zip`
- **المسار:** نفس المجلد أعلاه.
- **الحجم:** 10,816,018 بايت
- **SHA-256:** `F41A2227C7FFC2D85F480BECD9839D94866F2D8956A8B968C21A8227BD737801` (مطابق للأصل)
- **الحالة:** لم يُحذف أو يُستبدل الأصل.

### H.3 الأرشيف الجديد

- **الاسم:** `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.zip`
- **المسار:** `C:\Users\Admin\Documents\Default Project\tadrib-appjet-source\P.S.F\P.S.F 00\PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.zip`
- **المداخل:** 320
- **الحجم وSHA-256:** يُسجَّلان بعد البناء في:
  - `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.zip.sha256`
  - `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.verification.json`
  - `PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.independent-verification.json`
- **ملاحظة:** لا يمكن رياضياً تضمين SHA-256 للأرشيف داخل الأرشيف نفسه؛ البصمة النهائية في sidecar المستقل وفي الملخص النهائي.
- **المحتوى:** المصدر، `dist` المتصل، الاختبارات، migrations (بما فيها 0035)، Edge Functions، التوثيق، `env.example`، الخطوط والأصول، وهذا التقرير.
- **المستبعد:** `node_modules`، `.env*`، `env.production`، `.env.production`، الأرشيفات الداخلية، السجلات، ملفات التحقق، `dist-audit`، مجلدات الحجر الصحي.
- **التحقق:** `node scripts/verify-final-zip.mjs --name PERFORMANCE-SPORTIVE-FINAL-VERIFIED-2026-12-04-NEW-SUPABASE.zip` — CRC32، تطابق كل بايت مع المصدر، التكرار، المسارات غير الآمنة، الأسرار، ونداءات RPC.

**الأرشيفات الأخرى لم تُمس:** `PERFORMANCE-SPORTIVE-FINAL.zip`، `PERFORMANCE-SPORTIVE-FINAL-2026-12-02.zip`، والنسخة الأصلية.

---

## I. المشاكل المتبقية وتصنيفها

### 1. تتطلب تدخل صاحب المشروع

- **كلمة مرور المالك:** `ayoubmalleh772@gmail.com` مؤكد لكن كلمة المرور المقدمة رُفضت. يلزم إعادة تعيينها من Supabase Dashboard، ثم اختبار الدخول.
- **تطبيق migration 0035:** لم تُطبَّق على المشروع الحي. يلزم تنفيذها بعد موافقة صريحة، أو تطبيق `MASTER_SETUP.sql` على بيئة staging أولاً.
- **التحقق الحي من RLS/RPC/`app.my_context`/رؤية المؤسسات/`scale`:** محجوب حتى نجاح الدخول أو توفير جلسة اختبار مصرح لها.

### 2. تتطلب وصولاً خارجياً أو موافقة

- Supabase Dashboard / SQL Editor أو service role لإدارة Auth وتطبيق migration (لا نستخدم service role في الواجهة).
- GitHub Push وCloudflare Deploy — لم يُنفّذا.
- مزوّد بريد حقيقي أو آلية تسليم معتمدة — لم تُختبر.
- التحقق البصري من PDF العربي — لم يكتمل.

### 3. سجل تاريخي

- 14 تقريراً تاريخياً تحتوي مراجع المشروع/الهوية القديمة. لم تُعدّل لأنها سجل تاريخي، وليست ضمن runtime أو إعدادات أو SQL أو `dist` أو اختبارات نشطة.

### 4. تحسينات اختيارية

- تصغير حزمة `reports` (1.33 MB) بتقسيم مكتبات PDF/XLSX/DOCX.
- إضافة اختبار بصري آلي لـ PDF عبر أداة rendering مخصصة.
- إضافة اختبار حي مؤتمت بعد توفير جلسة اختبار آمنة.

---

## J. الحالة النهائية

**`LOCAL READY WITH DOCUMENTED LIMITATIONS`**

النسخة مبنية ومختبرة محلياً، والأرشيف الجديد مستقل وقابل للتحقق. لكنها **ليست Production Ready** لأن:
- جلسة المالك وRLS/RPC والمخطط الفعلي لم تُختبر حياً.
- migration 0035 لم تُطبَّق على المشروع الحي.
- البريد الحقيقي وPDF العربي وGitHub/Cloudflare لم تُختبر أو تُنفّذ.

أي ادعاء بجاهزية الإنتاج يتطلب: إعادة تعيين كلمة مرور المالك، تطبيق migration 0035 على staging، اختبار جلسة وRLS/RPC/Storage/Edge، ثم موافقة صريحة على الإنتاج.
