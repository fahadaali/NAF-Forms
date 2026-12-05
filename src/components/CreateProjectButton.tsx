"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { ProjectColorPicker } from "@/components/ProjectColorPicker";
import { DEFAULT_PROJECT_COLOR, type ProjectColor } from "@/lib/project-color";
import { apiFetch } from "@/lib/api-client";

export default function CreateProjectButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState<ProjectColor>(DEFAULT_PROJECT_COLOR);
  const [busy, setBusy] = useState(false);

  async function create() {
    if (!name.trim()) return;
    setBusy(true);
    const res = await apiFetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: desc, color }),
    });
    const p = await res.json();
    setBusy(false);
    setOpen(false);
    router.push(`/projects/${p.id}`);
    router.refresh();
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        + مشروع جديد
      </Button>
      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-overlay p-4"
          onClick={() => setOpen(false)}
        >
          <Card
            className="w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-lg font-bold">إنشاء مشروع</h3>
            <label className="label">اسم المشروع</label>
            <Input
              className="mb-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: التوظيف 2026"
              autoFocus
            />
            <label className="label">وصف مختصر</label>
            <textarea
              className={cn(inputVariants(), "h-auto py-2 mb-3")}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <p id="project-color-label" className="label">لون المشروع</p>
            <ProjectColorPicker value={color} onChange={setColor} className="mb-5" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                إلغاء
              </Button>
              <Button disabled={busy} onClick={create}>
                {busy ? "جارٍ…" : "إنشاء"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
