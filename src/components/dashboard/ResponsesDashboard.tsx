"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import {
  REVIEW_STATUSES,
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_CHIP,
} from "@/lib/review";
import { isolate, formatDuration, formatPercent, formatDecimal, formatNumber, formatTime } from "@/lib/naf-format";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableHeader,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";


export interface QuestionStat {
  id: string;
  label: string;
  type: string;
  kind: "distribution" | "numeric" | "grid" | "text" | "file" | "location";
  answered: number;
  // distribution / numeric
  buckets?: { label: string; count: number }[];
  average?: number | null;
  // grid
  gridRows?: { row: string; cols: { label: string; count: number }[] }[];
  // text/file/location samples
  samples?: { text: string; url?: string }[];
}

export interface ResponseRow {
  id: string;
  submittedAt: string;
  ts: string; // ISO للفرز والتصفية الزمنية
  score?: string;
  email?: string;
  // مراجعة الرد (تتبّع المتقدمين)
  status: string;
  rating: number;
  notes: string;
  cells: {
    label: string;
    type: string;
    text: string;
    url?: string;
    urls?: { name: string; url: string }[];
    loc?: { lat: number; lng: number };
  }[];
}

export interface FunnelStats {
  started: number;
  completed: number;
  rate: number | null;
  avgSeconds: number | null;
  dropOff: { label: string; count: number }[];
}

export default function ResponsesDashboard({
  formId,
  formType,
  total,
  examAvg,
  stats,
  rows,
  timeline,
  funnel,
}: {
  formId: string;
  formType: string;
  total: number;
  examAvg: string | null;
  stats: QuestionStat[];
  rows: ResponseRow[];
  timeline: { label: string; count: number }[];
  funnel: FunnelStats;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"summary" | "individual">("summary");
  const [busy, setBusy] = useState<string | null>(null);
  // الحذف يُسأل عنه في نافذة المنصة لا في مربّع المتصفح (naf-terms §٤ «التأكيدات»).
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  // مراجعات محلّية حتى تظهر التعديلات فورًا دون إعادة تحميل
  const [reviews, setReviews] = useState<
    Record<string, { status: string; rating: number; notes: string }>
  >(() =>
    Object.fromEntries(
      rows.map((r) => [
        r.id,
        { status: r.status, rating: r.rating, notes: r.notes },
      ])
    )
  );

  const reviewOf = (id: string) =>
    reviews[id] || { status: "NEW", rating: 0, notes: "" };

  async function saveReview(
    id: string,
    patch: Partial<{ status: string; rating: number; notes: string }>
  ) {
    setReviews((prev) => ({ ...prev, [id]: { ...reviewOf(id), ...patch } }));
    await apiFetch(`/api/responses/${id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }).catch(() => {});
  }

  // عدّاد لكل حالة
  const statusCounts = REVIEW_STATUSES.map((s) => ({
    status: s as string,
    count: rows.filter((r) => reviewOf(r.id).status === s).length,
  })).filter((x) => x.count > 0);

  const filteredRows = rows.filter((r) => {
    if (statusFilter && reviewOf(r.id).status !== statusFilter) return false;
    if (query.trim()) {
      const hay = [
        r.email || "",
        r.submittedAt,
        r.score || "",
        ...r.cells.map((c) => c.text),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(query.trim().toLowerCase())) return false;
    }
    const t = new Date(r.ts).getTime();
    if (from && t < new Date(from).getTime()) return false;
    if (to && t > new Date(to).getTime() + 86_399_000) return false; // نهاية اليوم
    return true;
  });

  // رابط التصدير يحمل نفس الفلاتر المطبّقة، فيُصدَّر ما يراه المستخدم فقط
  function exportUrl(format: "csv" | "xlsx" | "json") {
    const p = new URLSearchParams({ format });
    if (query.trim()) p.set("q", query.trim());
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (statusFilter) p.set("status", statusFilter);
    return `/api/forms/${formId}/export?${p.toString()}`;
  }

  async function deleteResponse(id: string) {
    setPendingDelete(null);
    setBusy(id);
    await apiFetch(`/api/responses/${id}`, { method: "DELETE" });
    setBusy(null);
    router.refresh();
  }

  return (
    <div>
      <Dialog open={pendingDelete !== null} onOpenChange={(v) => !v && setPendingDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>حذف الردّ</DialogTitle>
            <DialogDescription>سيُحذف هذا الردّ وكل إجاباته. لا يمكن التراجع عن هذا.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              إلغاء
            </Button>
            <Button variant="destructive" onClick={() => pendingDelete && deleteResponse(pendingDelete)}>
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* بطاقات إحصائية */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="chart" label="إجمالي الردود" value={formatNumber(total)} />
        <StatCard
          icon="clock"
          label="آخر رد"
          value={rows[0]?.submittedAt || "—"}
        />
        {formType === "EXAM" ? (
          <StatCard icon="target" label="متوسط الدرجات" value={examAvg || "—"} />
        ) : (
          <StatCard icon="list-checks" label="عدد الأسئلة" value={formatNumber(stats.length)} />
        )}
      </div>

      {/* أزرار التصدير + التبويبات */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md bg-muted p-1 text-sm">
          <button
            className={`rounded-sm px-4 py-1.5 font-medium ${tab === "summary" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
            onClick={() => setTab("summary")}
          >
            ملخص وتحليلات
          </button>
          <button
            className={`rounded-sm px-4 py-1.5 font-medium ${tab === "individual" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
            onClick={() => setTab("individual")}
          >
            الردود الفردية
          </button>
        </div>
        <div className="flex gap-2">
          {(["csv", "xlsx", "json"] as const).map((fmt) => (
            <a
              key={fmt}
              className={buttonVariants({ variant: "outline", size: "sm" })}
              href={exportUrl(fmt)}
            >
              <Icon name="download" className="h-4 w-4" />
              {fmt === "csv" ? "CSV" : fmt === "xlsx" ? "Excel" : "JSON"}
            </a>
          ))}
        </div>
      </div>

      {total === 0 && (
        <Card className="grid place-items-center p-12 text-center text-muted-foreground">
          <Icon name="mail" className="mb-2 h-10 w-10 text-muted-foreground" />
          لم يصل أي رد بعد. ابدأ بمشاركة رابط النموذج.
        </Card>
      )}

      {total > 0 && tab === "summary" && (
        <div className="space-y-4">
          <FunnelPanel funnel={funnel} />
          {timeline.length > 1 && <TimelineChart data={timeline} />}
          <CrossTab stats={stats} rows={rows} />
          {stats.map((q) => (
            <StatBlock key={q.id} q={q} />
          ))}
        </div>
      )}

      {total > 0 && tab === "individual" && (
        <div className="space-y-4">
          <div className="relative">
            <span className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Icon name="search" className="h-4 w-4" />
            </span>
            <Input
              className="ps-9"
              aria-label="بحث في الردود"
              placeholder="بحث في الردود…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">من</span>
            <Input size="sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            <span className="text-muted-foreground">إلى</span>
            <Input size="sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            {(from || to || query || statusFilter) && (
              <button
                className="text-primary hover:underline"
                onClick={() => {
                  setFrom("");
                  setTo("");
                  setQuery("");
                  setStatusFilter("");
                }}
              >
                مسح
              </button>
            )}
          </div>

          {/* تصفية حسب حالة المراجعة */}
          {statusCounts.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setStatusFilter("")}
                className={`chip ${
                  statusFilter === ""
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                الكل (<bdi>{formatNumber(rows.length)}</bdi>)
              </button>
              {statusCounts.map(({ status, count }) => (
                <button
                  key={status}
                  onClick={() =>
                    setStatusFilter(statusFilter === status ? "" : status)
                  }
                  className={`chip ${
                    statusFilter === status
                      ? "bg-primary text-primary-foreground"
                      : REVIEW_STATUS_CHIP[status]
                  }`}
                >
                  {REVIEW_STATUS_LABELS[status]} (<bdi>{formatNumber(count)}</bdi>)
                </button>
              ))}
            </div>
          )}
          {(query || from || to) && (
            <p className="text-sm text-muted-foreground">
              {/* «‹الجمع›: ‹س› من ‹ص›» — naf-terms §5 «العدد والمعدود». */}
              النتائج: <bdi>{formatNumber(filteredRows.length)}</bdi> من{" "}
              <bdi>{formatNumber(rows.length)}</bdi>
            </p>
          )}
          {filteredRows.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                <span className="flex items-center gap-2 font-bold">
                  رد <bdi>#{rows.length - rows.indexOf(r)}</bdi>
                  <span
                    className={`chip ${REVIEW_STATUS_CHIP[reviewOf(r.id).status]}`}
                  >
                    {REVIEW_STATUS_LABELS[reviewOf(r.id).status]}
                  </span>
                  {reviewOf(r.id).rating > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-warning">
                      {Array.from({ length: reviewOf(r.id).rating }, (_, i) => (
                        <Icon key={i} name="star" className="h-4 w-4" />
                      ))}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-3">
                  {r.email && (
                    <span className="chip inline-flex items-center gap-1 bg-muted text-muted-foreground" dir="ltr">
                      <Icon name="mail" className="h-4 w-4" /> {r.email}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon name="clock" className="h-4 w-4" /> {r.submittedAt}
                  </span>
                  <a
                    href={`/forms/${formId}/responses/${r.id}/print`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
                  >
                    <Icon name="printer" className="h-4 w-4" /> طباعة
                  </a>
                  <button
                    onClick={() => setPendingDelete(r.id)}
                    disabled={busy === r.id}
                    className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs font-medium text-destructive-strong hover:bg-destructive-soft disabled:opacity-50"
                  >
                    {busy === r.id ? (
                      "…"
                    ) : (
                      <>
                        <Icon name="trash" className="h-4 w-4" /> حذف
                      </>
                    )}
                  </button>
                </div>
              </div>
              {r.score && (
                <div className="mb-2 inline-block rounded-sm bg-accent px-3 py-1 text-sm font-bold text-primary">
                  الدرجة: <bdi>{r.score}</bdi>
                </div>
              )}
              <dl className="grid gap-2 sm:grid-cols-2">
                {r.cells.map((c, j) => (
                  <div key={j} className="rounded-md bg-muted p-3">
                    <dt className="text-xs font-medium text-muted-foreground">{c.label}</dt>
                    <dd className="mt-0.5 text-sm">
                      {c.urls && c.urls.length ? (
                        <span className="flex flex-col gap-1">
                          {c.urls.map((f, k) => (
                            <a
                              key={k}
                              href={f.url}
                              target="_blank"
                              className="text-primary underline"
                            >
                              {f.name || "ملف"}
                            </a>
                          ))}
                        </span>
                      ) : c.url ? (
                        <a href={c.url} target="_blank" className="text-primary underline">
                          {c.text || "عرض الملف"}
                        </a>
                      ) : c.loc ? (
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${c.loc.lat}&mlon=${c.loc.lng}#map=15/${c.loc.lat}/${c.loc.lng}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-primary underline"
                        >
                          <Icon name="map-pin" className="h-4 w-4" /> {c.text}
                        </a>
                      ) : (
                        c.text || <span className="text-muted-foreground">—</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* مراجعة الرد: الحالة والتقييم والملاحظات الداخلية */}
              <ReviewBar
                review={reviewOf(r.id)}
                onChange={(patch) => saveReview(r.id, patch)}
              />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="grid h-12 w-12 place-items-center rounded-md bg-accent text-primary">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-lg font-bold">{value}</div>
      </div>
    </Card>
  );
}

function StatBlock({ q }: { q: QuestionStat }) {
  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold">{q.label}</h3>
        <span className="text-xs text-muted-foreground">{q.answered} إجابة</span>
      </div>

      {(q.kind === "distribution" || q.kind === "numeric") && q.buckets && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {q.kind === "distribution" && q.answered > 0 && (
            <Donut data={q.buckets} />
          )}
          <div className="flex-1 space-y-2">
            {q.average != null && (
              <p className="mb-2 text-sm text-muted-foreground">
                المتوسط: <bdi className="font-bold text-primary">{formatDecimal(q.average)}</bdi>
              </p>
            )}
            {q.buckets.map((b) => (
              <Bar key={b.label} label={b.label} count={b.count} total={q.answered} />
            ))}
          </div>
        </div>
      )}

      {q.kind === "grid" && q.gridRows && (
        <div className="space-y-3">
          {q.gridRows.map((gr) => (
            <div key={gr.row}>
              <p className="mb-1 text-sm font-medium">{gr.row}</p>
              <div className="space-y-1">
                {gr.cols.map((c) => (
                  <Bar key={c.label} label={c.label} count={c.count} total={q.answered} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {(q.kind === "text" || q.kind === "file" || q.kind === "location") && (
        <div className="space-y-1.5">
          {q.samples && q.samples.length > 0 ? (
            q.samples.map((s, i) => (
              <div key={i} className="rounded-md bg-muted px-3 py-2 text-sm">
                {s.url ? (
                  <a href={s.url} target="_blank" className="text-primary underline">
                    {s.text}
                  </a>
                ) : (
                  s.text
                )}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">لا توجد إجابات</p>
          )}
        </div>
      )}
    </Card>
  );
}

// لوحة التصنيف من السجلّ: خمسة رموز فقط، تتبع الوضعين الفاتح والداكن.
// كانت ثماني قيم hex حرفية من عائلات لونية مختلفة (القاعدة ١).
// ما زاد على خمسة تصنيفات يعيد استخدام اللوحة بالدور.
const PIE_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function Donut({ data }: { data: { label: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  if (total === 0) return null;
  const R = 42;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const segments = data
    .filter((d) => d.count > 0)
    .map((d, i) => {
      const frac = d.count / total;
      const seg = {
        color: PIE_COLORS[i % PIE_COLORS.length],
        dash: frac * C,
        gap: C - frac * C,
        offset: -offset * C,
        label: d.label,
        pct: frac * 100,
      };
      offset += frac;
      return seg;
    });
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
        {segments.map((s, i) => (
          <circle
            key={i}
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={s.color}
            strokeWidth="14"
            strokeDasharray={`${s.dash} ${s.gap}`}
            strokeDashoffset={s.offset}
          />
        ))}
      </svg>
      <div className="space-y-0.5 text-xs">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />
            <span className="max-w-[120px] truncate">{s.label}</span>
            <span className="text-muted-foreground">
              <bdi>{formatPercent(s.pct)}</bdi>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// جدول تقاطعي: توزيع الإجابات بين سؤالي اختيار (لتحليل العلاقة بينهما)
function CrossTab({
  stats,
  rows,
}: {
  stats: QuestionStat[];
  rows: ResponseRow[];
}) {
  const choice = stats.filter((s) => s.kind === "distribution");
  const [aId, setAId] = useState(choice[0]?.id || "");
  const [bId, setBId] = useState(choice[1]?.id || "");
  if (choice.length < 2) return null;

  const qa = choice.find((c) => c.id === aId);
  const qb = choice.find((c) => c.id === bId);
  if (!qa || !qb || aId === bId)
    return (
      <Card className="p-5">
        <CrossHead
          choice={choice}
          aId={aId}
          bId={bId}
          setAId={setAId}
          setBId={setBId}
        />
        <p className="mt-3 text-sm text-muted-foreground">اختر سؤالين مختلفين.</p>
      </Card>
    );

  // القيم المحتملة لكل سؤال من نتائج التحليل نفسها
  const aVals = (qa.buckets || []).map((b) => b.label);
  const bVals = (qb.buckets || []).map((b) => b.label);

  // نقرأ نص الخلية ونفصل الاختيارات المتعددة
  const valuesOf = (r: ResponseRow, label: string) => {
    const cell = r.cells.find((c) => c.label === label);
    if (!cell?.text) return [];
    return cell.text.split("، ").map((s) => s.trim()).filter(Boolean);
  };

  const matrix: Record<string, Record<string, number>> = {};
  for (const av of aVals) matrix[av] = Object.fromEntries(bVals.map((b) => [b, 0]));
  for (const r of rows) {
    for (const av of valuesOf(r, qa.label)) {
      if (!matrix[av]) continue;
      for (const bv of valuesOf(r, qb.label)) {
        if (matrix[av][bv] === undefined) continue;
        matrix[av][bv]++;
      }
    }
  }
  const colTotal = (bv: string) =>
    aVals.reduce((s, av) => s + (matrix[av]?.[bv] || 0), 0);
  const rowTotal = (av: string) =>
    bVals.reduce((s, bv) => s + (matrix[av]?.[bv] || 0), 0);
  const grand = aVals.reduce((s, av) => s + rowTotal(av), 0);

  return (
    <Card className="p-5">
      <CrossHead
        choice={choice}
        aId={aId}
        bId={bId}
        setAId={setAId}
        setBId={setBId}
      />
      <div className="mt-4">
        <Table className="min-w-[420px]">
          <TableCaption className="sr-only">
            جدول تقاطعي بين «<bdi>{qa.label}</bdi>» و«<bdi>{qb.label}</bdi>»
          </TableCaption>
          <TableHeader>
            <tr>
              <th scope="col" className="p-2 text-start text-xs text-muted-foreground">
                {qa.label} / {qb.label}
              </th>
              {bVals.map((bv) => (
                <th key={bv} scope="col" className="p-2 text-xs font-medium text-muted-foreground">
                  {bv}
                </th>
              ))}
              <th scope="col" className="p-2 text-xs text-muted-foreground">
                المجموع
              </th>
            </tr>
          </TableHeader>
          <TableBody>
            {aVals.map((av, i) => (
              <tr key={av} className={i % 2 ? "bg-muted/50" : ""}>
                <th scope="row" className="p-2 text-start text-sm font-medium text-foreground">
                  {av}
                </th>
                {bVals.map((bv) => {
                  const n = matrix[av]?.[bv] || 0;
                  return (
                    <td key={bv} className="p-2 text-center">
                      <span
                        className={
                          n > 0 ? "font-semibold text-primary" : "text-muted-foreground"
                        }
                      >
                        {n}
                      </span>
                    </td>
                  );
                })}
                <td className="p-2 text-center text-muted-foreground">{rowTotal(av)}</td>
              </tr>
            ))}
            <tr className="border-t border-border">
              <th scope="row" className="p-2 text-start text-xs text-muted-foreground">
                المجموع
              </th>
              {bVals.map((bv) => (
                <td key={bv} className="p-2 text-center text-muted-foreground">
                  {colTotal(bv)}
                </td>
              ))}
              <td className="p-2 text-center font-bold">{grand}</td>
            </tr>
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}

function CrossHead({
  choice,
  aId,
  bId,
  setAId,
  setBId,
}: {
  choice: QuestionStat[];
  aId: string;
  bId: string;
  setAId: (v: string) => void;
  setBId: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <h3 className="flex items-center gap-2 font-bold">
        <Icon name="table" className="h-5 w-5 text-primary" /> جدول تقاطعي
      </h3>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="crosstab-a">
          السؤال الأول
        </label>
        <select
          id="crosstab-a"
          className={cn(inputVariants(), "py-1 text-xs")}
          value={aId}
          onChange={(e) => setAId(e.target.value)}
        >
          {choice.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground">×</span>
        <label className="sr-only" htmlFor="crosstab-b">
          السؤال الثاني
        </label>
        <select
          id="crosstab-b"
          className={cn(inputVariants(), "py-1 text-xs")}
          value={bId}
          onChange={(e) => setBId(e.target.value)}
        >
          {choice.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// مراجعة الرد: حالة + تقييم بالنجوم + ملاحظات داخلية (تُحفظ تلقائيًا)
function ReviewBar({
  review,
  onChange,
}: {
  review: { status: string; rating: number; notes: string };
  onChange: (patch: Partial<{ status: string; rating: number; notes: string }>) => void;
}) {
  const [notes, setNotes] = useState(review.notes);
  const [openNotes, setOpenNotes] = useState(!!review.notes);
  const [savedAt, setSavedAt] = useState("");

  return (
    <div className="mt-4 border-t border-border pt-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">الحالة</span>
          <select
            className={cn(inputVariants(), "py-1 text-sm")}
            value={review.status}
            onChange={(e) => onChange({ status: e.target.value })}
          >
            {REVIEW_STATUSES.map((s) => (
              <option key={s} value={s}>
                {REVIEW_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">التقييم</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              title={`${n} من 5`}
              onClick={() => onChange({ rating: review.rating === n ? 0 : n })}
              className={
                n <= review.rating ? "text-warning" : "text-muted-foreground"
              }
            >
              <Icon name="star" className="h-4 w-4" />
            </button>
          ))}
        </div>

        <button
          onClick={() => setOpenNotes((o) => !o)}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <Icon name="edit" className="h-4 w-4" />
          {openNotes ? "إخفاء الملاحظات" : "ملاحظات داخلية"}
        </button>
        {savedAt && <span className="text-xs text-success-strong">حُفظ</span>}
      </div>

      {openNotes && (
        <textarea
          className={cn(inputVariants(), "h-auto py-2 mt-2 text-sm")}
          rows={3}
          placeholder="ملاحظات داخلية (لا تظهر للمستفيد)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => {
            if (notes !== review.notes) {
              onChange({ notes });
              setSavedAt(formatTime(new Date()));
            }
          }}
        />
      )}
    </div>
  );
}

// تحليلات الإكمال: معدّل الإكمال، زمن التعبئة، ونقاط التسرّب
function FunnelPanel({ funnel }: { funnel: FunnelStats }) {
  if (!funnel.started)
    return (
      <Card className="p-5 text-sm text-muted-foreground">
        <h3 className="mb-1 flex items-center gap-2 font-bold text-foreground">
          <Icon name="gauge" className="h-5 w-5 text-primary" /> تحليلات الإكمال
        </h3>
        لم تُسجَّل محاولات تعبئة بعد. تُحتسب من لحظة ضغط «البدء» في النماذج
        المنشورة.
      </Card>
    );

  const dur = (s: number | null) => (s == null ? "—" : formatDuration(s));
  const maxDrop = Math.max(1, ...funnel.dropOff.map((d) => d.count));

  return (
    <Card className="p-5">
      <h3 className="mb-4 flex items-center gap-2 font-bold">
        <Icon name="gauge" className="h-5 w-5 text-primary" /> تحليلات الإكمال
      </h3>
      <div className="grid gap-4 sm:grid-cols-4">
        <Metric label="بدأوا التعبئة" value={formatNumber(funnel.started)} />
        <Metric label="أكملوا" value={formatNumber(funnel.completed)} />
        <Metric
          label="معدّل الإكمال"
          value={funnel.rate == null ? "—" : isolate(formatPercent(funnel.rate))}
        />
        <Metric label="متوسط زمن التعبئة" value={dur(funnel.avgSeconds)} />
      </div>

      {funnel.rate != null && (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${funnel.rate}%` }}
          />
        </div>
      )}

      {funnel.dropOff.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-foreground">
            نقاط التسرّب — آخر سؤال وُصل إليه دون إكمال
          </p>
          <div className="space-y-1.5">
            {funnel.dropOff.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-40 shrink-0 truncate text-muted-foreground">
                  {d.label}
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-warning"
                    style={{ width: `${(d.count / maxDrop) * 100}%` }}
                  />
                </div>
                <span className="w-8 text-end text-xs text-muted-foreground">
                  {d.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-lg font-bold">{value}</div>
    </div>
  );
}

function TimelineChart({ data }: { data: { label: string; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <Card className="p-5">
      <h3 className="mb-4 flex items-center gap-2 font-bold">
        <Icon name="trend-up" className="h-5 w-5 text-primary" /> الردود عبر الزمن
      </h3>
      <div className="flex items-end gap-1.5 overflow-x-auto pb-1" style={{ height: 140 }}>
        {data.map((d) => (
          <div key={d.label} className="flex min-w-[28px] flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-bold text-primary">{d.count}</span>
            <div
              className="w-full rounded-t-md bg-primary"
              style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count ? 4 : 0 }}
            />
            <span className="whitespace-nowrap text-xs text-muted-foreground">{d.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Bar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-xs">
        <span className="truncate">{label}</span>
        <span className="text-muted-foreground">
          <bdi>{formatNumber(count)}</bdi> (<bdi>{formatPercent(pct)}</bdi>)
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
