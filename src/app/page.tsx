import Link from "next/link";
import { PROJECT_COLOR_CLASS, toProjectColor } from "@/lib/project-color";
import { listProjects } from "@/lib/repo";
import { currentSession, ownerFilter } from "@/lib/session";
import { FolderKanban } from "lucide-react";

import { formatDateTime, formatCount, COUNT_FORMS } from "@/lib/naf-format";
import AppChrome from "@/components/AppChrome";
import CreateProjectButton from "@/components/CreateProjectButton";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // المسؤول يرى كل المشاريع، والعضو يرى مشاريعه فقط
  const session = await currentSession();
  const owner = ownerFilter(session);
  const projects = await listProjects(owner);

  return (
    <AppChrome width="wide">
        {/* «المشاريع» قسمٌ في لوحة الأقسام وهذه صفحته. حُذفت بطاقة الترحيب الداكنة
            وأرقامها الثلاثة (naf-terms «الاستبانات — قرارات المنصة»)، وانتقلت
            القوالب إلى قسمها «القوالب». و«مستخدم (اطّلاع)» لا يرى زرّ الإنشاء:
            الوسيط يردّه بـ٤٠٣، وزرٌّ معطَّل بلا سبب يُقرأ عطلاً. */}
        <section className="flex flex-col gap-6">
          <PageHeader
            title="المشاريع"
            actions={session?.role !== "viewer" ? <CreateProjectButton /> : undefined}
          />
          {projects.length === 0 ? (
            <Card className="grid place-items-center p-12 text-center text-muted-foreground">
              <FolderKanban size={40} aria-hidden="true" className="mb-2 text-muted-foreground" />
              لم تُنشئ أي مشروع بعد. ابدأ بأول مشروع.
            </Card>
          ) : (
            <div className="grid gap-4 @workspace-grid:grid-cols-2 @workspace-columns:grid-cols-3">
              {projects.map((p) => (
                <Link key={p.id} href={`/projects/${p.id}`} className="group block">
                  <Card className="p-5 transition hover:shadow-md">
                  <div className="mb-3 flex items-center gap-3">
                    <span
                      className={`h-10 w-10 rounded-md ${PROJECT_COLOR_CLASS[toProjectColor(p.color)]}`}
                    />
                    <div>
                      <h3 className="font-bold group-hover:text-primary">
                        {p.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {formatCount(p._count.forms, COUNT_FORMS.form)}
                      </p>
                    </div>
                  </div>
                  {p.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {p.description}
                    </p>
                  )}
                    <p className="mt-3 text-xs text-muted-foreground">
                      آخر تعديل: <bdi>{formatDateTime(p.updatedAt)}</bdi>
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

    </AppChrome>
  );
}
