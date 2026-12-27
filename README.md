# دعوة زواج علي

موقع ثابت يعمل على GitHub Pages مباشرة. التهاني تُسجّل في Supabase، والذكرى تُحفظ هنا تلقائيًا بعد الزواج.

## 1. النشر

1. أنشئ مستودعًا جديدًا (Public) باسم `ali-wedding`.
2. **Add file ← Upload files**، واسحب **محتويات** المجلد، ثم **Commit changes**.
   مجلد `.github` مخفي في الماك: اضغط `Cmd + Shift + .` ليظهر، وتأكد أنه رُفع لأنه المسؤول عن حفظ الذكرى.
3. **Settings ← Pages ← Deploy from a branch**، الفرع `main` والمجلد `/ (root)`، ثم **Save**.

الرابط: `https://sh3ban114-pixel.github.io/ali-wedding/`

## 2. تفعيل التهاني (Supabase)

1. **SQL Editor**: الصق `backend/schema.sql` كاملًا وشغّله. لا يمس جداول دعواتك السابقة.
2. **Authentication ← Users ← Add user**: البريد `ali@groom.invalid`، وكلمة مرور قوية من 12 حرفًا أو أكثر، مع **Auto confirm**. هذه الكلمة هي رمز دخول العريس.
3. **SQL Editor**: `select public.add_wedding('ali');`

## 3. تفعيل حفظ الذكرى تلقائيًا

1. في المستودع: **Settings ← Secrets and variables ← Actions ← New repository secret**
   الاسم `GROOM_PASSWORD`، والقيمة رمز دخول العريس نفسه.
2. من **Actions ← حفظ الذكرى تلقائيًا ← Run workflow** جرّبه مرة. إذا ظهرت علامة خضراء فكل شيء جاهز.

يبدأ الحفظ بعد `memoryAt` في `config.js` (ظهر اليوم التالي للزواج)، ويعمل مرتين يوميًا. عندها يختفي نموذج التهاني من الدعوة ويظهر زر **فتح الذكرى**.
الذكرى في `memories.html`، وتُفتح برمز العريس حتى لو توقف مشروع Supabase.

لمعاينة شكل الدعوة بعد الزواج: أضف `?preview=memory#wishes` إلى الرابط.

> الملف المحفوظ مشفّر لأن المستودع عام. إذا ضاع الرمز فلا يمكن فتحه، ومن يعرف الرمز يقرأ كل الردود.
> إذا غيّرت رمز العريس في Supabase فغيّر السر `GROOM_PASSWORD` أيضًا.

## تغيير بيانات البطاقة

| ماذا | أين |
|---|---|
| الأسماء والتاريخ والمكان والأرقام والعد التنازلي | `config.js` |
| الصور | `ali.webp` و`companion.webp`، أو غيّر أسماءها في `config.js` |
| الفيديو والموسيقى والتعليق | مجلد `media`، أو من لوحة العريس `groom.html` |
| عنوان وصورة معاينة واتساب | أعلى `index.html`، والصورة `ali-family.jpg` |

لعريس آخر: مستودع جديد، و`slug` مختلف في `config.js`، ثم كرر الخطوتين 2 و3 بالاسم الجديد دون إعادة تشغيل `schema.sql`، واحذف `memory/data.json` إن وُجد.
