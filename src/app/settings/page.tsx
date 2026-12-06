import { redirect } from "next/navigation";
import { listUsers } from "@/lib/repo";
import { requireAdmin } from "@/lib/session";
import AppChrome from "@/components/AppChrome";
import UsersManager from "@/components/UsersManager";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const dynamic = "force-dynamic";

/* صفحة «الإعدادات» للمسؤول (naf-terms «صفحة الإعدادات» و«الاستبانات — قرارات
   المنصة»). فيها تبويب «المستخدمون والصلاحيات»، وإليه انتقل ما كان صفحةً باسم
   «تهيئة مسبقة» في ‎/users‎: الأعضاء يُسجَّلون قبل أول دخول لهم. والرابطان إليها
   آخر الشريط وفي «النظام» من اللوحة. */
export default async function SettingsPage() {
  const admin = await requireAdmin();
  if (!admin) redirect("/");

  const users = (await listUsers()).map((u) => ({ id: u.id, email: u.email, role: u.role }));

  return (
    <AppChrome crumbs={[{ label: "الإعدادات" }]} width="narrow">
      <section className="flex flex-col gap-6">
        <PageHeader title="الإعدادات">
          <Tabs defaultValue="users">
            <TabsList aria-label="الإعدادات">
              <TabsTrigger value="users">المستخدمون والصلاحيات</TabsTrigger>
            </TabsList>
            <TabsContent value="users">
              <p className="mb-6 text-sm text-muted-foreground">
                سجّل بريد العضو وصلاحيته قبل أول دخول له، فيأخذها عند دخوله بدل
                الصلاحية الافتراضية. وبعد دخوله تُدار صلاحيته من «الفريق
                والصلاحيات».
              </p>
              <UsersManager initial={users} meId={admin.uid} />
            </TabsContent>
          </Tabs>
        </PageHeader>
      </section>
    </AppChrome>
  );
}
