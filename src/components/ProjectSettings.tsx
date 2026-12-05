"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProjectColorPicker } from "@/components/ProjectColorPicker";
import { toProjectColor, type ProjectColor } from "@/lib/project-color";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api-client";

/* «إعدادات المشروع» في نافذة السجلّ. والحذف يُسأل عنه في نافذة المنصة لا في
   مربّع المتصفح (naf-terms §٤ «التأكيدات»): عنوانٌ باسم الفعل، ووصفٌ بالأثر
   الحقيقي، وزرّ التأكيد باسم الفعل لا «نعم». */
export default function ProjectSettings({
  project,
}: {
  project: { id: string; name: string; description: string; color: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [desc, setDesc] = useState(project.description);
  const [color, setColor] = useState<ProjectColor>(toProjectColor(project.color));
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await apiFetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: desc, color }),
    });
    setBusy(false);
    setOpen(false);
    router.refresh();
  }

  async function remove() {
    setBusy(true);
    await apiFetch(`/api/projects/${project.id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !busy && setOpen(v)}>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-1.5 text-sm">
            <Icon name="gear" className="h-4 w-4" /> إعدادات المشروع
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>إعدادات المشروع</DialogTitle>
          </DialogHeader>
          <div>
            <label htmlFor="project-name" className="label">
              اسم المشروع
            </label>
            <Input
              id="project-name"
              className="mb-3"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="project-desc" className="label">
              الوصف
            </label>
            <Textarea
              id="project-desc"
              className="mb-3"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
            <p id="project-color-label" className="label">
              لون المشروع
            </p>
            <ProjectColorPicker value={color} onChange={setColor} />
          </div>
          <DialogFooter className="sm:justify-between">
            <Button
              variant="destructive"
              className="gap-1.5"
              onClick={() => {
                setOpen(false);
                setConfirmOpen(true);
              }}
            >
              <Icon name="trash" className="h-4 w-4" /> حذف المشروع
            </Button>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button variant="outline" onClick={() => setOpen(false)}>
                إلغاء
              </Button>
              <Button disabled={busy} onClick={save}>
                {busy ? "جارٍ…" : "حفظ"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmOpen} onOpenChange={(v) => !busy && setConfirmOpen(v)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>حذف المشروع</DialogTitle>
            <DialogDescription>
              سيُحذف المشروع وجميع نماذجه وردوده. لا يمكن التراجع عن هذا.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              إلغاء
            </Button>
            <Button variant="destructive" disabled={busy} onClick={remove}>
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
