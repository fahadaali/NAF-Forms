"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ClipboardPenLine,
  FileQuestionMark,
  FolderKanban,
  IdCard,
  LayoutTemplate,
  Plus,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  AppShell,
  AppMain,
  AppHeader,
  HeaderStart,
  HeaderEnd,
  AppContent,
  Rail,
  RailItem,
  ShellBackdrop,
  MenuButton,
  PanelToggle,
  AccountMenu,
  Breadcrumbs,
  Page,
  useShell,
  type Crumb,
  type PageWidth,
  type RailPlatform,
} from "@/naf/ui/app-shell";
import { SectionPanel, type PanelItem } from "@/naf/ui/section-panel";
import { PanelRecord, PanelRecordList } from "@/naf/ui/panel-records";
import {
  applyAppearance,
  parseAppearance,
  readCachedAppearance,
  type AppearancePrefs,
} from "@/naf/ui/appearance-settings";
import type { ThemeChoice } from "@/naf/ui/theme-toggle";
import { NafLogo } from "@/components/ui/naf-logo";
import NewFormButton from "@/components/NewFormButton";
import { formatDayHeading, formatTime } from "@/lib/naf-format";

/* الجزء العميل من هيكل الاستبانات — الهيكل الثلاثي في ناف 2.0:
   شريط المنصات (Rail)، ولوحة الأقسام (SectionPanel)، ومساحة العمل.

   اللوحة تُركَّب من SectionPanel ولا تُبنى من قطعها، ومحتواها من naf-terms
   «الاستبانات — قرارات المنصة»: الرأس «الاستبانات»، والإجراء «نموذج جديد»،
   والقسمان «المشاريع» و«القوالب»، وقائمة «النماذج» وبحثها، و«النظام» للمسؤول.
   ولا زرّ إشعارات: المنصة ليس فيها إشعارات. */

/** معرّف المنصة في المركز — هو `PLATFORM_ID` و`aud` في الرمز. */
const PLATFORM_ID = "NAF-Forms";

/** أيقونة نوع النموذج — naf-icons.md «الاستبانات — خاصة بناف». */
const FORM_TYPE_ICON: Record<string, LucideIcon> = {
  SURVEY: ClipboardPenLine,
  EXAM: FileQuestionMark,
  JOB: IdCard,
};

export interface RecentForm {
  id: string;
  title: string;
  type: string;
  updatedAt: string;
}

interface Template {
  id: string;
  title: string;
  type: string;
  description: string;
}

/** يغلق الدرج عند الانتقال — وإلا بقي مفتوحاً فوق الشاشة الجديدة. */
function CloseDrawerOnNavigate() {
  const { setOpen } = useShell();
  const pathname = usePathname();
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);
  return null;
}

/** المظهر من الحساب: يُطبَّق عند التركيب، ويُعاد قراءته عند العودة إلى الصفحة. */
function useAccountAppearance(initial: AppearancePrefs | null) {
  const [prefs, setPrefs] = useState<AppearancePrefs | null>(initial);

  useEffect(() => {
    const start = initial ?? readCachedAppearance();
    applyAppearance(start);
    /* ما في ذاكرة المتصفح لا يُقرأ في الخادم، فلا يصلح مهيّئاً للحالة دون
       اختلافٍ في الترطيب. يُكتب هنا مرّة عند التركيب. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(start);

    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/appearance", { cache: "no-store" });
        if (!res.ok) return;
        const next = parseAppearance(await res.json());
        applyAppearance(next);
        setPrefs(next);
      } catch {
        // تعذّر الحساب — يبقى ما في الصفحة.
      }
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
    // يُطبَّق مرّة عند التركيب؛ ما يأتي بعده من الحساب لا من الخاصية.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // يُطبَّق فوراً ثم يُكتب: لا ينتظر القارئ الشبكة ليرى ما اختاره.
  function changeTheme(theme: ThemeChoice) {
    const next = { ...(prefs ?? readCachedAppearance()), theme };
    applyAppearance(next);
    setPrefs(next);
    void fetch("/api/appearance", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme }),
    }).catch(() => {
      // إن فشلت الكتابة يبقى الوضع في هذه الصفحة، والقراءة التالية تعيد ما في الحساب.
    });
  }

  return { theme: prefs?.theme, changeTheme };
}

function Body(props: ShellChromeProps) {
  const {
    crumbs = [],
    width = "default",
    isAdmin,
    canCreate,
    name,
    email,
    center,
    platforms,
    appearanceClaim,
    recentForms,
    projects,
    templates,
    children,
  } = props;
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [appearance] = useState(() => (appearanceClaim ? parseAppearance(appearanceClaim) : null));
  const { theme, changeTheme } = useAccountAppearance(appearance);

  // تنقّلٌ كامل بالمتصفح لا router.push: بعد الخروج يحوّل الوسيط إلى أصل
  // المركز، وfetch لا يتبع تحويلةً إلى أصل آخر. والوجهة يقولها الخادم.
  async function logout() {
    let next = "/";
    try {
      const res = await fetch("/api/logout", { method: "POST" });
      const data = (await res.json().catch(() => null)) as { next?: unknown } | null;
      if (typeof data?.next === "string" && data.next) next = data.next;
    } catch {
      // تعذّر النداء: الوجهة تبقى الجذر، والوسيط يردّه إلى الباب.
    }
    window.location.href = next;
  }

  const sections: PanelItem[] = [
    {
      key: "projects",
      label: "المشاريع",
      icon: FolderKanban,
      href: "/",
      active: pathname === "/" || pathname.startsWith("/projects"),
    },
    {
      key: "templates",
      label: "القوالب",
      icon: LayoutTemplate,
      href: "/templates",
      active: pathname.startsWith("/templates"),
    },
  ];

  const system: PanelItem[] = isAdmin
    ? [
        {
          key: "members",
          label: "الفريق والصلاحيات",
          icon: ShieldCheck,
          href: "/members",
          active: pathname.startsWith("/members"),
        },
        {
          key: "settings",
          label: "الإعدادات",
          icon: Settings,
          href: "/settings",
          active: pathname.startsWith("/settings"),
        },
      ]
    : [];

  // قائمة «النماذج» بأيامها، مرشّحةً بحقل البحث فوقها.
  const groups = useMemo(() => {
    const q = query.trim();
    const shown = q ? recentForms.filter((f) => f.title.includes(q)) : recentForms;
    const headings = [...new Set(shown.map((f) => formatDayHeading(f.updatedAt)))];
    return headings.map((heading) => ({
      heading,
      items: shown
        .filter((f) => formatDayHeading(f.updatedAt) === heading)
        .map((f) => (
          <PanelRecord
            key={f.id}
            icon={FORM_TYPE_ICON[f.type] ?? ClipboardPenLine}
            title={f.title}
            meta={formatTime(f.updatedAt)}
            href={`/forms/${f.id}/edit`}
            active={pathname.startsWith(`/forms/${f.id}`)}
          />
        )),
    }));
  }, [query, recentForms, pathname]);

  return (
    <>
      <CloseDrawerOnNavigate />
      <ShellBackdrop />

      <Rail
        homeHref={center}
        platforms={platforms}
        currentId={PLATFORM_ID}
        mark={<NafLogo variant="mark" onSurface="deep" className="h-8" />}
      >
        {isAdmin ? (
          <RailItem
            href="/settings"
            label="الإعدادات"
            current={pathname.startsWith("/settings")}
            icon={<Settings size={24} aria-hidden="true" />}
          />
        ) : null}
      </Rail>

      <SectionPanel
        title="الاستبانات"
        primaryAction={
          canCreate ? { label: "نموذج جديد", icon: Plus, onClick: () => setNewOpen(true) } : undefined
        }
        search={{ value: query, onValueChange: setQuery, placeholder: "البحث في النماذج" }}
        sections={sections}
        groups={{ system }}
        records={{
          label: "النماذج",
          children: (
            <PanelRecordList
              groups={groups}
              empty={
                query.trim()
                  ? "لا نتائج مطابقة لبحثك. جرّب كلمات أخرى."
                  : "لم تُنشئ أي نموذج بعد. ابدأ بأول نموذج."
              }
            />
          ),
        }}
        renderLink={(item, linkProps) => <Link href={item.href ?? "/"} {...linkProps} />}
      />

      <AppMain>
        <AppHeader>
          <HeaderStart>
            <MenuButton />
            <PanelToggle />
            <Breadcrumbs items={crumbs} />
          </HeaderStart>
          <HeaderEnd>
            <AccountMenu
              name={name}
              email={email}
              theme={theme}
              onThemeChange={changeTheme}
              onLogout={logout}
            />
          </HeaderEnd>
        </AppHeader>

        <AppContent>
          <Page width={width}>{children}</Page>
        </AppContent>
      </AppMain>

      {canCreate ? (
        <NewFormButton
          projects={projects}
          templates={templates}
          open={newOpen}
          onOpenChange={setNewOpen}
          hideTrigger
        />
      ) : null}
    </>
  );
}

interface ShellChromeProps {
  crumbs?: Crumb[];
  width?: PageWidth;
  isAdmin: boolean;
  canCreate: boolean;
  /** يُمرَّر كما هو ولو كان فارغاً — البديل في المكوّن المسجَّل. */
  name?: string | null;
  email?: string;
  /** شبكة المنصات في المركز. فارغةٌ تعني ألّا تُعرض «كل المنصات». */
  center?: string | null;
  platforms: RailPlatform[];
  /** ادّعاء `appearance` من الرمز كما هو — يُحلَّل هنا لا في الخادم. */
  appearanceClaim: unknown;
  recentForms: RecentForm[];
  projects: { id: string; name: string }[];
  templates: Template[];
  children: ReactNode;
}

export default function ShellChrome(props: ShellChromeProps) {
  return (
    <AppShell>
      <Body {...props} />
    </AppShell>
  );
}
