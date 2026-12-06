// سجل أنواع الأسئلة (حقول البيانات) المدعومة في النظام.
// يُستخدم في بنّاء النموذج وفي صفحة التقديم ولوحة الردود.

export type FieldTypeId =
  | "SHORT_TEXT"
  | "PARAGRAPH"
  | "PHONE"
  | "EMAIL"
  | "NUMBER"
  | "DATE"
  | "MULTIPLE_CHOICE"
  | "CHECKBOXES"
  | "DROPDOWN"
  | "LINEAR_SCALE"
  | "GRID"
  | "RATING"
  | "LOCATION"
  | "ADDRESS"
  | "FILE"
  | "TIME"
  | "SLIDER"
  | "RANKING"
  | "IMAGE_CHOICE"
  | "SIGNATURE"
  | "CONSENT"
  | "HIDDEN"
  | "SECTION"
  | "IMAGE"
  | "VIDEO"
  | "PAGE_BREAK";

export interface FieldTypeDef {
  id: FieldTypeId;
  label: string; // الاسم بالعربية
  hint: string; // وصف مختصر
  group: "text" | "choice" | "scale" | "special" | "layout";
  // إعدادات افتراضية عند إضافة السؤال
  defaultConfig: Record<string, unknown>;
  // هل يمكن أن يكون له إجابة صحيحة (للاختبارات)؟
  gradable: boolean;
}

export const FIELD_TYPES: FieldTypeDef[] = [
  {
    id: "SHORT_TEXT",
    label: "نص قصير",
    hint: "إجابة من سطر واحد",
    group: "text",
    defaultConfig: { placeholder: "" },
    gradable: true,
  },
  {
    id: "PARAGRAPH",
    label: "نص طويل",
    hint: "إجابة نصية طويلة",
    group: "text",
    defaultConfig: { placeholder: "" },
    gradable: false,
  },
  {
    id: "PHONE",
    label: "رقم الجوال",
    hint: "رقم جوال يُتحقَّق من صيغته",
    group: "text",
    defaultConfig: { placeholder: "05xxxxxxxx", pattern: "phone" },
    gradable: false,
  },
  {
    id: "EMAIL",
    label: "البريد الإلكتروني",
    hint: "عنوان بريد إلكتروني",
    group: "text",
    defaultConfig: { placeholder: "name@example.com" },
    gradable: false,
  },
  {
    id: "NUMBER",
    label: "رقم",
    hint: "قيمة رقمية",
    group: "text",
    defaultConfig: { min: null, max: null },
    gradable: true,
  },
  {
    id: "DATE",
    label: "تاريخ",
    hint: "اختيار تاريخ",
    group: "text",
    defaultConfig: {},
    gradable: false,
  },
  {
    id: "MULTIPLE_CHOICE",
    label: "اختيار واحد",
    hint: "إجابة واحدة من عدة خيارات",
    group: "choice",
    defaultConfig: { options: ["الخيار 1", "الخيار 2"], allowOther: false },
    gradable: true,
  },
  {
    id: "CHECKBOXES",
    label: "اختيار متعدد",
    hint: "إجابة أو أكثر من عدة خيارات",
    group: "choice",
    defaultConfig: { options: ["الخيار 1", "الخيار 2"], allowOther: false },
    gradable: true,
  },
  {
    id: "DROPDOWN",
    label: "قائمة منسدلة",
    hint: "اختيار من قائمة",
    group: "choice",
    defaultConfig: { options: ["الخيار 1", "الخيار 2"] },
    gradable: true,
  },
  {
    id: "LINEAR_SCALE",
    label: "مقياس خطي",
    hint: "تقييم على مقياس رقمي",
    group: "scale",
    defaultConfig: { min: 1, max: 5, minLabel: "غير موافق", maxLabel: "موافق" },
    gradable: false,
  },
  {
    id: "GRID",
    label: "شبكة اختيارات",
    hint: "شبكة صفوف وأعمدة",
    group: "scale",
    defaultConfig: {
      rows: ["العنصر 1", "العنصر 2"],
      cols: ["ضعيف", "متوسط", "ممتاز"],
      multi: false,
    },
    gradable: false,
  },
  {
    id: "RATING",
    label: "تقييم",
    hint: "تقييم من 5 نجوم",
    group: "scale",
    defaultConfig: { max: 5, icon: "star" },
    gradable: false,
  },
  {
    id: "LOCATION",
    label: "موقع على الخريطة",
    hint: "تحديد موقع على الخريطة",
    group: "special",
    defaultConfig: { lat: 24.7136, lng: 46.6753, zoom: 5 },
    gradable: false,
  },
  {
    id: "ADDRESS",
    label: "العنوان",
    hint: "حقول عنوان تفصيلية",
    group: "special",
    defaultConfig: {
      fields: ["المدينة", "الحي", "الشارع", "الرمز البريدي", "تفاصيل إضافية"],
    },
    gradable: false,
  },
  {
    id: "FILE",
    label: "رفع ملف",
    hint: "رفع سيرة ذاتية أو مرفق",
    group: "special",
    defaultConfig: { accept: ".pdf,.doc,.docx,.png,.jpg", maxSizeMB: 10 },
    gradable: false,
  },
  {
    id: "TIME",
    label: "وقت",
    hint: "اختيار وقت بالساعة والدقيقة",
    group: "text",
    defaultConfig: {},
    gradable: false,
  },
  {
    id: "SLIDER",
    label: "شريط قيمة",
    hint: "قيمة رقمية بسحب المؤشر",
    group: "scale",
    defaultConfig: { min: 0, max: 100, step: 5 },
    gradable: false,
  },
  {
    id: "RANKING",
    label: "ترتيب",
    hint: "ترتيب الخيارات حسب الأفضلية",
    group: "choice",
    defaultConfig: { options: ["العنصر 1", "العنصر 2", "العنصر 3"] },
    gradable: false,
  },
  {
    id: "IMAGE_CHOICE",
    label: "اختيار بالصور",
    hint: "اختيار من بطاقات مصوّرة",
    group: "choice",
    defaultConfig: {
      options: [
        { label: "الخيار 1", url: "" },
        { label: "الخيار 2", url: "" },
      ],
    },
    gradable: true,
  },
  {
    id: "SIGNATURE",
    label: "توقيع",
    hint: "رسم التوقيع باليد",
    group: "special",
    defaultConfig: {},
    gradable: false,
  },
  {
    id: "CONSENT",
    label: "موافقة",
    hint: "الموافقة على الشروط أو الإقرار",
    group: "choice",
    defaultConfig: {
      statement: "أوافق على الشروط والأحكام",
      linkLabel: "",
      linkUrl: "",
    },
    gradable: false,
  },
  {
    id: "HIDDEN",
    label: "حقل مخفي",
    hint: "يُسجَّل دون أن يظهر، لالتقاط المصدر أو رقم مرجعي من الرابط",
    group: "special",
    defaultConfig: { paramName: "source", defaultValue: "" },
    gradable: false,
  },
  {
    id: "SECTION",
    label: "عنوان ونص",
    hint: "عنوان أو نص توضيحي بين الأسئلة",
    group: "layout",
    defaultConfig: {},
    gradable: false,
  },
  {
    id: "IMAGE",
    label: "صورة",
    hint: "صورة تُعرض بين الأسئلة، بلا إجابة",
    group: "layout",
    defaultConfig: { url: "", caption: "" },
    gradable: false,
  },
  {
    id: "VIDEO",
    label: "فيديو",
    hint: "فيديو أو مقطع يوتيوب يُعرض بين الأسئلة، بلا إجابة",
    group: "layout",
    defaultConfig: { url: "", youtubeUrl: "", caption: "" },
    gradable: false,
  },
  {
    id: "PAGE_BREAK",
    label: "فاصل صفحة",
    hint: "يبدأ صفحة جديدة، لعرض عدة أسئلة معاً في صفحة",
    group: "layout",
    defaultConfig: {},
    gradable: false,
  },
];

export const FIELD_TYPE_MAP: Record<string, FieldTypeDef> = Object.fromEntries(
  FIELD_TYPES.map((f) => [f.id, f])
);

export const FIELD_GROUPS: { id: FieldTypeDef["group"]; label: string }[] = [
  { id: "text", label: "إدخال نصي" },
  { id: "choice", label: "اختيار" },
  { id: "scale", label: "مقاييس" },
  { id: "special", label: "حقول خاصة" },
  { id: "layout", label: "عرض" },
];

export function fieldType(id: string): FieldTypeDef | undefined {
  return FIELD_TYPE_MAP[id];
}

// أنواع العناصر التي لا تُحسب كإجابة فعلية (عناوين/نصوص/وسائط عرض)
export const NON_INPUT_TYPES: FieldTypeId[] = [
  "SECTION",
  "IMAGE",
  "VIDEO",
  "PAGE_BREAK",
];

// حقول تُسجَّل قيمتها لكنها لا تُعرض للمستفيد (تُملأ من الرابط أو بقيمة افتراضية)
export const HIDDEN_FIELD_TYPES: FieldTypeId[] = ["HIDDEN"];

export const FORM_TYPE_LABELS: Record<string, string> = {
  SURVEY: "استبانة",
  EXAM: "اختبار",
  JOB: "تقديم وظيفي",
};

export const FORM_STATUS_LABELS: Record<string, string> = {
  DRAFT: "مسودة",
  PUBLISHED: "منشور",
  CLOSED: "مغلق",
};

// أصناف الألوان المميّزة للأنواع والحالات
export const FORM_TYPE_CHIP: Record<string, string> = {
  SURVEY: "chip-survey",
  EXAM: "chip-exam",
  JOB: "chip-job",
};

export const FORM_STATUS_CHIP: Record<string, string> = {
  DRAFT: "chip-draft",
  PUBLISHED: "chip-published",
  CLOSED: "chip-closed",
};

// ===== حرّاس القيم =====
// النوع والحالة يصلان من العميل في `PATCH /api/forms/:id`. بلا حارس تُكتب
// أي سلسلة في العمود، فتظهر في الشاشات بوسم فارغ لأن جدول المسمّيات لا
// يعرفها — ويُردّ التقديم لأن `submit` يقارن بـ`PUBLISHED` حرفيًا.
export const FORM_TYPES = ["SURVEY", "EXAM", "JOB"] as const;
export const FORM_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;

export function isFormType(v: unknown): v is (typeof FORM_TYPES)[number] {
  return typeof v === "string" && (FORM_TYPES as readonly string[]).includes(v);
}
export function isFormStatus(v: unknown): v is (typeof FORM_STATUSES)[number] {
  return typeof v === "string" && (FORM_STATUSES as readonly string[]).includes(v);
}
