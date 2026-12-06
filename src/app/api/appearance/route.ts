import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { H_SUB } from "@/lib/sso";
import { fetchAppearance, writeTheme } from "@/lib/naf-id";

/* القيم الثلاث المسجّلة لمبدّل المظهر (naf-terms «المظهر»). لا يُستورد
   `isThemeChoice` من `theme-toggle`: وحدته `"use client"`، ونداؤها من مسار
   خادم يرمي خطأً فيسقط الحفظ. والمركز يرفض بعد ذلك أي قيمة غيرها. */
const THEME_CHOICES = new Set(["system", "light", "dark"]);

/* متصفّح المنصة يطلب خادمها، وخادمها يطلب المركز (docs/naf-appearance.md).
   المعرّف من ترويسة الوسيط بعد التحقق من الجلسة، لا من الطلب. */

export async function GET() {
  const sub = (await headers()).get(H_SUB) ?? "";
  const prefs = await fetchAppearance(sub);
  if (!prefs) return NextResponse.json({ ok: false }, { status: 502 });
  return NextResponse.json(prefs);
}

export async function PUT(req: Request) {
  const sub = (await headers()).get(H_SUB) ?? "";
  const body = (await req.json().catch(() => null)) as { theme?: unknown } | null;
  const theme = body?.theme;
  if (typeof theme !== "string" || !THEME_CHOICES.has(theme))
    return NextResponse.json({ ok: false }, { status: 400 });
  const ok = await writeTheme(sub, theme);
  // إن فشلت الكتابة يبقى الوضع مطبّقاً في الصفحة، والقراءة التالية تعيد ما في الحساب.
  return NextResponse.json({ ok }, { status: ok ? 200 : 502 });
}
