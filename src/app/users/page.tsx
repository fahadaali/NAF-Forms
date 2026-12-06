import { redirect } from "next/navigation";

/* «تهيئة مسبقة» صارت تبويب «المستخدمون والصلاحيات» في صفحة «الإعدادات»
   (naf-terms «الاستبانات — قرارات المنصة»). المسار يبقى ويحوّل إليها، فلا
   ينكسر رابطٌ محفوظ. */
export default function UsersPage() {
  redirect("/settings");
}
