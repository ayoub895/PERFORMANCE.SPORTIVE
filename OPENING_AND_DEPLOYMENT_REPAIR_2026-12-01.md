# إصلاح مشاكل فتح التطبيق والنشر — 2026-12-01

## عنوان الإنتاج الصحيح

- المنصة: Cloudflare **Workers** مع Static Assets، وليست Cloudflare Pages.
- اسم Worker الإنتاج: `performance-sportive`.
- الرابط: `https://performance-sportive.ayoubmalleh772.workers.dev`.
- لا تستخدم اسم `sport-performance` أو حساب `ayoubmalahi772` أو Preview Worker.

## المشاكل السابقة المثبتة في التقارير

1. كانت هناك نسخة قديمة من `dist/index.html` تشير إلى ملف JavaScript باسم `index-DOlwKQHP.js` غير موجود؛ هذا يؤدي إلى تحميل HTML دون التطبيق الفعلي (صفحة بيضاء/واجهة ناقصة).
2. إعداد Wrangler كان يحدد Worker باسم `sport-performance` بينما اسم Worker الإنتاج المؤكد هو `performance-sportive`، ما قد ينشر إلى Worker مختلف.
3. كان إعداد النشر السابق يسبب التباساً بين Workers وPages، كما ظهرت سابقاً مشكلة Missing entry-point عند التعامل مع إعداد Worker غير مناسب.
4. في وضع Local Demo، كان تسجيل الدخول من متصفح جديد قد يقرأ `db.users` قبل إنشاء قاعدة البيانات التجريبية. أُصلح ذلك سابقاً في `src/context/AppContext.jsx` بترتيب `ensureSeeded()` ثم `readSession()`.
5. كان خط Cairo يُحمّل مسبقاً في أول فتح رغم أنه لا يستخدم في الشاشة الأولى؛ أزيل preload غير الضروري، مع بقاء ملفات الخط لاستخدام PDF/DOCX.

## إصلاحات قاعدة البيانات التي نُفّذت

- طبّقت Migration 0033 وأزلت مهمة انتهاء الدعوات المكررة؛ بقيت مهمة واحدة نشطة كل ساعة بالاسم `performance-sportive-expire-invitations`.
- طبّقت Migration 0034 لإزالة جداول/Views/دوال/سياسات Supervisor التوافقية، وتوحيد دوال الصلاحيات مع منطق Platform Owner الحالي.
- تحققنا أن `app_role` في قاعدة الإنتاج يحتوي فقط على `platform_owner`, `director`, `admin`, `coach`، ولا توجد أي كائنات قاعدة بيانات تحمل اسم Supervisor.
- لم تُحذف أي مؤسسات أو حسابات أو عضويات أو دعوات أو نتائج أو حضور أو سجلات تدقيق. Migration 0034 تتوقف بدلاً من حذف أي جدول وصول قديم إذا احتوى على سجلات.

## الإصلاحات الحالية في هذه النسخة

- `wrangler.jsonc` يحدد Worker الإنتاج الصحيح `performance-sportive`.
- إعداد النشر يقدّم محتويات `./dist` كـ Cloudflare Workers Static Assets مع SPA fallback، ولا يعرّف `main` وهمياً.
- `index.html` في المصدر و`dist` يشيران إلى bundle الموجود `assets/index-reconciled-20261201.js` وملف CSS الموجود.
- فُحصت كل الإحالات المحلية في `dist/index.html`، وجميعها موجودة.
- أزيل preload خط Cairo من HTML المصدر والإنتاج.
- Service Worker يستخدم cache version `v5` لإجبار الأجهزة المثبت عليها التطبيق على استلام الأصول المحدثة.
- ملف `.env.production` يحتوي على Supabase URL والمفتاح العام publishable فقط؛ لا يحتوي على service-role key.
- أضيف `scripts/verify-release-assets.mjs` للتحقق من bundle وCSS وmanifest والأيقونات واسم Worker ومشروع Supabase.

## خطوات البناء والنشر المعتمدة

من جذر المشروع:

```bash
npm ci
npm run verify:release
npm run build
npx wrangler deploy
```

يجب أن تكون متغيرات البناء في Cloudflare: `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` بقيم المشروع الحالي. لا تضع مطلقاً `SUPABASE_SERVICE_ROLE_KEY` أو أي سر في متغير يبدأ بـ `VITE_`.

بعد النشر، افحص `https://performance-sportive.ayoubmalleh772.workers.dev/` ثم افتح DevTools/Network وتأكد من أن HTML وملفات JS/CSS ترجع 200، وأن طلبات Supabase تتصل بالمشروع `dnauaplmyccplqxfjzur`.

## حدود التحقق في هذه الجولة

- فحوصات static: 48/48 ناجحة مع فحص واحد skipped.
- فحوصات Supabase static: 311/311 ناجحة.
- فحص أصول الإنتاج: 9/9 ناجحة، بما فيها التأكد من عدم تحميل أي كائنات Supervisor أو جداول صلاحيات قديمة في bundle الإنتاج.
- اختبارات Node: 170 اختباراً، نجح 164؛ ستة اختبارات لم تبدأ بسبب غياب `jszip` و`@supabase/supabase-js` من بيئة العمل.
- `npm ci --offline` تعذر لأن Vite 8.3.8 غير موجود في npm cache، كما انتهت محاولة `npm ci` العادية بمهلة؛ لذلك لم يتم إنشاء Vite build جديد من المصدر. تم تحديث bundle الإنتاج المرفق يدوياً على مستوى التعديلات الصغيرة المطلوبة والتحقق من صياغته عبر `node --check`، لكنه ليس بديلاً عن build نظيف من المصدر.
- اختبار HTTP محلي للأصول أعاد 200 للصفحة وJavaScript وCSS وmanifest وService Worker. لم يتم نشر Cloudflare في هذه الجولة. عمليات الكتابة إلى GitHub أعادت HTTP 403، واختبار المتصفح المحلي مُنع برسالة `ERR_BLOCKED_BY_ADMINISTRATOR`. لذلك هذه نسخة مصدر وdist مُصلحة محلياً، وليست تأكيداً بأن الموقع الحي قد تم تحديثه.
