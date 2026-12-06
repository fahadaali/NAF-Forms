"use client";

import { RadioGroup, Radio } from "@/components/ui/radio-group";
import { cn } from "@/lib/cn";
import {
  PROJECT_COLORS,
  PROJECT_COLOR_CLASS,
  PROJECT_COLOR_NAMES,
  type ProjectColor,
} from "@/lib/project-color";

/* «لون المشروع»: خمس درجات من ‎chart-1‎ إلى ‎chart-5‎ في RadioGroup من السجلّ.
   كل درجةٍ زرّ اختيار أصليّ مخفيّ بصرياً يحمل اسمها لقارئ الشاشة، والدائرة
   الظاهرة ترسم الدرجة، وحلقة التركيز عليها حين يصل إليها Tab. */
export function ProjectColorPicker({
  value,
  onChange,
  className,
}: {
  value: ProjectColor;
  onChange: (value: ProjectColor) => void;
  className?: string;
}) {
  return (
    <RadioGroup aria-labelledby="project-color-label" className={cn("flex flex-wrap gap-3", className)}>
      {PROJECT_COLORS.map((key) => (
        <label key={key} className="cursor-pointer">
          <Radio
            name="project-color"
            value={key}
            checked={value === key}
            onChange={() => onChange(key)}
            aria-label={PROJECT_COLOR_NAMES[key]}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              "block size-8 rounded-full border border-border",
              PROJECT_COLOR_CLASS[key],
              "peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-card",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2"
            )}
          />
        </label>
      ))}
    </RadioGroup>
  );
}
