"use client";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";
import {
  // §١ عالية الثقة — معناها مسجَّل نصًّا في naf-icons.md
  Search,
  SearchX,
  Pencil,
  Trash2,
  Save,
  Copy,
  Download,
  Printer,
  X,
  EllipsisVertical,
  ExternalLink,
  RefreshCw,
  Paperclip,
  Calendar,
  Settings,
  Bell,
  ChevronDown,
  CircleCheck,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Table2,
  Rows3,
  DoorClosed,
  FilePen,
  CirclePercent,
  Timer,
  Send,
  ArrowUp,
  ArrowDown,
  Medal,
  // §٢ متوسطة الثقة — المعنى واضح والمقابل اجتهاد بين خيارين
  Mail,
  Eye,
  EyeOff,
  Star,
  Asterisk,
  GripVertical,
  ChartColumn,
  Link as LinkIcon,
  Image as ImageIcon,
  Signature,
  MapPin,
  // أنواع الأسئلة — جدول «الاستبانات — خاصة بناف» في naf-icons.md
  TextCursorInput,
  CalendarDays,
  Clock4,
  SquareChevronDown,
  RulerDimensionLine,
  Grid2x2,
  Upload,
  MoveHorizontal,
  ArrowDownUp,
  GalleryThumbnails,
  CircleCheckBig,
  Heading2,
  Video,
  // §٣ منخفضة الثقة — لا مقابل في naf-icons.md، مطبَّقة مؤقتًا وتحتاج تسجيلًا
  Pilcrow,
  Phone,
  Hash,
  CircleDot,
  SquareCheck,
  SeparatorHorizontal,
  MapPinHouse,
  TrendingUp,
  Plug,
  LayoutTemplate,
  Palette,
  Share2,
  Undo2,
  Redo2,
  Check,
  TriangleAlert,
  GitBranch,
  Square,
  type LucideIcon,
} from "lucide-react";

/**
 * أيقونات الواجهة — من Lucide حصرًا (القاعدة ٣).
 *
 * حلّ هذا الملف مجموعةَ ٦١ أيقونة SVG محلية كانت تُعرض عبر
 * dangerouslySetInnerHTML. الأسماء المحلية باقية كمفاتيح حتى لا تتغيّر
 * مواضع النداء الأربعة عشر، والقيم صارت مكوّنات Lucide.
 *
 * درجة الثقة في كل مطابقة مُوثَّقة في audit/icons-mapping.md. مجموعة §٣
 * مطبَّقة مؤقتًا: معانيها (أنواع حقول النماذج) غائبة عن naf-icons.md،
 * وتحتاج تسجيلًا في السجلّ قبل اعتمادها في منصة أخرى.
 */
const ICONS: Record<string, LucideIcon> = {
  // ===== إجراءات =====
  search: Search,
  "search-x": SearchX, // الصفحة غير موجودة (404) — naf-icons «الصفحة غير موجودة»
  edit: Pencil,
  trash: Trash2,
  save: Save,
  copy: Copy,
  download: Download,
  printer: Printer,
  x: X,
  more: EllipsisVertical,
  "external-link": ExternalLink,
  refresh: RefreshCw,
  undo: Undo2,
  redo: Redo2,
  check: Check,

  // ===== تنقّل =====
  "arrow-right": ArrowRight, // رجوع
  "arrow-left": ArrowLeft, // التالي
  "chevron-down": ChevronDown,

  // ===== حالات =====
  "check-circle": CircleCheck,
  alert: TriangleAlert, // «تحذير» مسجَّلة في naf-icons.md

  // ===== كيانات وأدوات =====
  gear: Settings,
  bell: Bell,
  mail: Mail,
  eye: Eye,
  "eye-off": EyeOff,
  star: Star, // نجمة تقييم فقط
  asterisk: Asterisk, // علامة الحقل الإلزامي — شكل النجمة * نفسه
  template: LayoutTemplate, // حفظ كقالب
  grip: GripVertical,
  chart: ChartColumn,
  link: LinkIcon,
  image: ImageIcon,
  pen: Signature, // خطّ يد لا قلم متجهات: الحقل توقيع مكتوب
  // ليست BadgeCheck: شكلها دائرة بعلامة صح، فتلتبس بـ CircleCheck («نشر»)
  // في شاشة البنّاء نفسها. لوح بعلامة صح = إقرار على مستند، شكل مميّز.
  certificate: Medal, // شهادة إتمام — naf-icons «المحرّر والمشاركة والنتائج»
  "map-pin": MapPin,
  paperclip: Paperclip,
  calendar: Calendar,
  "trend-up": TrendingUp,
  plug: Plug, // التكاملات الخارجية
  palette: Palette,
  share: Share2, // النشر والمشاركة
  branch: GitBranch,

  // ===== أنواع حقول النماذج (§٣ — تحتاج تسجيلًا) =====
  paragraph: Pilcrow,
  phone: Phone,
  hash: Hash,
  radio: CircleDot,
  checkbox: SquareCheck,
  "page-break": SeparatorHorizontal, // فاصل بطاقة: خطّ فاصل لا صفوف
  home: MapPinHouse, // ليست House: المسجَّلة تعني «الرئيسية» — معنى مختلف
  /* أنواع الأسئلة بمفاتيح خاصة بها (q-…): بعض أيقوناتها تشترك في الاسم مع معانٍ
     أخرى في الواجهة (الساعة لوقت الإرسال، والمشبك للمرفق)، فلا تُبدَّل تلك. */
  "q-short-text": TextCursorInput,
  "q-date": CalendarDays,
  "q-time": Clock4,
  "q-dropdown": SquareChevronDown,
  "q-scale": RulerDimensionLine,
  "q-grid": Grid2x2,
  "q-file": Upload,
  "q-slider": MoveHorizontal,
  "q-ranking": ArrowDownUp,
  "q-image-choice": GalleryThumbnails,
  "q-consent": CircleCheckBig,
  "q-section": Heading2,
  "q-image": ImageIcon,
  "q-video": Video,
  // نقل سؤال أو خيار — «نقل لأعلى» و«نقل لأسفل» في naf-icons، لا Chevron.
  "arrow-up": ArrowUp,
  "arrow-down": ArrowDown,
  // naf-icons «المحرّر والمشاركة والنتائج» و«الاستبانات — خاصة بناف».
  "questions-tab": Rows3,
  "timer": Timer,
  "completion": CirclePercent,
  "crosstab": Table2,
  "password": KeyRound,
  "status-closed": DoorClosed,
  "status-published": Send,
  "status-draft": FilePen,
  "access": ShieldCheck, // قسم «الوصول والخصوصية» — naf-icons «المحرّر والمشاركة والنتائج»
};

/**
 * القلب وفق «قواعد القلب» في naf-icons.md. المجموعتان تختلفان في اتجاه
 * القلب لأن الخريطة تسجّل أسماءها من مرجعين مختلفين:
 *
 * - `MIRROR_IN_RTL`: أسماء Lucide بصورتها الأصلية (اتجاهها LTR)، فتُقلب في
 *   RTL. مثال: LogOut سهمها يخرج يمينًا، والخروج في العربية يتجه يسارًا.
 *
 * - `MIRROR_IN_LTR`: الخريطة تسجّل «رجوع» بـ ArrowRight و«التالي» بـ
 *   ArrowLeft — وهما بهذا الاتجاه صحيحتان في RTL أصلًا (الرجوع يمينًا
 *   والتقدّم يسارًا)، أي أن الاسم المسجَّل هو الصورة المقلوبة سلفًا. فتحتاج
 *   القلب في LTR لا في RTL.
 *
 * المنصة كلها RTL اليوم، لكن ضبط الاتجاهين يمنع خطأً صامتًا لو عُرضت
 * صفحة بـ dir="ltr" لاحقًا.
 *
 * لا تُقلب: الشيفرون الرأسي والساعة وعلامة الصح والبحث والمستخدم والخرائط
 * والصور والشعار — مستثناة صراحةً في الخريطة.
 *
 * `external-link` غير مذكورة في أي من قائمتَي القلب — تُركت بلا قلب
 * بانتظار قرار يُسجَّل في السجلّ.
 */
const MIRROR_IN_RTL = new Set(["logout", "undo", "redo"]);
const MIRROR_IN_LTR = new Set(["arrow-right", "arrow-left"]);

export function Icon({
  name,
  className = "",
}: {
  name: string;
  className?: string;
}) {
  const Cmp = ICONS[name] ?? Square;
  const mirror = MIRROR_IN_RTL.has(name)
    ? " rtl:-scale-x-100"
    : MIRROR_IN_LTR.has(name)
    ? " ltr:-scale-x-100"
    : "";
  return <Cmp className={`${className}${mirror}`} aria-hidden />;
}

// خريطة نوع الحقل → اسم الأيقونة. كل نوعٍ بأيقونته المسجّلة في naf-icons.md
// «الاستبانات — خاصة بناف»؛ ونوعٌ يُضاف يُسجَّل هناك أولاً.
const FIELD_ICON: Record<string, string> = {
  SHORT_TEXT: "q-short-text",
  PARAGRAPH: "paragraph",
  PHONE: "phone",
  EMAIL: "mail",
  NUMBER: "hash",
  DATE: "q-date",
  TIME: "q-time",
  MULTIPLE_CHOICE: "radio",
  CHECKBOXES: "checkbox",
  DROPDOWN: "q-dropdown",
  LINEAR_SCALE: "q-scale",
  GRID: "q-grid",
  RATING: "star",
  LOCATION: "map-pin",
  ADDRESS: "home",
  FILE: "q-file",
  SLIDER: "q-slider",
  RANKING: "q-ranking",
  IMAGE_CHOICE: "q-image-choice",
  SIGNATURE: "pen",
  CONSENT: "q-consent",
  HIDDEN: "eye-off",
  SECTION: "q-section",
  IMAGE: "q-image",
  VIDEO: "q-video",
  PAGE_BREAK: "page-break",
};

export function fieldIcon(type: string): string {
  return FIELD_ICON[type] || "square";
}

/* تلميح زرّ الأيقونة — من `tooltip` في السجلّ (naf-ui). يظهر بالتحويم والتركيز،
   ويُغلق بـ Esc، ويبقى داخل الشاشة. والاسم يبقى في `aria-label` الزرّ نفسه. */
export function IconTip({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className={cn("inline-flex", className)}>{children}</span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
