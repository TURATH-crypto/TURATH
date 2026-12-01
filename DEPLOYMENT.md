# تشغيل ونشر TURATH

## 1) تحديث قاعدة البيانات
افتح Supabase SQL Editor للمشروع ثم نفّذ محتوى الملف:
`supabase/migrations/001_security_and_workflow.sql`

الملف يضيف حقول المهام والإسناد، ويضبط سياسات القراءة والإضافة والتعديل. المدير العام يجب أن يكون له سجل في `profiles` بدور `admin` وأن يكون `active=true`.

## 2) إنشاء حساب المدير
من Supabase Authentication → Users أنشئ مستخدماً ببريد المدير وكلمة مرور قوية، ثم اربط نفس UUID بجدول `profiles`. لا تحفظ كلمة المرور في قاعدة البيانات أو داخل ملفات المشروع.

مثال ربط بعد إنشاء مستخدم Auth:
```sql
insert into public.profiles (id, full_name, username, department_id, job_title, role, active)
select u.id, 'مدير تراث', 'تراث', d.id, 'مدير عام', 'admin', true
from auth.users u
cross join public.departments d
where u.email = 'turath@gmail.com' and d.name = 'الإدارة'
on conflict (id) do update set
  full_name = excluded.full_name,
  username = excluded.username,
  department_id = excluded.department_id,
  job_title = excluded.job_title,
  role = 'admin',
  active = true;
```

## 3) النشر
المستودع يحتوي GitHub Actions للنشر التلقائي إلى GitHub Pages عند كل تحديث على فرع main.
من GitHub افتح Settings → Pages، ثم اختر **GitHub Actions** كمصدر النشر. بعد أول نجاح سيظهر رابط الموقع في Actions وفي صفحة Pages.

الرابط المتوقع: https://turath-crypto.github.io/TURATH/

## ملاحظات أمان
- مفتاح publishable المستخدم في المتصفح عام ومخصص للاستخدام مع RLS. لا تضع مفتاح `service_role` في الواجهة.
- حسابات الموظفين تنشأ من Supabase Authentication ثم يضاف لكل حساب سجل في profiles.
- لا تعتمد على بيانات تشغيلية حقيقية قبل اختبار دخول المدير والموظف والتأكد من أن كل دور يرى ويعدل ما يسمح به فقط.
- إعداد الشعار الحالي محلي على المتصفح؛ رفع الشعار المشترك إلى Supabase Storage يحتاج إعداداً إضافياً.
