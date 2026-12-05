"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { FORM_TYPE_LABELS } from "@/lib/field-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api-client";
import { Select } from "@/components/ui/select";
import { FormTypeBadge } from "@/components/FormBadges";

interface Template {
  id: string;
  title: string;
  type: string;
  description: string;
}

/* «نموذج جديد» — من صفحة المشروع بمشروعها، ومن الإجراء الرئيسي في لوحة الأقسام
   بلا مشروع: فيُختار المشروع أولاً بنمط «اختيار سجلّ في نموذج» (naf-terms §٢)،
   ونائب القائمة «اختر مشروعاً». */
export default function NewFormButton({
  projectId: fixedProjectId,
  projects,
  templates,
  open: openProp,
  onOpenChange,
  hideTrigger = false,
}: {
  projectId?: string;
  projects?: { id: string; name: string }[];
  templates: Template[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const router = useRouter();
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (v: boolean) => (onOpenChange ? onOpenChange(v) : setOpenState(v));
  const [pickedProject, setPickedProject] = useState("");
  const projectId = fixedProjectId ?? pickedProject;
  const [tab, setTab] = useState<"blank" | "template">("blank");
  const [title, setTitle] = useState("");
  const [type, setType] = useState("SURVEY");
  const [busy, setBusy] = useState(false);

  async function createBlank() {
    setBusy(true);
    const res = await apiFetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, title, type }),
    });
    const f = await res.json();
    router.push(`/forms/${f.id}/edit`);
  }

  async function createFromTemplate(templateId: string) {
    setBusy(true);
    const res = await apiFetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, templateId }),
    });
    const f = await res.json();
    router.push(`/forms/${f.id}/edit`);
  }

  return (
    <>
      {!hideTrigger && (
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden="true" />
          نموذج جديد
        </Button>
      )}
      {/* نافذة السجلّ (Dialog): Esc والنقر خارجها يغلقانها، والتركيز داخلها. */}
      <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>إنشاء نموذج</DialogTitle>
          </DialogHeader>
          <div>
            {!fixedProjectId && (
              <Select
                className="mb-4"
                aria-label="المشروع"
                value={pickedProject}
                onChange={(e) => setPickedProject(e.target.value)}
              >
                <option value="">اختر مشروعاً</option>
                {(projects ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            )}
            <div className="mb-5 flex gap-2 rounded-md bg-muted p-1 text-sm">
              <button
                className={`flex-1 rounded-sm py-2 font-medium ${
                  tab === "blank" ? "bg-card shadow-sm" : "text-muted-foreground"
                }`}
                onClick={() => setTab("blank")}
              >
                نموذج فارغ
              </button>
              <button
                className={`flex-1 rounded-sm py-2 font-medium ${
                  tab === "template" ? "bg-card shadow-sm" : "text-muted-foreground"
                }`}
                onClick={() => setTab("template")}
              >
                من قالب
              </button>
            </div>

            {tab === "blank" ? (
              <div>
                <label className="label">عنوان النموذج</label>
                <Input
                  className="mb-4"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: استبانة رضا الموظفين"
                  autoFocus
                />
                <label className="label">نوع النموذج</label>
                <div className="mb-5 grid grid-cols-3 gap-2">
                  {Object.entries(FORM_TYPE_LABELS).map(([k, v]) => (
                    <button
                      key={k}
                      onClick={() => setType(k)}
                      className={`rounded-sm border px-3 py-3 text-sm font-medium ${
                        type === k
                          ? "border-primary bg-accent text-primary"
                          : "border-border"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    إلغاء
                  </Button>
                  <Button
                    disabled={busy || !projectId}
                    onClick={createBlank}
                  >
                    {busy ? "جارٍ…" : "إنشاء"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid max-h-[50vh] gap-3 overflow-y-auto sm:grid-cols-2">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    disabled={busy || !projectId}
                    onClick={() => createFromTemplate(t.id)}
                    className="rounded-lg border border-border p-4 text-start transition hover:border-primary hover:bg-accent disabled:opacity-50"
                  >
                    <FormTypeBadge type={t.type} />
                    <h4 className="mt-2 font-bold">{t.title}</h4>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {t.description}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
