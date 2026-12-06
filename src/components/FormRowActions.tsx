"use client";
import { confirmDialog } from "@/components/ui/dialogs";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function FormRowActions({
  formId,
  slug,
}: {
  formId: string;
  slug: string;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState("");

  function copyLink() {
    const url = `${window.location.origin}/f/${slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function duplicate() {
    await apiFetch(`/api/forms/${formId}/duplicate`, { method: "POST" });
    router.refresh();
  }

  async function saveTemplate() {
    await apiFetch(`/api/forms/${formId}/save-template`, { method: "POST" });
    setMsg("تم الحفظ كقالب");
    setTimeout(() => setMsg(""), 2000);
    router.refresh();
  }

  // الحذف يُسأل عنه بـ confirmDialog من naf-dialogs (naf-terms §٤ «التأكيدات»).
  async function remove() {
    const ok = await confirmDialog({
      title: "حذف النموذج",
      description: "سيُحذف النموذج وكل ردوده. لا يمكن التراجع عن هذا.",
      confirmLabel: "حذف",
      destructive: true,
    });
    if (!ok) return;
    await apiFetch(`/api/forms/${formId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-1.5">
      {msg && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-success-strong">
          <Icon name="check-circle" className="h-4 w-4" /> {msg}
        </span>
      )}
      <button
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
        title="نسخ رابط النموذج"
      >
        <Icon name={copied ? "check" : "link"} className="h-4 w-4" />
        {copied ? "تم النسخ" : "رابط"}
      </button>
      {/* قائمة إجراءات الصفّ من السجلّ. والزرّ «المزيد» لا «خيارات أخرى»
          (naf-terms §٢)، ويُسمع مع عنوان الصفّ. */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="المزيد" title="المزيد">
            <Icon name="more" className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={duplicate}>
            <Icon name="copy" className="h-4 w-4" /> إنشاء نسخة
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={saveTemplate}>
            <Icon name="template" className="h-4 w-4" /> حفظ كقالب
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={remove}>
            <Icon name="trash" className="h-4 w-4" /> حذف
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
