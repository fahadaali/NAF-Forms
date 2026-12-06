"use client";

import { APPEARANCE_BOOT_SCRIPT } from "@/naf/ui/appearance-settings";

/* سكربت الإقلاع المسجّل (docs/naf-appearance.md): يطبّق آخر نسخة من المظهر في
   المتصفّح قبل أول رسم، فلا تظهر اللوحة الافتراضية لحظةً ثم تتبدّل.

   في مكوّن عميل لا في التخطيط: الثابت يُصدَّر من وحدة "use client"، والخادم لا
   يستورد قيمها إلا مراجع. والمكوّن العميل يُصيَّر على الخادم أيضاً، فيخرج
   السكربت في HTML الأول كما يجب. */
export function AppearanceBootScript() {
  return <script dangerouslySetInnerHTML={{ __html: APPEARANCE_BOOT_SCRIPT }} />;
}
