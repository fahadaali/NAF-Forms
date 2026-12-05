# الأرقام والتواريخ والمبالغ: ما يُنسَّق يدوياً

**المرجع:** `naf-format` في v2.20.0 (`registry/naf/lib/format.ts`). يضيف إلى نسخة المنصة المحلية (`src/lib/naf-format.ts`، وهي v1) هذه الدوال: `formatCount` و`COUNT_FORMS` و`formatDecimal` و`formatPercent` و`formatDayHeading` و`formatSar` و`formatUsd` و`formatCurrency`. والنسخة المحلية تُستبدل.

**المبالغ:** لا مبلغ في المنصة. لا ريال ولا `ر.س` ولا `U+20C1`، ولا حقل عملة بين أنواع الأسئلة. البنود ١١ وقواعد `naf-currency` لا تنطبق اليوم.

**التاريخ الهجري:** لا تواريخ قضائية، والميلادي وحده صحيح هنا.

## ١. دوال محلية تكرّر `naf-format`

| الموضع | الدالة | الحكم |
|---|---|---|
| `lib/utils.ts:109` | `formatDateTime` (تغلّف `formatDate` و`formatTime`) | مكرّرة. في v2.20.0 `formatDateTime` من السجلّ. عالية |
| `lib/utils.ts:123` | `bidi()` (عزل بـFSI وPDI) | مقترحة للسجلّ منذ v1 ولم تُسجَّل. وفي السجلّ `isolate()` بالمعنى نفسه. متوسطة: يُتحقق أن `isolate` تكتب المحرفين نفسيهما |
| `lib/utils.ts:139` | `${lat.toFixed(5)}, ${lng.toFixed(5)}` | إحداثيات الموقع في النص والتصدير. ← ق١١ |

## ٢. أرقام تُكتب بلا دالة

| الموضع | ما يُكتب | البديل | الثقة |
|---|---|---|---|
| `ResponsesDashboard.tsx:433` | `q.average.toFixed(2)` (متوسط المقياس) | `formatDecimal` | عالية |
| `forms/[formId]/responses/page.tsx:239` | `` `${(sum / counted).toFixed(1)}%` `` (متوسط درجات الاختبار) | `formatPercent` | عالية |
| `forms/[formId]/responses/page.tsx:248` | `Math.round(completed / started * 100)` ثم `%` | `formatPercent` | عالية |
| `ResponsesDashboard.tsx:508,535,832,841,860,897,908,914,918` | `Math.round(...*100)` و`{x}%` في 9 مواضع | `formatPercent` | عالية |
| `FillForm.tsx:432,791` | نسبة التقدّم | عرض الشريط ليس نصاً، فيبقى. و`aria-valuenow` رقم | عالية |
| `MapPicker.tsx:168` | `lat.toFixed(5)` داخل `<bdi>` | ← ق١١ | منخفضة |
| `FillForm.tsx:492` | `{result.score} / {result.total}` **بلا عزل** | `formatNumber` داخل `<bdi>`، والصيغة «‹n› من ‹m›»؟ ← ق١٠ | عالية للعزل، ومنخفضة للصيغة |
| `certificate/[responseId]/page.tsx:64` | `{score} / {total}` داخل `<bdi>` | `formatNumber`. والصيغة تتبع ق١٠ | متوسطة |
| `FillForm.tsx:803–804` | عدّاد الاختبار `mm:ss` بـ`padStart` | لا دالة مدّة في السجلّ. ← ق٩ | منخفضة |
| `ResponsesDashboard.tsx:816–818` | `‹m› د ‹s› ث` (اختصاران) | لا دالة مدّة، والاختصاران غير مسجّلين. ← ق٩ | منخفضة |
| `submit/route.ts:289` (بريد) | `إجمالي الردود الآن: ${respCount}` بلا `formatNumber` | `formatNumber`. والعدد يقف وحده بعد النقطتين، فلا حاجة إلى `formatCount` | عالية |
| `QuestionInput.tsx:671` | `{cfg.maxSizeMB ?? 10}MB` | وحدة لاتينية ملتصقة بالرقم. ← ق٩ | منخفضة |

## ٣. عددٌ قبل معدوده (`formatCount` و`COUNT_FORMS`)

كل صف هنا يكتب صيغة واحدة بعد الرقم، فيصحّ في بعض الأعداد ويخطئ في أكثرها. **ولا معدود منها في `COUNT_FORMS` v2.20.0**، عدا `result` و`page` و`field` و`item`.

| الموضع | العبارة اليوم | المعدود | في `COUNT_FORMS`؟ | خطأ ظاهر عند |
|---|---|---|---|---|
| `app/page.tsx:87` | `‹N› نموذج` (بطاقة المشروع) | نموذج | **لا** | 2 (نموذجان)، 3 (نماذج) |
| `app/page.tsx:123` | `‹N› سؤال` (بطاقة القالب) | سؤال | **لا** | 2، 3–10 (أسئلة)، 11+ (سؤالاً) |
| `projects/[projectId]/page.tsx:107` | `‹N› سؤال ·` | سؤال | **لا** | كما سبق |
| `projects/[projectId]/page.tsx:108` | `‹N› رد ·` | ردّ | **لا** | 2 (ردّان)، 3 (ردود) |
| `app/page.tsx:47–49` | `Stat`: الرقم فوق «مشروع» و«نموذج» و«رد» | مشروع، نموذج، ردّ | **لا** | التسمية مفردة تحت أي رقم. والأصح «‹الجمع›: ‹N›»: «المشاريع: 3» |
| `ResponsesDashboard.tsx:294` | `‹N› نتيجة من ‹M›` | نتيجة | نعم (`result`) | 2، 3–10. ويلحقها «من ‹M›» |
| `QuestionInput.tsx:619` | `${bidi(maxFiles)} ملفات كحدّ أقصى` | ملف | **لا** | 1 (ملف واحد)، 11+ (ملفاً) |
| `QuestionInput.tsx:674` | `حتى ‹N› ملفات` | ملف | **لا** | بعد «حتى»، والقاموس يمنع العبارة بعد حرف جر. ← «‹الجمع›: ‹N›» |
| `QuestionInput.tsx:627`، `QuestionEditor.tsx:944` | `${bidi(maxMB)} ميجابايت` | وحدة قياس | — | ← ق٩ |
| `lib/utils.ts:238` | `${bidi(max)} خيارات على الأكثر` | خيار | **لا** | 1، 2، 11+ |
| `lib/utils.ts:249,251` | `${bidi(max)} حرفًا` | حرف | **لا** | 1–10 |
| `submit/route.ts:113` | `استنفدت عدد المحاولات المسموح (‹N›)` | — | — | العدد وحده بين قوسين. سليم نحوياً |
| `FillForm.tsx:795`، `StarRating.tsx:33`، `ResponsesDashboard.tsx:760` | `‹n› من ‹m›` | — | — | ليس معدوداً، فلا `formatCount`. ← ق١٠ للصيغة |

**المعدودات اللازم تسجيلها في `COUNT_FORMS`:** `form` (نموذج)، `question` (سؤال)، `response` (ردّ)، `project` (مشروع)، `file` (ملف)، `option` (خيار)، `character` (حرف)، وربما `attempt` (محاولة) و`respondent` (مجيب). ← ق٧

## ٤. التواريخ والأوقات

كلها تمرّ بـ`formatDate` و`formatTime` و`formatDateTime`، ومعزولة بـ`<bdi>` في الواجهة. لا `toLocaleString` ولا `Intl` خارج `naf-format.ts`. وعناوين الأيام في قائمة السجلّات (إن قُرّرت) تأتي من `formatDayHeading`.
