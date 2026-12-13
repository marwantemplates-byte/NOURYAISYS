# Mourys Marketing

منصة للتجار التقليديين: التسجيل، المنتجات، صفحات هبوط بالذكاء الاصطناعي، طلبيات، وعمولات.

الستاك: **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Supabase (PostgreSQL + Auth + RLS)**.

> ⚠️ هذا المشروع يستعمل Next.js 16: `middleware.ts` ولاّت `proxy.ts`، و`cookies()` / `params` / `searchParams` ولاّو async.
> Cache Components مطفي في `next.config.ts` لأن أغلب الصفحات ديناميكية (جلسة المستخدم).

---

## 1. التشغيل الأول (Setup)

### أ. أنشئ مشروع Supabase

1. ادخل [supabase.com](https://supabase.com) واعمل مشروع جديد.
2. من **Project Settings → API** خذ:
   - `Project URL`
   - `anon public key`
3. من **Project Settings → Database → Connection string** خذ رابط `URI` (للاختبارات فقط).

### ب. عمّر `.env.local`

انسخ `.env.example` إلى `.env.local` وعمّره:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> Supabase ولاّ يستعمل **Publishable key** (`sb_publishable_...`) — هي آمنة للـ browser بشرط RLS مفعّل.
> إذا عندك المفتاح القديم (anon JWT)، حطّه في `NEXT_PUBLIC_SUPABASE_ANON_KEY` وكيخدم.
> ⚠️ مفتاح `secret` / `service_role` ما يتقراش من الـ browser ولا يتكتب فـ `NEXT_PUBLIC_*`.

> ما تشاركش `.env.local` وما تديرش commit ليه. هو في `.gitignore`.

### ج. طبّق مخطط قاعدة البيانات

افتح **SQL Editor** في Supabase والصق محتوى الملفات الثلاثة بالترتيب:

```
supabase/migrations/0001_init.sql
supabase/migrations/0002_harden_function_grants.sql
supabase/migrations/0003_security_fixes.sql
```

ثم Run لكل واحد. الملف الثالث يصلح الحروف الفرنسية المشوهة (`Livrée`)، ويتحقق من الطلبيات العامة (السعر والمنتج والهاتف وحد 5 طلبات في الساعة لكل رقم)، ويمنع التاجر الموقوف من الكتابة، ويرجع المنتج المعتمد للمراجعة إذا تبدّل اسمه أو سعره أو وصفه أو صوره. وهو آمن لو شغّلته مرتين.

بعدها تأكّد أن الاتصال خدام:

```bash
npm run check:db
```

لازم يطبع `All checks passed.` (يتحقّق من المفتاح، وجود الجداول الثمانية، ونسبة العمولة الافتراضية).

### د. إعدادات المصادقة

في **Authentication → URL Configuration**:

- `Site URL`: `http://localhost:3000`
- `Redirect URLs` (زid للإنتاج بعدين):
  - `http://localhost:3000/auth/callback`

> إذا تفعّل **Confirm email** (الافتراضي)، التاجر لازم يأكّد الإيميل قبل الدخول.
> إذا حبيت تجرّب بسرعة، عطّل `Confirm email` من **Authentication → Providers → Email**.

### هـ. اختبار العزل بين تاجرين (آلي)

مع `Confirm email` مطفي (للتطوير فقط):

```bash
npm run verify:isolation
```

السكريبت ينشئ حسابين تجريبيين (`demo.a@mourys-demo.dz` / `demo.b@mourys-demo.dz`)،
ويتحقّق أن كل واحد ما يشوفش منتجات/طلبيات الآخر، وأنه ما يقدرش يفعّل حسابه ولا
يقبل منتوجه ولا يستعمل RPC تاع الأدمن، وأن الزائر ما يقراش البيانات الخاصة.

> رجّع `Confirm email` قبل الإنتاج.

### و. إنشاء حساب الأدمن

1. سجّل حساب عادي من `/register` (راح يتصنّف `merchant`).
2. في SQL Editor:

```sql
-- بدّل الإيميل
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');

-- امسح صف التاجر اللي تولّد مع الحساب
delete from public.merchants
where profile_id = (select id from auth.users where email = 'you@example.com');
```

3. خروج ودخول من جديد → `/admin`.

> الحسابات العمومية تتسجّل دائماً كـ `merchant`. الدور ما يتقراش من metadata (باش حتى واحد ما يرقّي نفسه).

### ز. شغّل التطبيق

```bash
npm install
npm run dev
```

افتح `http://localhost:3000`.

---

## 2. اختبارات RLS

الملف `supabase/tests/rls_test.sql` يتحقق من:

- التاجر ما يشوفش بيانات تاجر آخر.
- التاجر ما يقدرش يبدّل حالته ولا نسبة عمولته ولا status المنتج.
- الزائر (anon) يشوف غير المنتجات المقبولة والصفحات المنشورة.
- استمارة الطلب ما تقدرش تدير طلبية بحالة `Livrée`.
- الأدمن يشوف كل شي ويقدر يفعّل تاجر عبر RPC.
- التاجر ما يقدرش يستعمل RPC تاع الأدمن.

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
```

كل السكريبت داخل transaction ويتلغى في الأخير (ما يخليش بيانات تجريبية).

---

## 3. البنية

```
app/
  (auth)/                 صفحات الدخول/التسجيل + Server Actions
  admin/                  لوحة الأدمن (محمية)
  merchant/               لوحة التاجر (محمية)
  auth/callback/route.ts  استقبال روابط Supabase (PKCE / OTP)
  dashboard/page.tsx      توجيه حسب الدور
components/               مكوّنات الواجهة
lib/
  auth.ts                 جلب الجلسة + requireAdmin/requireMerchant
  commissions.ts          قواعد حساب العمولة (قابلة للاختبار)
  i18n/                   الترجمة (ar/en) + تبديل اللغة
  supabase/               عملاء Supabase (server / browser / proxy)
  wilayas.ts              58 ولاية
proxy.ts                  تجديد الجلسة + حماية المسارات (Next 16)
supabase/
  migrations/0001_init.sql
  tests/rls_test.sql
```

---

## 4. المراحل

- [x] **المرحلة 1:** الأساس (مصادقة، أدوار، RLS، RTL/LTR، لوحة أدمن أساسية، ملف التاجر)
- [ ] المرحلة 2: المنتجات + رفع الصور + المراجعة
- [ ] المرحلة 3: Landing Pages (توليد AI + محرر + نشر)
- [ ] المرحلة 4: الطلبيات + CSV
- [ ] المرحلة 5: العمولات
- [ ] المرحلة 6: التلميع (كشف شهري، مصروف إعلانات)

قائمة التحقق: [`TEST-CHECKLIST.md`](./TEST-CHECKLIST.md)

---

## 5. أوامر

```bash
npm run dev      # تطوير
npm run build    # بناء
npm test         # اختبارات الوحدة (حساب العمولة)
npm run lint     # ESLint
```

---

## 6. الأمان

- كلمات السر عند Supabase Auth فقط.
- RLS مفعّل على كل الجداول.
- صلاحيات الأعمدة تمنع التاجر من تعديل `status` / `commission_rate` / مجاميع الطلبية.
- التعديلات الحساسة تاع الأدمن عبر `security definer` RPC.
- أسعار وأموال = `integer` بالدينار، بدون floats.
- مفاتيح AI وDHD تبقى في `.env` وتُستعمل من السيرفر فقط (المراحل الجاية).
