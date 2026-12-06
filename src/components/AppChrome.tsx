import type { ReactNode } from "react";
import { headers } from "next/headers";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { currentSession, isAdmin, ownerFilter } from "@/lib/session";
import { getMemberIdentity } from "@/lib/members";
import { H_APPEARANCE, H_PICTURE, H_SUB } from "@/lib/sso";
import { listProjects, listRecentForms, listTemplates } from "@/lib/repo";
import { fetchRailPlatforms } from "@/lib/naf-id";
import { parseAppearance } from "@/lib/appearance";
import ShellChrome from "./ShellChrome";
import type { Crumb, PageWidth } from "@/naf/ui/app-shell";

/* هيكل الاستبانات — الجزء الخادم.
   يقرأ الجلسة مرّة واحدة، ويجمع ما يحتاجه الهيكل: الهوية، ومظهر الحساب من
   الرمز، ومنصات الشريط من المركز، ونماذج قائمة السجلّات، والمشاريع والقوالب
   لنافذة «نموذج جديد». ثم يمرّره إلى الجزء العميل. */

export default async function AppChrome({
  crumbs = [],
  width = "default",
  children,
}: {
  crumbs?: Crumb[];
  width?: PageWidth;
  children: ReactNode;
}) {
  const session = await currentSession();

  /* «هل هو مسؤول؟» من `session.role` — ما حقنه الوسيط من `members`، أي ما
     يُحكَم به فعلًا — لا من جدول `User` القديم. */
  const admin = isAdmin(session);

  // الاسم من صفّ العضو في المركز، ومفتاحه `sub` من الترويسة لا المعرّف المحلي.
  const h = await headers();
  const sub = h.get(H_SUB) ?? "";
  const identity = sub ? await getMemberIdentity(sub) : { name: null, email: null };

  // مظهر الحساب كما في الرمز الموقّع، قبل أول رسم (docs/naf-appearance.md).
  let appearanceClaim: unknown = null;
  try {
    const raw = h.get(H_APPEARANCE);
    appearanceClaim = raw ? JSON.parse(decodeURIComponent(raw)) : null;
  } catch {
    appearanceClaim = null;
  }
  // تحليلٌ في الخادم من `@/lib/appearance` — بلا "use client" (naf-ui#100)،
  // فلا يرمي Next الخطأ الذي أسقط كل صفحة بعد الدخول قبل #41.
  const appearance = appearanceClaim ? parseAppearance(appearanceClaim) : null;

  // صورة العضو من الرمز، أو null حين لا صورة له.
  let picture: string | null = null;
  try {
    const raw = h.get(H_PICTURE);
    picture = raw ? decodeURIComponent(raw) : null;
  } catch {
    picture = null;
  }

  const owner = ownerFilter(session);
  const [center, platforms, recent, projects, templates] = await Promise.all([
    centerUrl(),
    fetchRailPlatforms(sub),
    listRecentForms(owner),
    listProjects(owner),
    listTemplates(),
  ]);

  return (
    <ShellChrome
      crumbs={crumbs}
      width={width}
      isAdmin={admin}
      canCreate={session?.role !== "viewer"}
      name={identity.name}
      email={identity.email ?? undefined}
      picture={picture}
      center={center}
      platforms={platforms}
      appearance={appearance}
      recentForms={recent}
      projects={projects.map((p) => ({ id: p.id, name: p.name }))}
      templates={templates.map((t) => ({
        id: t.id,
        title: t.title,
        type: t.type,
        description: t.description,
      }))}
    >
      {children}
    </ShellChrome>
  );
}

/** شبكة المنصات في المركز — من `AUTH_ISSUER`. غيابه يعني ألّا تُعرض «كل المنصات». */
async function centerUrl(): Promise<string | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const issuer = (env as { AUTH_ISSUER?: string }).AUTH_ISSUER;
    return issuer ? `${issuer.replace(/\/+$/, "")}/` : null;
  } catch {
    return null;
  }
}
