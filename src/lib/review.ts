// حالات مراجعة الردود (تتبّع المتقدمين للتقديم الوظيفي، وتصنيف الردود عمومًا)
export const REVIEW_STATUSES = [
  "NEW",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
  "HIRED",
  "REJECTED",
] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REVIEW_STATUS_LABELS: Record<string, string> = {
  NEW: "جديد",
  SCREENING: "فرز",
  INTERVIEW: "مقابلة",
  OFFER: "عرض",
  HIRED: "مقبول",
  REJECTED: "مرفوض",
};

// أصناف الوسم لكل مرحلة (تُستخدم مع chip). المراحل وسمٌ محايد بلا لون ولا
// أيقونة، عدا «مرفوض» فلها حالتها المسجّلة — naf-terms «الاستبانات — قرارات
// المنصة». والترتيب يقول موضع المرحلة، فلا يحمله اللون.
export const REVIEW_STATUS_CHIP: Record<string, string> = {
  NEW: "bg-muted text-muted-foreground",
  SCREENING: "bg-muted text-muted-foreground",
  INTERVIEW: "bg-muted text-muted-foreground",
  OFFER: "bg-muted text-muted-foreground",
  HIRED: "bg-muted text-muted-foreground",
  REJECTED: "bg-destructive-soft text-destructive-strong",
};

export function isReviewStatus(v: unknown): v is ReviewStatus {
  return REVIEW_STATUSES.includes(v as ReviewStatus);
}
