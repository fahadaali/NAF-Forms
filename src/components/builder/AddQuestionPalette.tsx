"use client";
import { useState } from "react";
import { FIELD_TYPES, FIELD_GROUPS } from "@/lib/field-types";
import type { FieldTypeId } from "@/lib/field-types";
import { Icon, fieldIcon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/input";

export default function AddQuestionPalette({
  onAdd,
}: {
  onAdd: (type: FieldTypeId) => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim();
  const match = (label: string, hint: string) =>
    !q || label.includes(q) || hint.includes(q);

  return (
    <aside className="sticky top-4 max-h-[calc(100vh-9rem)] overflow-y-auto rounded-lg border border-border bg-card p-4">
      <h3 className="mb-1 font-bold">العناصر</h3>
      <p className="mb-3 text-xs text-muted-foreground">اضغط عنصراً لإضافته إلى النموذج.</p>
      <div className="relative mb-3">
        <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <Icon name="search" className="h-4 w-4" />
        </span>
        <Input size="sm"
          className="ps-9"
          aria-label="البحث في العناصر"
          placeholder="البحث في العناصر"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="space-y-4">
        {FIELD_GROUPS.map((g) => {
          const items = FIELD_TYPES.filter(
            (f) => f.group === g.id && match(f.label, f.hint)
          );
          if (!items.length) return null;
          return (
            <div key={g.id}>
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">
                {g.label}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {items.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => onAdd(f.id)}
                    title={f.hint}
                    className="flex items-center gap-2 rounded-sm border border-border px-2.5 py-2 text-start text-xs font-medium transition hover:border-primary hover:bg-accent"
                  >
                    <Icon
                      name={fieldIcon(f.id)}
                      className="h-4 w-4 shrink-0 text-primary"
                    />
                    <span className="truncate">{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
