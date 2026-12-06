import { listTemplates } from "@/lib/repo";
import { FormTypeBadge } from "@/components/FormBadges";
import { formatCount, COUNT_FORMS } from "@/lib/naf-format";
import AppChrome from "@/components/AppChrome";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export const dynamic = "force-dynamic";

/* «القوالب» — قسمٌ في لوحة الأقسام (naf-terms «الاستبانات — قرارات المنصة»).
   كانت القوالب جزءاً من الرئيسية تحت «قوالب جاهزة»، وصار لها قسمها. والبدء
   من قالب يبقى في نافذة «نموذج جديد». */
export default async function TemplatesPage() {
  const templates = await listTemplates();

  return (
    <AppChrome crumbs={[{ label: "القوالب" }]} width="wide">
      <section className="flex flex-col gap-6">
        <PageHeader
          title="القوالب"
          description="ابدأ بنموذج جاهز، ثم خصّصه كما تشاء."
        />
        {templates.length === 0 ? (
          <Card className="p-12 text-center text-muted-foreground">
            لا قوالب محفوظة بعد. احفظ المحتوى الحالي كقالب.
          </Card>
        ) : (
          <div className="grid gap-4 @workspace-grid:grid-cols-2 @workspace-columns:grid-cols-3">
            {templates.map((t) => (
              <Card key={t.id} className="p-5">
                <FormTypeBadge type={t.type} />
                <h3 className="mt-3 font-bold">{t.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {formatCount(t._count.questions, COUNT_FORMS.question)}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </AppChrome>
  );
}
