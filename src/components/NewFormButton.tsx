"use client";
import { SegmentedControl } from "@/components/ui/segmented-control";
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
        <DialogContent className="max-w-dialog-default">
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
            <SegmentedControl
              className="mb-5"
              aria-label="إنشاء نموذج"
              value={tab}
              onValueChange={setTab}
              options={[
                { value: "blank", label: "نموذج فارغ" },
                { value: "template", label: "من قالب" },
              ]}
            />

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
                <p className="label">نوع النموذج</p>
                <SegmentedControl
                  className="mb-5"
                  aria-label="نوع النموذج"
                  value={type}
                  onValueChange={setType}
                  options={Object.entries(FORM_TYPE_LABELS).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                />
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
              <div className="grid gap-3 shell:grid-cols-2">
                {/* داخل نافذة: shell: (900) لا @workspace-*، فالنافذة خارج .naf-content — naf-app-shell.css «المحتوى». */}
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
