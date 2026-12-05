import type { CSSProperties } from "react";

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
