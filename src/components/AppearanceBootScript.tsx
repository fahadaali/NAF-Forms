import { APPEARANCE_BOOT_SCRIPT } from "@/lib/appearance";

/* سكربت الإقلاع المسجّل (docs/naf-appearance.md): يطبّق آخر نسخة من المظهر في
   المتصفّح قبل أول رسم، فلا تظهر اللوحة الافتراضية لحظةً ثم تتبدّل.

   مكوّن خادم: الثابت من `@/lib/appearance`، وهي بلا "use client" (naf-ui#100)،
   فيخرج السكربت في HTML الأول دون أن يمرّ بالمتصفح. */
export function AppearanceBootScript() {
  return <script dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOT_SCRIPT }} />;
}
