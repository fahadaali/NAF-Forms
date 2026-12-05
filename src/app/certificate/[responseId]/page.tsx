import { notFound } from "next/navigation";
import { getResponseWithAnswers, getFormWithQuestions } from "@/lib/repo";
import { parseSettings, safeParse } from "@/lib/utils";
import { formatDateTime, formatNumber } from "@/lib/naf-format";
import PrintButton from "@/components/PrintButton";
import { NafLogo } from "@/components/ui/naf-logo";
import { ownerTheme, bgStyle, fgStyle } from "@/lib/form-theme";

export const dynamic = "force-dynamic";

// شهادة إتمام قابلة للطباعة للناجحين في الاختبار.
// الوصول عبر معرّف الرد (عشوائي وغير قابل للتخمين) لأن المجيب غير مسجّل دخول.
export default async function CertificatePage({
  params,
}: {
  params: Promise<{ responseId: string }>;
}) {
  const response = await getResponseWithAnswers((await params).responseId);
  if (!response) notFound();

  const form = await getFormWithQuestions(response.formId);
  if (!form || form.type !== "EXAM") notFound();

  const settings = parseSettings(form.settings);
  if (!settings.exam?.certificate) notFound();

  const meta = safeParse<any>(response.meta, {});
  const score = Number(meta.score ?? 0);
  const total = Number(meta.total ?? 0);
  const passScore = settings.exam?.passScore;
  const passed = passScore != null ? score >= Number(passScore) : true;
  // لا تُصدر شهادة لمن لم يجتز
  if (!passed) notFound();

  // لون صاحب النموذج كما في الصفحة العامة (الاستثناء الخامس)، وإلا فالرموز.
  const accent = ownerTheme(settings.theme).primary;
  const title = settings.exam?.certificateTitle || "شهادة إتمام";

  return (
    // ‎.naf-light‎: الشهادة فاتحةٌ على الشاشة وفي الطباعة مهما كان وضع القارئ.
    <div className="naf-light min-h-screen bg-muted p-6 text-foreground print:bg-card print:p-0">
      <div className="mx-auto max-w-3xl">
        <PrintButton />
        <div
          className="relative overflow-hidden rounded-lg border-t-8 border-primary bg-card p-12 text-center shadow-xl print:rounded-none print:shadow-none"
          style={accent ? { borderTopColor: accent } : undefined}
        >
          <NafLogo className="mx-auto mb-6 h-20 w-20" />
          <h1 className="text-3xl font-bold text-primary" style={fgStyle(accent)}>
            {title}
          </h1>
          <p className="mt-6 text-muted-foreground">تشهد منصة ناف بأن</p>
          <p className="mt-2 text-2xl font-bold">
            {meta.email || "حامل الشهادة"}
          </p>
          <p className="mt-4 text-muted-foreground">
            قد أتمّ «<span className="font-semibold">{form.title}</span>»
          </p>

          {total > 0 && (
            <div
              className="mx-auto mt-8 inline-block rounded-md bg-primary px-10 py-4 text-primary-foreground"
              style={bgStyle(accent)}
            >
              <div className="text-sm opacity-90">الدرجة</div>
              <div className="text-3xl font-bold">
                <bdi>{formatNumber(score)}</bdi> من <bdi>{formatNumber(total)}</bdi>
              </div>
            </div>
          )}

          <div className="mt-10 flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
            <span>
              تاريخ الإصدار: <bdi>{formatDateTime(response.submittedAt)}</bdi>
            </span>
            <span>
              رقم الشهادة: <bdi>{response.id}</bdi>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
