import { getCloudflareContext } from "@opennextjs/cloudflare";
import { parseAppearance, type AppearancePrefs } from "@/lib/appearance";
import type { RailPlatform } from "@/naf/ui/app-shell";

import { ssoConfig } from "@/lib/sso";

/* طلبات خادم المنصة إلى مركز الهوية (naf-id): قائمة المنصات في الشريط
   (docs/naf-rail.md) وسجلّ المظهر في حساب القارئ (docs/naf-appearance.md).

   من خادمٍ لخادم: المتصفّح لا يطلب المركز مباشرة (أصولٌ مختلفة، وسفاري يحجب
   الكوكيز بين المواقع). والتوثيق ترويسة Basic بمعرّف المنصة وسرّها — السرّ
   نفسه الذي تستعمله المنصة للدخول الموحّد، فلا سرّ ثانٍ، ولا يصل المتصفّح. */

interface Client {
  issuer: string;
  authorization: string;
}

async function client(): Promise<Client | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const config = ssoConfig(env);
    const secret = (env as Record<string, unknown>)[config.secretBinding];
    if (!config.issuer || typeof secret !== "string" || !secret) return null;
    const token = btoa(`${config.platformId}:${secret}`);
    return { issuer: config.issuer.replace(/\/+$/, ""), authorization: `Basic ${token}` };
  } catch {
    return null;
  }
}

/** المنصات التي يدخلها القارئ بترتيب المركز. فشلُ الطلب قائمةٌ فارغة:
    يُرسم الشريط بأوّله وآخره ولا تُخترع قائمة (naf-rail.md). */
export async function fetchRailPlatforms(sub: string): Promise<RailPlatform[]> {
  const c = await client();
  if (!c || !sub) return [];
  try {
    const res = await fetch(`${c.issuer}/api/rail?sub=${encodeURIComponent(sub)}`, {
      headers: { Authorization: c.authorization },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { platforms?: unknown };
    if (!Array.isArray(data.platforms)) return [];
    return data.platforms.filter(
      (p): p is RailPlatform =>
        !!p &&
        typeof (p as RailPlatform).id === "string" &&
        typeof (p as RailPlatform).name === "string" &&
        typeof (p as RailPlatform).href === "string",
    );
  } catch {
    return [];
  }
}

/** سجلّ المظهر من الحساب، أو null إن تعذّر — فيبقى ما في الصفحة. */
export async function fetchAppearance(sub: string): Promise<AppearancePrefs | null> {
  const c = await client();
  if (!c || !sub) return null;
  try {
    const res = await fetch(`${c.issuer}/api/appearance?sub=${encodeURIComponent(sub)}`, {
      headers: { Authorization: c.authorization },
      cache: "no-store",
    });
    if (!res.ok) return null;
    // الردّ في غلاف { appearance } — السجلّ داخله (naf-appearance.md).
    const body = (await res.json()) as { appearance?: unknown } | null;
    return body && typeof body.appearance === "object" && body.appearance ? parseAppearance(body.appearance) : null;
  } catch {
    return null;
  }
}

/** يكتب الوضع وحده في الحساب — المركز يرفض من منصةٍ أي حقل غيره. */
export async function writeTheme(sub: string, theme: string): Promise<boolean> {
  const c = await client();
  if (!c || !sub) return false;
  try {
    const res = await fetch(`${c.issuer}/api/appearance`, {
      method: "PUT",
      headers: { Authorization: c.authorization, "Content-Type": "application/json" },
      body: JSON.stringify({ sub, theme }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
