import type { CSSProperties } from "react";
import { meetsTextContrast } from "./naf-contrast";
import { NAF_PRIMARY, NAF_BACKGROUND, NAF_FOREGROUND, NAF_CARD } from "./brand";

/* ألوان صاحب النموذج — الاستثناء الخامس في CLAUDE.md §1.

   ما يختاره صاحب النموذج بيانات تُخزَّن معه وتُطبَّق بـstyle على الصفحة العامة
   والشهادة ومعاينتهما وحدها. وإن لم يختر لوناً أخذت الصفحة الرموز: الحقل
   الغائب لا يُملأ بقيمة، بل يبقى الصنف الدلالي (‎bg-primary‎، ‎bg-card‎…) هو
   المرسوم. والصفحة فاتحة دائماً (‎.naf-light‎)، فالتباين يُقاس في وضع واحد.

   **قيم الإصدار الأول ليست اختياراً.** كان كل نموذج يُحفظ وثيمه ممتلئ
   بالافتراضيات (‎#937133‎ وأخواتها) كأن صاحبه اختارها، فقيمةٌ تطابق إحداها
   حرفياً تُعامل «غير مختارة» وتأخذ الصفحة الرموز. */

export interface OwnerTheme {
  primary?: string;
  background?: string;
  text?: string;
  cardBg?: string;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** افتراضيات ثيم النموذج في v1 (naf-theme#v1.18.0) — تُقرأ «غير مختارة». */
const LEGACY_DEFAULTS: Record<keyof OwnerTheme, string> = {
  primary: "#937133",
  background: "#e8ebed",
  text: "#333333",
  cardBg: "#ffffff",
};

/** ما اختاره صاحب النموذج فعلاً: hex صالح، ولا يطابق افتراضيّ v1 لحقله. */
export function ownerTheme(raw: unknown): OwnerTheme {
  const out: OwnerTheme = {};
  if (!raw || typeof raw !== "object") return out;
  for (const key of Object.keys(LEGACY_DEFAULTS) as (keyof OwnerTheme)[]) {
    const v = (raw as Record<string, unknown>)[key];
    if (typeof v !== "string" || !HEX.test(v)) continue;
    if (v.toLowerCase() === LEGACY_DEFAULTS[key]) continue;
    out[key] = v;
  }
  return out;
}

/** خلفيةٌ من لون صاحب النموذج، أو لا شيء فيبقى صنف الرمز. */
export function bgStyle(color?: string): CSSProperties | undefined {
  return color ? { background: color } : undefined;
}

/** لون نصٍّ من لون صاحب النموذج، أو لا شيء فيبقى صنف الرمز. */
export function fgStyle(color?: string): CSSProperties | undefined {
  return color ? { color } : undefined;
}

/* ═══ فحص التباين عند الحفظ ═══

   الحفظ يُرفض إن قلّ تباين نصٍّ عن خلفيته عن 4.5:1، يُقاس بـcontrastRatio من
   naf-contrast. والجانب الذي لم يختره صاحب النموذج يُقاس بقيمة رمزه الفاتحة
   (مرايا lib/brand.ts): الصفحة فاتحة دائماً. وزوجٌ لم يختر صاحب النموذج
   أيّ طرفيه لا يُفحص — الرموز مقيسة في السجلّ مرّة واحدة.

   والنصّ من naf-terms «الاستبانات — قرارات المنصة»، والاسمان فيه تسميتا
   الحقلين كما تظهران في تبويب «التخصيص». */

/** تسميات حقول الألوان في تبويب «التخصيص» — بها يُكتب الخطأ. */
export const THEME_FIELD_LABELS: Record<keyof OwnerTheme, string> = {
  primary: "اللون الأساسي",
  background: "الخلفية",
  text: "لون النص",
  cardBg: "خلفية البطاقة",
};

export interface ThemeContrastError {
  /** الحقل الذي يظهر الخطأ تحته. */
  field: keyof OwnerTheme;
  message: string;
}

/** نصٌّ على خلفية: [حقل النص، حقل الخلفية]. */
const TEXT_PAIRS: [keyof OwnerTheme, keyof OwnerTheme][] = [
  ["text", "background"],
  ["text", "cardBg"],
  ["primary", "cardBg"],
];

/** ‎--primary-foreground‎ في الوضع الفاتح: oklch(1 0 0). */
const PRIMARY_FOREGROUND = "#ffffff";

export function contrastMessage(field: string, background: string): string {
  return `تباين ${field} مع ${background} أقلّ من الحدّ المقبول. اختر لوناً أفتح أو أغمق.`;
}

/** أخطاء التباين في ثيم صاحب النموذج — فارغةٌ تعني أن الحفظ مقبول. */
export function themeContrastErrors(raw: unknown): ThemeContrastError[] {
  const chosen = ownerTheme(raw);
  const effective: Record<keyof OwnerTheme, string> = {
    primary: chosen.primary ?? NAF_PRIMARY,
    background: chosen.background ?? NAF_BACKGROUND,
    text: chosen.text ?? NAF_FOREGROUND,
    cardBg: chosen.cardBg ?? NAF_CARD,
  };
  const errors: ThemeContrastError[] = [];
  for (const [fg, bg] of TEXT_PAIRS) {
    if (!chosen[fg] && !chosen[bg]) continue;
    if (meetsTextContrast(effective[fg], effective[bg])) continue;
    errors.push({
      field: chosen[fg] ? fg : bg,
      message: contrastMessage(THEME_FIELD_LABELS[fg], THEME_FIELD_LABELS[bg]),
    });
  }
  // الزوج الرابع: نصّ الأزرار (‎--primary-foreground‎ بقيمته الفاتحة، أبيض ثابت)
  // على اللون الأساسي. «أغمق» وحدها: الأساسيّ الأفتح لا يُصلح هذا الزوج أبداً.
  if (chosen.primary && !meetsTextContrast(PRIMARY_FOREGROUND, chosen.primary)) {
    errors.push({
      field: "primary",
      message: "تباين نص الأزرار مع اللون الأساسي أقلّ من الحدّ المقبول. اختر لوناً أغمق.",
    });
  }
  return errors;
}
