/* لون المشروع مفتاحٌ من ‎chart-1‎ إلى ‎chart-5‎، لا قيمة hex.

   القرار في naf-terms «الاستبانات — قرارات المنصة»: يُخزَّن المفتاح وحده،
   والافتراضي ‎chart-1‎. والقيم القديمة (hex من ‎<input type="color">‎) تُحوَّل
   إلى أقرب درجة، وما لا يقرب أياً منها يأخذ ‎chart-1‎. اللون تمييزٌ زخرفيّ
   بين المشاريع لا يحمل معنى، ويُرسم بصنف الرمز لا بقيمة.

   التحويل يقع عند القراءة وعند الكتابة معاً: الصفوف القديمة تُعرض بأقرب
   مفتاح دون ترحيل للقاعدة، وكل كتابة جديدة تخزّن المفتاح. */

export const PROJECT_COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const;

export type ProjectColor = (typeof PROJECT_COLORS)[number];

export const DEFAULT_PROJECT_COLOR: ProjectColor = "chart-1";

/** أصناف ثابتة النصّ — لا تُبنى بالقالب، فيراها مسح Tailwind. */
export const PROJECT_COLOR_CLASS: Record<ProjectColor, string> = {
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
  "chart-5": "bg-chart-5",
};

/* درجات ‎--chart-n‎ في naf-theme v2.22.0. تُقرأ الدرجة وحدها: الإضاءة والتشبّع
   متقاربان في الخمسة، والذي يفرّق بينها هو الدرجة. */
const CHART_HUES: Record<ProjectColor, number> = {
  "chart-1": 80,
  "chart-2": 240,
  "chart-3": 155,
  "chart-4": 300,
  "chart-5": 20,
};

/** ما دون هذا التشبّع رماديٌّ لا درجة له، فيأخذ الافتراضي. الرماديّ المائل
    إلى الزرقة (slate-500 ‎#64748b‎ تشبّعه 0.041) رماديٌّ لا أزرق. */
const MIN_CHROMA = 0.05;

/** أبعد فرق درجة يُعدّ «قريباً». نصف المسافة بين أقرب درجتين (80 و20 = 60). */
const MAX_HUE_DISTANCE = 30;

export function isProjectColor(value: unknown): value is ProjectColor {
  return typeof value === "string" && (PROJECT_COLORS as readonly string[]).includes(value);
}

/** القيمة المخزّنة (مفتاحٌ أو hex قديم أو فراغ) إلى مفتاحٍ صالح. */
export function toProjectColor(value: unknown): ProjectColor {
  if (isProjectColor(value)) return value;
  if (typeof value !== "string") return DEFAULT_PROJECT_COLOR;
  const lch = hexToOklch(value);
  if (!lch || lch.c < MIN_CHROMA) return DEFAULT_PROJECT_COLOR;

  let best: ProjectColor = DEFAULT_PROJECT_COLOR;
  let bestDistance = Infinity;
  for (const key of PROJECT_COLORS) {
    const d = Math.abs(lch.h - CHART_HUES[key]);
    const distance = Math.min(d, 360 - d);
    if (distance < bestDistance) {
      best = key;
      bestDistance = distance;
    }
  }
  return bestDistance <= MAX_HUE_DISTANCE ? best : DEFAULT_PROJECT_COLOR;
}

/** ‎#rrggbb‎ إلى OKLCH (الإضاءة والتشبّع والدرجة). غير ذلك يُرجع null. */
function hexToOklch(hex: string): { l: number; c: number; h: number } | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return null;
  const lin = (v: string) => {
    const x = parseInt(v, 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [lin(m[1]), lin(m[2]), lin(m[3])];
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

/** أسماء الدرجات لقارئ الشاشة — naf-terms «الاستبانات — قرارات المنصة».
    الدرجة واحدةٌ في الوضعين والإضاءة وحدها تختلف، فالاسم يصدق فيهما. */
export const PROJECT_COLOR_NAMES: Record<ProjectColor, string> = {
  "chart-1": "ذهبي",
  "chart-2": "أزرق",
  "chart-3": "أخضر",
  "chart-4": "بنفسجي",
  "chart-5": "أحمر",
};
