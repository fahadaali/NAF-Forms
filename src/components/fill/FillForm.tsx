"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Progress } from "@/components/ui/progress";
import QuestionInput from "@/components/QuestionInput";
import { Icon } from "@/components/ui/Icon";
import {
  youtubeEmbed,
  isInputQuestion,
  isHiddenField,
  computeVisibleQuestions,
  validateAnswer,
} from "@/lib/utils";
import type { FormDTO } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ownerTheme, bgStyle, fgStyle } from "@/lib/form-theme";
import { formatCount, formatClock, formatNumber, COUNT_FORMS } from "@/lib/naf-format";

type Phase = "intro" | "question" | "done";

/**
 * الغلاف: بوابة كلمة المرور ثم الجسم.
 *
 * الجسم لا يُركَّب إلا ومعه النموذج كاملًا، لأن `baseOrder` و`steps` تُحسبان
 * مرة واحدة عند التركيب. فالبوابة غلافٌ لا فرعٌ داخل الجسم — ولو كانت فرعًا
 * لركّب الجسم على أسئلة فارغة ثم بقي عليها.
 */
export default function FillForm({
  form,
  locked = false,
}: {
  form: FormDTO;
  locked?: boolean;
}) {
  const [unlockedForm, setUnlockedForm] = useState<FormDTO | null>(null);
  const [password, setPassword] = useState("");

  if (locked && !unlockedForm)
    return (
      <PasswordGate
        form={form}
        password={password}
        setPassword={setPassword}
        onUnlock={setUnlockedForm}
      />
    );

  return <FillBody form={unlockedForm ?? form} password={password} />;
}

/** بوابة كلمة المرور — تنادي الخادم، ولا تعرف من النموذج إلا عنوانه. */
function PasswordGate({
  form,
  password,
  setPassword,
  onUnlock,
}: {
  form: FormDTO;
  password: string;
  setPassword: (v: string) => void;
  onUnlock: (f: FormDTO) => void;
}) {
  const [pwError, setPwError] = useState("");
  const [checking, setChecking] = useState(false);
  const theme = ownerTheme(form.settings.theme);
  const accent = theme.primary;

  async function unlock() {
    setChecking(true);
    setPwError("");
    try {
      const res = await fetch(`/api/f/${form.slug}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.ok && data.form) onUnlock(data.form as FormDTO);
      else setPwError(data?.error || "كلمة المرور غير صحيحة");
    } catch {
      setPwError("تعذّر الاتصال. تحقق من الشبكة وأعد المحاولة");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div
      style={{ ...bgStyle(theme.background), ...fgStyle(theme.text) }}
      className="naf-light grid flex-1 place-items-center bg-background px-4 text-foreground"
    >
      <div
        className="w-full max-w-sm rounded-lg bg-card p-8 text-center shadow-xl"
        style={bgStyle(theme.cardBg)}
      >
        <div className="mb-3 flex justify-center text-muted-foreground">
          <Icon name="password" className="h-12 w-12" />
        </div>
        <h1 className="text-xl font-bold">{form.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          هذا النموذج محمي بكلمة مرور. أدخلها للمتابعة.
        </p>
        <Input
          type="password"
          className="mt-5 text-center"
          placeholder="كلمة المرور"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !checking && unlock()}
          autoFocus
        />
        {pwError && (
          <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-destructive-strong">
            <Icon name="alert" className="h-4 w-4" /> {pwError}
          </p>
        )}
        <button
          onClick={unlock}
          disabled={checking || !password}
          className="mt-4 w-full rounded-sm bg-primary px-6 py-3 font-bold text-primary-foreground shadow-lg disabled:opacity-50"
          style={bgStyle(accent)}
        >
          {checking ? "جارٍ التحقق…" : "دخول"}
        </button>
      </div>
    </div>
  );
}

function FillBody({ form, password }: { form: FormDTO; password: string }) {
  const s = form.settings;
  const theme = ownerTheme(s.theme);
  const behavior = s.behavior || {};
  const cardMode = behavior.oneQuestionPerCard !== false;

  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [error, setError] = useState("");
  const [anim, setAnim] = useState("animate-card-in");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score?: number;
    total?: number;
    passed?: boolean;
    review?: any[];
    responseId?: string;
  } | null>(null);

  // إعدادات الاختبار: خلط الأسئلة والمؤقّت
  const exam = s.exam || {};
  const timeLimit = form.type === "EXAM" ? exam.timeLimitMin : null;
  const [remaining, setRemaining] = useState<number | null>(null);

  // جمع بريد المستفيد
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [hp, setHp] = useState(""); // مصيدة سبام

  // تتبّع الزيارة (تحليلات الإكمال) + المسودّة + حصص الخيارات
  const visitId = useRef<string | null>(null);
  const [draftToken, setDraftToken] = useState<string | null>(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [quotaRemaining, setQuotaRemaining] = useState<
    Record<string, Record<string, number>>
  >({});

  // التعبئة المسبقة من الرابط + قيم الحقول المخفية (مرة واحدة عند التحميل)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const seed: Record<string, any> = {};
    for (const q of form.questions) {
      const cfg = q.config || {};
      if (isHiddenField(q.type)) {
        const fromUrl = cfg.paramName ? sp.get(cfg.paramName) : null;
        const val = fromUrl ?? cfg.defaultValue ?? "";
        if (val !== "") seed[q.id] = val;
      } else if (cfg.prefillKey) {
        const val = sp.get(cfg.prefillKey);
        if (val !== null && val !== "") seed[q.id] = val;
      }
    }
    /* قراءةٌ من الرابط عند التركيب: `window.location` غير موجود في الخادم،
       فلا تصلح مهيّئاً للحالة دون اختلافٍ في الترطيب. فتُكتب هنا مرّة واحدة. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (Object.keys(seed).length) setAnswers((a) => ({ ...seed, ...a }));

    // استئناف مسودّة محفوظة
    const token = sp.get("resume");
    if (token) {
      setDraftToken(token);
      fetch(`/api/f/${form.slug}/draft?token=${encodeURIComponent(token)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!d?.ok) return;
          setAnswers((a) => ({ ...a, ...(d.answers || {}) }));
          if (d.email) setEmail(d.email);
        })
        .catch(() => {});
    }

    // المتبقي من حصص الخيارات
    fetch(`/api/f/${form.slug}/quotas`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.remaining && setQuotaRemaining(d.remaining))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ترتيب الأسئلة (مع خلطها للاختبارات عند التفعيل) — يُحسب مرة واحدة.
  // نخلط أسئلة الإدخال فقط ونُبقي العناصر التنسيقية (أقسام/فواصل/صور/فيديو)
  // في مواضعها حتى لا تنكسر بنية الأقسام والصفحات.
  /* في `useState` بمهيّئٍ كسول لا في `useMemo`: React لا يضمن إبقاء قيمة
     `useMemo`، فقد يعيد حسابها فيُعاد خلط الأسئلة أثناء الاختبار. والحالة
     تُحسب مرّة واحدة طول عمر المكوّن. */
  const [baseOrder] = useState(() => {
    let arr = [...form.questions];

    if (form.type === "EXAM" && exam.shuffle) {
      const idxs = arr
        .map((q, i) => (isInputQuestion(q.type) ? i : -1))
        .filter((i) => i >= 0);
      const picked = idxs.map((i) => arr[i]);
      for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
      idxs.forEach((pos, k) => (arr[pos] = picked[k]));
    }

    // بنك أسئلة: اختيار عدد محدّد عشوائيًا من أسئلة الاختبار
    const want = Number(exam.questionCount ?? 0);
    if (form.type === "EXAM" && want > 0) {
      const inputs = arr.filter((q) => isInputQuestion(q.type));
      if (want < inputs.length) {
        const pool = [...inputs];
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const keep = new Set(pool.slice(0, want).map((q) => q.id));
        // نُبقي العناصر التنسيقية وأسئلة العيّنة المختارة فقط
        arr = arr.filter((q) => !isInputQuestion(q.type) || keep.has(q.id));
      }
    }
    return arr;
  });

  // تطبيق المنطق الشرطي (على مستوى السؤال والقسم): عرض العناصر المتحقّقة شروطها
  const questions = computeVisibleQuestions(baseOrder, answers);

  // تقسيم العناصر إلى بطاقات (steps): يمكن أن تحتوي البطاقة أكثر من عنصر/سؤال.
  // إن وُجدت فواصل صفحات (PAGE_BREAK) نجمّع ما بينها في بطاقة واحدة،
  // وإلا فبطاقة لكل عنصر (النمط الافتراضي).
  const steps = useMemo(() => {
    // الحقول المخفية تُسجَّل دون أن تُعرض، فلا تُحتسب بطاقة
    const shown = questions.filter((q) => !isHiddenField(q.type));
    const hasBreaks = shown.some((q) => q.type === "PAGE_BREAK");
    if (hasBreaks) {
      const pages: (typeof shown)[] = [];
      let cur: typeof shown = [];
      for (const q of shown) {
        if (q.type === "PAGE_BREAK") {
          pages.push(cur);
          cur = [];
        } else cur.push(q);
      }
      pages.push(cur);
      return pages.filter((p) => p.length > 0);
    }
    return shown
      .filter((q) => q.type !== "PAGE_BREAK")
      .map((q) => [q] as typeof shown);
  }, [questions]);

  const safeStep = Math.min(step, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStep] || [];

  /* ═══ ترقيم الأسئلة على مستوى النموذج ═══

     كان الرقم فهرسَ العنصر **داخل البطاقة**، والنمط الافتراضي بطاقة لكل
     سؤال — فكانت كل بطاقة في النموذج تقول «سؤال 1». وفي وضع الصفحة
     الواحدة كان الفهرس يعدّ الأقسام والصور والفيديو معها، فيقفز الترقيم:
     سؤال 1 ثم قسم ثم سؤال 3.

     فالرقم من خريطة تُبنى على الأسئلة الظاهرة، وتعدّ أسئلة الإدخال وحدها. */
  const numberOf = useMemo(() => {
    const map = new Map<string, number>();
    let n = 0;
    for (const q of questions) if (isInputQuestion(q.type)) map.set(q.id, ++n);
    return map;
  }, [questions]);

  /* جذر الصفحة: فاتحٌ دائماً (‎.naf-light‎)، وألوانه من الرموز ما لم يختر صاحب
     النموذج غيرها. */
  const pageStyle = { ...bgStyle(theme.background), ...fgStyle(theme.text) };
  const pageClass = "naf-light flex-1 bg-background text-foreground";
  /* لون التمييز من صاحب النموذج إن اختاره (الاستثناء الخامس في CLAUDE.md §1)،
     وإلا فـ‎--primary‎. والنصّ عليه ‎text-primary-foreground‎ في الحالتين:
     التباين بينهما شرطٌ يُفحص عند الحفظ. */
  const accent = theme.primary;

  // تحقق من بطاقة كاملة (قد تضم عدة أسئلة)
  function validateStep(stepQs: typeof questions): boolean {
    for (const q of stepQs) {
      if (!isInputQuestion(q.type)) continue;
      const err = validateAnswer(q.type, q.config || {}, answers[q.id], q.required);
      if (err) {
        setError(stepQs.length > 1 ? `«${q.label}»: ${err}` : err);
        return false;
      }
    }
    return true;
  }

  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function clearAdvance() {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }

  function goNext() {
    clearAdvance();
    if (currentStep.length && !validateStep(currentStep)) return;
    setError("");
    if (safeStep < steps.length - 1) {
      setAnim("animate-card-in");
      setStep(safeStep + 1);
    } else {
      submit();
    }
  }
  function goBack() {
    clearAdvance();
    setError("");
    if (safeStep > 0) {
      setStep(safeStep - 1);
    } else {
      setPhase("intro");
    }
  }

  // مرجع دائم لأحدث goNext حتى يستدعيه مؤقّت الانتقال التلقائي بقيمة محدّثة
  const goNextRef = useRef(goNext);
  useLayoutEffect(() => {
    goNextRef.current = goNext;
  });

  // الانتقال التلقائي عند اختيار إجابة واحدة (اختيار من متعدد) أو الموافقة
  // — فقط عندما تحتوي البطاقة سؤالًا واحدًا.
  function maybeAutoAdvance(q: (typeof questions)[number], val: any) {
    if (!cardMode || behavior.autoAdvance === false) return;
    if (currentStep.length !== 1) return;
    if (safeStep >= steps.length - 1) return; // لا ننتقل تلقائيًا في آخر بطاقة
    const eligible =
      (q.type === "MULTIPLE_CHOICE" &&
        typeof val === "string" &&
        (q.config?.options || []).includes(val)) ||
      (q.type === "IMAGE_CHOICE" && typeof val === "string" && val !== "") ||
      (q.type === "CONSENT" && val === true);
    if (!eligible) return;
    clearAdvance();
    advanceTimer.current = setTimeout(() => goNextRef.current(), 350);
  }

  async function submit() {
    // تحقق نهائي من كل البطاقات: ننتقل لأول بطاقة بها خطأ
    for (let i = 0; i < steps.length; i++) {
      if (!validateStep(steps[i])) {
        setStep(i);
        setPhase("question");
        return;
      }
    }
    setSubmitting(true);
    const res = await fetch(`/api/f/${form.slug}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        password,
        email,
        hp,
        visitId: visitId.current,
        draftToken,
        // الأسئلة المعروضة فعلًا (يلزم الخادم عند تفعيل بنك الأسئلة العشوائي)
        askedIds: baseOrder
          .filter((q) => isInputQuestion(q.type))
          .map((q) => q.id),
      }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "تعذّر الإرسال");
      return;
    }
    const data = await res.json();
    setResult({
      score: data.score,
      total: data.total,
      passed: data.passed,
      review: data.review,
      responseId: data.responseId,
    });
    setPhase("done");
  }

  // مؤقّت الاختبار: العدّ التنازلي والتسليم التلقائي عند انتهاء الوقت
  useEffect(() => {
    if (phase !== "question" || !timeLimit || remaining === null) return;
    if (remaining <= 0) return;
    const id = setTimeout(() => setRemaining((r) => (r ?? 0) - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, remaining, timeLimit]);

  useEffect(() => {
    if (remaining === 0 && phase === "question" && !submitting) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  // تسجيل آخر سؤال وُصل إليه (لحساب نقاط التسرّب)
  useEffect(() => {
    if (phase !== "question" || !visitId.current) return;
    const first = currentStep[0];
    if (!first) return;
    fetch(`/api/f/${form.slug}/visit`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId: visitId.current, questionId: first.id }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, safeStep]);

  // حفظ الإجابات ومتابعتها لاحقًا برابط استئناف
  async function saveForLater() {
    setSavingDraft(true);
    const res = await fetch(`/api/f/${form.slug}/draft`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers, email, token: draftToken }),
    });
    setSavingDraft(false);
    if (!res.ok) {
      setError("تعذّر حفظ المسودة");
      return;
    }
    const d = await res.json();
    setDraftToken(d.token);
    const url = `${window.location.origin}/f/${form.slug}?resume=${d.token}`;
    setResumeUrl(url);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* النسخ اختياري */
    }
  }

  // ===== شاشة النهاية =====
  if (phase === "done") {
    const after = s.afterSubmit || {};
    return (
      <div style={pageStyle} className={`${pageClass} grid place-items-center px-4`}>
        <div
          className="w-full max-w-lg rounded-lg bg-card p-10 text-center shadow-xl"
          style={bgStyle(theme.cardBg)}
        >
          <div className="mb-4 flex justify-center text-success">
            <Icon name="check-circle" className="h-16 w-16" />
          </div>
          <h1 className="text-2xl font-bold">{after.title}</h1>
          <p className="mt-3 text-muted-foreground">{after.message}</p>
          {after.showScore && result?.total ? (
            <div
              className="mx-auto mt-6 inline-block rounded-md px-8 py-4 bg-primary text-primary-foreground"
              style={bgStyle(accent)}
            >
              {/* «الدرجة: ‹س› من ‹ص›» — naf-terms «الاستبانات — قرارات المنصة». */}
              <div className="text-sm opacity-90">الدرجة</div>
              <div className="text-3xl font-bold">
                <bdi>{formatNumber(result.score ?? 0)}</bdi> من <bdi>{formatNumber(result.total)}</bdi>
              </div>
            </div>
          ) : null}

          {result?.passed !== undefined && after.showScore && (
            <div
              className={`mx-auto mt-4 inline-block rounded-full px-6 py-2 text-sm font-bold ${
                result.passed
                  ? "bg-success-soft text-success-strong"
                  : "bg-destructive-soft text-destructive-strong"
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <Icon
                  name={result.passed ? "check-circle" : "x-circle"}
                  className="h-4 w-4"
                />
                {result.passed ? "اجتزت" : "لم تجتز"}
              </span>
            </div>
          )}

          {result?.review && result.review.length > 0 && (
            <div className="mt-6 space-y-2 text-start">
              <h3 className="font-bold">مراجعة الإجابات</h3>
              {result.review.map((r: any, i: number) => (
                <div
                  key={i}
                  className={`rounded-md border p-3 text-sm ${
                    r.correct
                      ? "border-success/30 bg-success-soft"
                      : "border-destructive/30 bg-destructive-soft"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-semibold">
                    <Icon
                      name={r.correct ? "check-circle" : "x-circle"}
                      className={`h-4 w-4 ${r.correct ? "text-success-strong" : "text-destructive-strong"}`}
                    />
                    {r.label}
                  </div>
                  {!r.correct && (
                    <div className="mt-1 text-xs text-muted-foreground">
                      إجابتك:{" "}
                      <bdi>
                        {String(
                          Array.isArray(r.your) ? r.your.join("، ") : r.your
                        ) || "—"}
                      </bdi>
                      {" · "}الصحيحة:{" "}
                      <bdi>
                        {String(
                          Array.isArray(r.correctAnswer)
                            ? r.correctAnswer.join("، ")
                            : r.correctAnswer
                        )}
                      </bdi>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* شهادة الاختبار للناجحين */}
          {form.type === "EXAM" &&
            s.exam?.certificate &&
            result?.passed !== false &&
            result?.responseId && (
              <a
                href={`/certificate/${result.responseId}`}
                target="_blank"
                className="mt-6 inline-flex items-center gap-2 rounded-sm px-6 py-3 font-bold bg-primary text-primary-foreground shadow-lg"
                style={bgStyle(accent)}
              >
                <Icon name="certificate" className="h-5 w-5" /> استلام الشهادة
              </a>
            )}

          {after.redirectUrl && (
            <a
              href={after.redirectUrl}
              className="mt-6 inline-flex items-center gap-1 font-medium text-primary underline"
              style={fgStyle(accent)}
            >
              متابعة <Icon name="external-link" className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // ===== المقدمة =====
  if (phase === "intro") {
    const cover = s.cover || {};
    const content = s.content || {};
    const embed = youtubeEmbed(cover.youtubeUrl);
    return (
      <div style={pageStyle} className={`${pageClass} px-4 py-10`}>
        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-lg bg-card shadow-xl" style={bgStyle(theme.cardBg)}>
            {cover.imageUrl && (
              <img src={cover.imageUrl} alt="" className="h-48 w-full object-cover" />
            )}
            <div className="p-8">
              {cover.logoUrl && (
                <img src={cover.logoUrl} alt="" className="mb-4 h-14 object-contain" />
              )}
              <h1 className="text-3xl font-bold">{form.title}</h1>
              {form.description && (
                <p className="mt-3 whitespace-pre-line text-muted-foreground">{form.description}</p>
              )}

              {embed && (
                <iframe className="mt-5 aspect-video w-full rounded-md" src={embed} allowFullScreen />
              )}

              {content.links && content.links.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {content.links.map((l, i) => (
                    <a
                      key={i}
                      href={l.url}
                      target="_blank"
                      className="chip inline-flex items-center gap-1.5 border border-primary text-primary"
                      style={accent ? { borderColor: accent, color: accent } : undefined}
                    >
                      <Icon name="link" className="h-4 w-4" />
                      {l.label || l.url}
                    </a>
                  ))}
                </div>
              )}

              {content.files && content.files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {content.files.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-md border border-border px-4 py-2.5 text-sm"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Icon name="paperclip" className="h-4 w-4 shrink-0" />
                        {f.name}
                      </span>
                      <span className="flex gap-3">
                        <a href={f.url} target="_blank" className="text-primary underline" style={fgStyle(accent)}>
                          عرض
                        </a>
                        {f.downloadable && (
                          <a href={f.url} download className="text-primary underline" style={fgStyle(accent)}>
                            تنزيل
                          </a>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {behavior.collectEmail && (
                <div className="mt-6 text-start">
                  <label className="label">
                    بريدك الإلكتروني <span className="text-destructive-strong">*</span>
                  </label>
                  <Input
                    type="email"
                    dir="ltr"
                    className="text-start"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError("");
                    }}
                  />
                  {emailError && (
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-destructive-strong">
                      <Icon name="alert" className="h-4 w-4" /> {emailError}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={() => {
                  if (questions.length === 0) return;
                  if (
                    behavior.collectEmail &&
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                  ) {
                    setEmailError("أدخل بريداً إلكترونياً صحيحاً");
                    return;
                  }
                  setPhase("question");
                  setStep(0);
                  // المؤقّت يبدأ مع الحدث نفسه، لا في effect يكتب الحالة بعد الرسم.
                  if (timeLimit && remaining === null) setRemaining(timeLimit * 60);
                  // بدء تتبّع الزيارة (لا يعطّل التعبئة إن فشل)
                  fetch(`/api/f/${form.slug}/visit`, { method: "POST" })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((d) => {
                      if (d?.visitId) visitId.current = d.visitId;
                    })
                    .catch(() => {});
                }}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-lg font-bold bg-primary text-primary-foreground shadow-lg transition hover:opacity-90"
                style={bgStyle(accent)}
              >
                البدء
                <Icon name="arrow-left" className="h-5 w-5" />
              </button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {formatCount(
                  questions.filter((q) => isInputQuestion(q.type)).length,
                  COUNT_FORMS.question,
                )}{" "}
                · اضغط <bdi>Enter</bdi> للانتقال
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== وضع كل الأسئلة في صفحة واحدة =====
  if (!cardMode) {
    return (
      <div style={pageStyle} className={`${pageClass} px-4 py-10`}>
        <div className="mx-auto max-w-2xl space-y-4">
          <h1 className="text-2xl font-bold">{form.title}</h1>
          {questions
            .filter((q) => q.type !== "PAGE_BREAK")
            .map((q) => (
              <div key={q.id} className="rounded-lg bg-card p-6 shadow-sm" style={bgStyle(theme.cardBg)}>
                <QuestionCard q={q} number={numberOf.get(q.id)} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} accent={accent} />
              </div>
            ))}
          {error && (
            <Alert variant="destructive">
              <Icon name="alert" className="h-5 w-5" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <button
            onClick={submit}
            disabled={submitting}
            className="w-full rounded-sm px-6 py-3.5 text-lg font-bold bg-primary text-primary-foreground shadow-lg"
            style={bgStyle(accent)}
          >
            {submitting ? "جارٍ الإرسال…" : "إرسال"}
          </button>
        </div>
      </div>
    );
  }

  // ===== وضع البطاقات (بطاقة واحدة قد تضم عدة أسئلة/عناصر) =====
  const multi = currentStep.length > 1;
  return (
    <div
      style={pageStyle}
      className={`${pageClass} flex flex-col px-4 py-6`}
      onKeyDown={(e) => {
        // في البطاقات متعددة الأسئلة لا ننتقل بمفتاح Enter تلقائيًا
        if (
          !multi &&
          e.key === "Enter" &&
          (e.target as HTMLElement).tagName !== "TEXTAREA"
        ) {
          e.preventDefault();
          goNext();
        }
      }}
    >
      {/* مصيدة سبام مخفية عن المستخدم */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
        // خاصية منطقية: القاعدة ٢ تمنع `left` في CSS الصِرف كما تمنع `left-*`
        style={{ position: "absolute", insetInlineStart: "-9999px", opacity: 0 }}
        aria-hidden
      />
      {behavior.showProgress !== false && (
        <div className="mx-auto w-full max-w-2xl">
          {/* Progress من السجلّ. ولون صاحب النموذج يصل إلى امتلائه عبر
              `--primary` على الشريط نفسه — استثناء ألوان الصفحة العامة. */}
          <Progress
            value={safeStep + 1}
            max={steps.length}
            aria-label={`التقدّم: ${safeStep + 1} من ${steps.length}`}
            style={accent ? ({ "--primary": accent } as CSSProperties) : undefined}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              <bdi>{safeStep + 1}</bdi> من <bdi>{steps.length}</bdi>
            </span>
            {timeLimit && remaining !== null && (
              <span
                className={`inline-flex items-center gap-1 font-bold ${remaining <= 30 ? "text-destructive-strong" : ""}`}
                dir="ltr"
              >
                <Icon name="timer" className="h-4 w-4" />
                <bdi className="tabular-nums">{formatClock(remaining)}</bdi>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 items-center justify-center py-6">
        <div key={safeStep} className={`w-full max-w-2xl rounded-lg bg-card p-8 shadow-xl ${anim}`} style={bgStyle(theme.cardBg)}>
          <div className={multi ? "space-y-8 divide-y divide-border" : ""}>
            {currentStep.map((q, i) => (
              <div key={q.id} className={multi && i > 0 ? "pt-6" : ""}>
                <QuestionCard
                  q={q}
                  number={numberOf.get(q.id)}
                  value={answers[q.id]}
                  onChange={(v) => {
                    setAnswers((a) => ({ ...a, [q.id]: v }));
                    setError("");
                    maybeAutoAdvance(q, v);
                  }}
                  accent={accent}
                  remaining={quotaRemaining[q.id]}
                />
              </div>
            ))}
          </div>
          {error && (
            <Alert variant="destructive" className="mt-4">
              <Icon name="alert" className="h-5 w-5" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* حفظ ومتابعة لاحقًا */}
          {behavior.allowSaveResume && (
            <div className="mt-6 rounded-md bg-muted p-3 text-sm">
              <button
                onClick={saveForLater}
                disabled={savingDraft}
                className="inline-flex items-center gap-1.5 font-medium text-primary disabled:opacity-60"
                style={fgStyle(accent)}
              >
                <Icon name="save" className="h-4 w-4" />
                {savingDraft ? "جارٍ الحفظ…" : "حفظ ومتابعة لاحقاً"}
              </button>
              {resumeUrl && (
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground">
                    بهذا الرابط تتابع التعبئة لاحقاً، وقد نُسخ تلقائياً:
                  </p>
                  <Input size="sm"
                    readOnly
                    dir="ltr"
                    value={resumeUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    className="mt-1"
                  />
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            {behavior.allowBack !== false ? (
              <button
                onClick={goBack}
                className="inline-flex items-center gap-1.5 rounded-sm px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted"
              >
                <Icon name="arrow-right" className="h-4 w-4" /> السابق
              </button>
            ) : (
              <span />
            )}
            <button
              onClick={goNext}
              disabled={submitting}
              className="rounded-sm px-8 py-3 font-bold bg-primary text-primary-foreground shadow-lg transition hover:opacity-90"
              style={bgStyle(accent)}
            >
              {submitting ? (
                "جارٍ الإرسال…"
              ) : safeStep === steps.length - 1 ? (
                <span className="inline-flex items-center gap-1.5">
                  إرسال <Icon name="check" className="h-4 w-4" />
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  التالي <Icon name="arrow-left" className="h-4 w-4" />
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuestionCard({
  q,
  number,
  value,
  onChange,
  accent,
  remaining,
}: {
  q: FormDTO["questions"][number];
  /** رقم السؤال في النموذج — غائب للعناصر التنسيقية فلا يُعرض لها رأس. */
  number?: number;
  value: any;
  onChange: (v: any) => void;
  accent?: string;
  remaining?: Record<string, number>;
}) {
  if (q.type === "SECTION") {
    return (
      <div>
        {q.label && (
          <h2 className="text-2xl font-bold text-primary" style={fgStyle(accent)}>
            {q.label}
          </h2>
        )}
        {q.description && (
          <p className="mt-2 whitespace-pre-line text-muted-foreground">{q.description}</p>
        )}
      </div>
    );
  }

  if (q.type === "IMAGE") {
    const url = q.config?.url;
    return (
      <div>
        {q.label && <h2 className="mb-3 text-xl font-bold">{q.label}</h2>}
        {url ? (
          <img
            src={url}
            alt={q.config?.caption || ""}
            className="mx-auto max-h-105 w-full rounded-md object-contain"
          />
        ) : (
          <div className="grid h-48 place-items-center rounded-md bg-muted text-muted-foreground">
            <Icon name="image" className="h-10 w-10" />
          </div>
        )}
        {q.config?.caption && (
          <p className="mt-3 text-center text-sm text-muted-foreground">{q.config.caption}</p>
        )}
        {q.description && (
          <p className="mt-2 whitespace-pre-line text-muted-foreground">{q.description}</p>
        )}
      </div>
    );
  }

  if (q.type === "VIDEO") {
    const embed = youtubeEmbed(q.config?.youtubeUrl);
    const fileUrl = q.config?.url;
    return (
      <div>
        {q.label && <h2 className="mb-3 text-xl font-bold">{q.label}</h2>}
        {embed ? (
          <iframe className="aspect-video w-full rounded-md" src={embed} allowFullScreen />
        ) : fileUrl ? (
          <video src={fileUrl} controls className="w-full rounded-md" />
        ) : (
          <div className="grid h-48 place-items-center rounded-md bg-muted text-muted-foreground">
            <Icon name="q-video" className="h-10 w-10" />
          </div>
        )}
        {q.config?.caption && (
          <p className="mt-3 text-center text-sm text-muted-foreground">{q.config.caption}</p>
        )}
        {q.description && (
          <p className="mt-2 whitespace-pre-line text-muted-foreground">{q.description}</p>
        )}
      </div>
    );
  }

  return (
    <div>
      {number !== undefined && (
        <div className="mb-1 text-sm font-medium text-primary" style={fgStyle(accent)}>
          سؤال <bdi>{number}</bdi>
        </div>
      )}
      <h2 className="text-xl font-bold">
        {q.label}
        {q.required && <span className="ms-1 text-destructive-strong">*</span>}
      </h2>
      {q.description && <p className="mt-1.5 text-sm text-muted-foreground">{q.description}</p>}
      <div className="mt-5">
        <QuestionInput
          question={q}
          value={value}
          onChange={onChange}
          accent={accent}
          remaining={remaining}
        />
      </div>
    </div>
  );
}
