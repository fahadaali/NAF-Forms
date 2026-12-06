import { CircleX, ClipboardPenLine, DoorClosed, FilePen, FileQuestionMark, IdCard, Send, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FORM_STATUS_LABELS, FORM_TYPE_LABELS } from "@/lib/field-types";
import { REVIEW_STATUS_LABELS } from "@/lib/review";

/* وسما النموذج من Badge في السجلّ — naf-icons.md «الاستبانات — خاصة بناف».

   النوع وسمٌ محايد فيه الأيقونة والاسم، ولا لون لكل نوع: اللون لا يحمل معنى
   وحده (CLAUDE.md §6). والحالة بلونها المسجّل وأيقونتها، فلا يُقرأ المعنى من
   اللون وحده. */

const TYPE_ICON: Record<string, LucideIcon> = {
  SURVEY: ClipboardPenLine,
  EXAM: FileQuestionMark,
  JOB: IdCard,
};

const STATUS: Record<string, { icon: LucideIcon; variant: "default" | "success" }> = {
  DRAFT: { icon: FilePen, variant: "default" },
  PUBLISHED: { icon: Send, variant: "success" },
  CLOSED: { icon: DoorClosed, variant: "default" },
};

export function FormTypeBadge({ type, className }: { type: string; className?: string }) {
  const Icon = TYPE_ICON[type] ?? ClipboardPenLine;
  return (
    <Badge className={className}>
      <Icon size={16} aria-hidden="true" />
      {FORM_TYPE_LABELS[type]}
    </Badge>
  );
}

export function FormStatusBadge({ status, className }: { status: string; className?: string }) {
  const s = STATUS[status] ?? STATUS.DRAFT;
  const Icon = s.icon;
  return (
    <Badge variant={s.variant} className={className}>
      <Icon size={16} aria-hidden="true" />
      {FORM_STATUS_LABELS[status]}
    </Badge>
  );
}

/** مرحلة التوظيف: نصٌّ في وسمٍ محايد بلا أيقونة، إلا «مرفوض» فبحالتها المسجّلة
    (‎CircleX‎ و‎destructive‎) — naf-icons «حالة النموذج». */
export function ReviewStatusBadge({ status, className }: { status: string; className?: string }) {
  if (status === "REJECTED")
    return (
      <Badge variant="destructive" className={className}>
        <CircleX size={16} aria-hidden="true" />
        {REVIEW_STATUS_LABELS[status]}
      </Badge>
    );
  return <Badge className={className}>{REVIEW_STATUS_LABELS[status]}</Badge>;
}
