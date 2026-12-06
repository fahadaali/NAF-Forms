import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { PROJECT_COLOR_CLASS, toProjectColor } from "@/lib/project-color";
import { notFound } from "next/navigation";
import { getProjectById, listTemplates } from "@/lib/repo";
import { currentSession, canAccessOwned } from "@/lib/session";
import { FormStatusBadge, FormTypeBadge } from "@/components/FormBadges";

import { Icon } from "@/components/ui/Icon";
import AppChrome from "@/components/AppChrome";
import NewFormButton from "@/components/NewFormButton";
import FormRowActions from "@/components/FormRowActions";
import ProjectSettings from "@/components/ProjectSettings";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatCount, COUNT_FORMS } from "@/lib/naf-format";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [session, project, templates] = await Promise.all([
    currentSession(),
    getProjectById((await params).projectId),
    listTemplates(),
  ]);

  // مشروع غير موجود أو لا يملكه المستخدم → صفحة غير موجودة
  if (!project || !canAccessOwned(session, project.ownerId)) notFound();

  const isViewer = session?.role === "viewer";

  return (
    <AppChrome crumbs={[{ label: project.name }]} width="wide">
        {/* رأس الصفحة من PageHeader في السجلّ كما في «المشاريع»: إجراءاته تلتفّ
            تحت العنوان على الجوال. كان صفّاً واحداً لا يلتفّ، فتجاوز عرضَ 375
            إلى 454 ومرّر الصفحة أفقياً.

            و«مستخدم (اطّلاع)» يقرأ ولا يكتب، فلا إجراءات له: الزرّ يُخفى ولا
            يُعطَّل، فزرٌّ معطَّل بلا سبب ظاهر يُقرأ عطلاً في المنصة. */}
        <PageHeader
          title={
            <span className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`size-4 shrink-0 rounded-sm ${PROJECT_COLOR_CLASS[toProjectColor(project.color)]}`}
              />
              {project.name}
            </span>
          }
          description={project.description || undefined}
          actions={
            isViewer ? undefined : (
              <>
                <ProjectSettings
                  project={{
                    id: project.id,
                    name: project.name,
                    description: project.description,
                    color: project.color,
                  }}
                />
                <NewFormButton projectId={project.id} templates={templates} />
              </>
            )
          }
        />

        {project.forms.length === 0 ? (
          <Card className="grid place-items-center p-12 text-center text-muted-foreground">
            <Icon name="edit" className="mb-2 h-10 w-10 text-muted-foreground" />
            لا نماذج في هذا المشروع بعد. ابدأ بأول نموذج.
          </Card>
        ) : (
          <Card className="divide-y divide-border">
            {project.forms.map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/forms/${f.id}/edit`}
                      className="truncate font-bold hover:text-primary"
                    >
                      {f.title}
                    </Link>
                    <FormStatusBadge status={f.status} />
                    <FormTypeBadge type={f.type} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatCount(f._count.questions, COUNT_FORMS.question)} ·{" "}
                    {formatCount(f._count.responses, COUNT_FORMS.response)} · آخر تحديث{" "}
                    <bdi>{formatDateTime(f.updatedAt)}</bdi>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/forms/${f.id}/responses`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Icon name="chart" className="h-4 w-4" /> الردود
                  </Link>
                  <Link
                    href={`/f/${f.slug}`}
                    target="_blank"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Icon name="eye" className="h-4 w-4" /> معاينة
                  </Link>
                  <Link
                    href={`/forms/${f.id}/edit`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Icon name="edit" className="h-4 w-4" /> تعديل
                  </Link>
                  {!isViewer && <FormRowActions formId={f.id} slug={f.slug} />}
                </div>
              </div>
            ))}
          </Card>
        )}
    </AppChrome>
  );
}
