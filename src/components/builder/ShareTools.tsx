"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { inputVariants } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function ShareTools({ url }: { url: string }) {
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    // 224 بكسل = ‎size-qr‎ في naf-theme: الصورة تُولَّد بمقاس عرضها فلا تُمطّ.
    QRCode.toDataURL(url, { width: 224, margin: 1 })
      .then(setQr)
      .catch(() => setQr(""));
  }, [url]);

  const embed = `<iframe src="${url}" width="100%" height="700" frameborder="0" style="border:0;border-radius:16px"></iframe>`;

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1500);
  }

  return (
    <div className="space-y-5">
      <Card className="p-6 text-center">
        <h3 className="mb-3 font-bold">رمز QR</h3>
        {qr ? (
          <img src={qr} alt="QR" className="mx-auto size-qr rounded-md border border-border" />
        ) : (
          <div className="mx-auto grid size-qr place-items-center text-muted-foreground">
            جارٍ التوليد…
          </div>
        )}
        {qr && (
          <a
            href={qr}
            download="naf-form-qr.png"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-4")}
          >
            <Icon name="download" className="h-4 w-4" /> تنزيل رمز الاستجابة السريعة
          </a>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="mb-2 font-bold">كود التضمين</h3>
        <p className="mb-2 text-sm text-muted-foreground">
          ألصق هذا الكود في موقعك لعرض النموذج داخله.
        </p>
        <textarea className={cn(inputVariants(), "h-auto py-2 h-24 font-mono text-xs")} dir="ltr" readOnly value={embed} />
        <Button variant="outline"
          className="mt-2 gap-1.5 text-sm"
          onClick={() => copy(embed, "embed")}
        >
          {copied === "embed" ? (
            <>
              <Icon name="check" className="h-4 w-4" /> تم النسخ
            </>
          ) : (
            "نسخ الكود"
          )}
        </Button>
      </Card>
    </div>
  );
}
