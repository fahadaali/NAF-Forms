"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ProjectColorPicker } from "@/components/ProjectColorPicker";
import { DEFAULT_PROJECT_COLOR, type ProjectColor } from "@/lib/project-color";
import { apiFetch } from "@/lib/api-client";

/* «مشروع جديد» في نافذة السجلّ (Dialog): النافذة الزجاجية الثالثة، وEsc والنقر
   خارجها يغلقانها، والتركيز يبقى داخلها حتى تُغلق. */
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
    <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" aria-hidden="true" />
          مشروع جديد
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>إنشاء مشروع</DialogTitle>
        </DialogHeader>
        <div>
          <label htmlFor="new-project-name" className="label">
            اسم المشروع
          </label>
          <Input
            id="new-project-name"
            className="mb-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: التوظيف 2026"
            autoFocus
          />
          <label htmlFor="new-project-desc" className="label">
            وصف مختصر
          </label>
          <Textarea
            id="new-project-desc"
            className="mb-3"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <p id="project-color-label" className="label">
            لون المشروع
          </p>
          <ProjectColorPicker value={color} onChange={setColor} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            إلغاء
          </Button>
          <Button disabled={busy} onClick={create}>
            {busy ? "جارٍ…" : "إنشاء"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
