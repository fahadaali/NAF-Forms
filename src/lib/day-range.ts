/* حدود يومٍ بتوقيت الرياض لتصفية الردود بالتاريخ.

   كان المرشّح يقرأ «من» و«إلى» بـ`new Date("YYYY-MM-DD")`، وهذه صيغةٌ
   تُقرأ منتصفَ الليل بتوقيت غرينتش، أي الثالثة فجراً في الرياض. فكان ردٌّ
   وصل بين منتصف الليل والثالثة يُحسب على اليوم السابق، في اللوحة وفي
   التصدير معاً.

   والرياض بلا توقيت صيفي، فإزاحتها ‎+03:00‎ ثابتة، وهي المنطقة التي يعرض
   بها `naf-format` كل تاريخ (`DEFAULT_TIME_ZONE`). */

const RIYADH_OFFSET = "+03:00";
const YMD = /^\d{4}-\d{2}-\d{2}$/;

/** أول لحظة في اليوم بتوقيت الرياض، بالمللي ثانية. وقيمة غير صالحة: null. */
export function riyadhDayStart(ymd: string): number | null {
  if (!YMD.test(ymd)) return null;
  const t = Date.parse(`${ymd}T00:00:00.000${RIYADH_OFFSET}`);
  return Number.isNaN(t) ? null : t;
}

/** آخر لحظة في اليوم بتوقيت الرياض، بالمللي ثانية. وقيمة غير صالحة: null. */
export function riyadhDayEnd(ymd: string): number | null {
  if (!YMD.test(ymd)) return null;
  const t = Date.parse(`${ymd}T23:59:59.999${RIYADH_OFFSET}`);
  return Number.isNaN(t) ? null : t;
}

/** هل يقع الطابع الزمني داخل النطاق؟ والطرف الفارغ أو غير الصالح لا يقيّد. */
export function inRiyadhDayRange(ts: number, from: string, to: string): boolean {
  const start = from ? riyadhDayStart(from) : null;
  const end = to ? riyadhDayEnd(to) : null;
  if (start !== null && ts < start) return false;
  if (end !== null && ts > end) return false;
  return true;
}
