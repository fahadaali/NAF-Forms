import { notFound } from "next/navigation";
import { getPublicForm } from "@/lib/repo";
import { parseSettings } from "@/lib/utils";
import { toLockedForm, toPublicForm } from "@/lib/public-form";
import type { FormDTO } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import FillForm from "@/components/fill/FillForm";
import { NafLogo } from "@/components/ui/naf-logo";
import { ownerTheme, bgStyle } from "@/lib/form-theme";

export const dynamic = "force-dynamic";

export default async function FillPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const form = await getPublicForm((await params).slug);
  if (!form) notFound();

  // حساب حالة الإغلاق (يدوي، أو بانتهاء الوقت، أو باكتمال العدد)
  const s = parseSettings(form.settings);
  const closeAt = s.limits?.closeAt;
  const maxResponses = s.limits?.maxResponses;
  // مكوّن خادم يُرسم مع كل طلب، فـ«الآن» هنا وقت الطلب وهو المقصود.
  // eslint-disable-next-line react-hooks/purity
  const timeUp = !!closeAt && new Date(closeAt).getTime() < Date.now();
  const full = !!maxResponses && maxResponses > 0 && form._count.responses >= maxResponses;

  if (form.status === "CLOSED" || timeUp || full) {
    return (
      <div className="naf-light grid min-h-screen place-items-center bg-muted px-4 text-center text-foreground">
        <div>
          <div className="mb-3 flex justify-center text-muted-foreground">
            <Icon name="status-closed" className="h-14 w-14" />
          </div>
          <h1 className="text-xl font-bold">
            {full ? "اكتمل العدد الأقصى للردود" : timeUp ? "انتهى وقت استقبال الردود" : "هذا النموذج مغلق"}
          </h1>
          <p className="mt-2 text-muted-foreground">لا يستقبل النموذج ردوداً جديدة.</p>
        </div>
      </div>
    );
  }

  if (form.status === "DRAFT") {
    // مسموح بالمعاينة، مع تنبيه
    // (النشر يتم من صفحة البناء)
  }

  /* النموذج المحميّ لا تُرسل أسئلته قبل كلمة المرور — البوابة على الخادم
     لا في المتصفّح. و`toPublicForm` تنزع الأسرار في الحالتين. */
  const locked = !!s.access?.password;
  const dto: FormDTO = locked ? toLockedForm(form) : toPublicForm(form);

  /* الصفحة العامة فاتحةٌ دائماً (‎.naf-light‎): بلا زجاج ولا خلفية متحركة ولا
     زرّ مظهر، فلا حساب يُقرأ منه شيء من ذلك. وشعار ناف صغيرٌ في ذيلها.
     naf-terms «الاستبانات — قرارات المنصة». */
  return (
    <div
      className="naf-light flex min-h-screen flex-col bg-background text-foreground"
      style={bgStyle(ownerTheme(s.theme).background)}
    >
      {form.status === "DRAFT" && (
        <div className="flex items-center justify-center gap-2 bg-warning py-1.5 text-center text-sm font-medium text-warning-foreground">
          <Icon name="alert" className="h-4 w-4" />
          وضع المعاينة: لم يُنشر النموذج بعد، فلن تُسجَّل الردود
        </div>
      )}
      <div className="flex flex-1 flex-col">
        <FillForm form={dto} locked={locked} />
      </div>
      <footer className="flex justify-center py-6">
        <NafLogo className="h-8" />
      </footer>
    </div>
  );
}
