"use client";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/input";

interface ImgOption {
  label: string;
  url: string;
}

export default function ImageOptionsEditor({
  options,
  onChange,
}: {
  options: ImgOption[];
  onChange: (opts: ImgOption[]) => void;
}) {
  const set = (i: number, patch: Partial<ImgOption>) => {
    const next = [...options];
    next[i] = { ...next[i], ...patch };
    onChange(next);
  };
  const add = () =>
    onChange([...options, { label: `الخيار ${options.length + 1}`, url: "" }]);
  const remove = (i: number) => onChange(options.filter((_, x) => x !== i));

  async function upload(i: number, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    set(i, { url: data.url });
  }

  return (
    <div>
      <label className="label">خيارات مصوّرة</label>
      <div className="grid gap-3 @workspace-grid:grid-cols-2">
        {options.map((o, i) => (
          <div key={i} className="rounded-md border border-border p-3">
            <div className="mb-2 grid h-24 place-items-center overflow-hidden rounded-sm bg-muted">
              {o.url ? (
                <img src={o.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <Icon name="image" className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <Input size="sm"
              className="mb-2"
              placeholder="التسمية"
              value={o.label}
              onChange={(e) => set(i, { label: e.target.value })}
            />
            <div className="flex items-center justify-between">
              <label className="cursor-pointer text-xs font-medium text-primary hover:underline">
                رفع صورة
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && upload(i, e.target.files[0])}
                />
              </label>
              <button
                type="button"
                onClick={() => remove(i)}
                className="inline-flex items-center gap-1 text-xs text-destructive-strong hover:underline"
                disabled={options.length <= 1}
              >
                <Icon name="trash" className="h-4 w-4" /> حذف
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-2 text-sm font-medium text-primary hover:underline"
      >
        + إضافة خيار مصوّر
      </button>
    </div>
  );
}
