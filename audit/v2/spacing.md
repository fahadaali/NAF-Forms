# المسافات والانحناء والظلال: جرد مقابل v2.20.0

## المسافات (ملفات المنصة)

**79 صنفاً مختلفاً، و684 استعمالاً.** الأكثر تكراراً: `gap-2` ×78، `mt-2` ×33، `px-4` ×29، `gap-3` ×28، `gap-1` ×26، `mt-3` ×24، `mt-1` ×23، `p-5` ×22.

### ما ليس من مضاعفات ٤ بكسل

| الصنف | بكسل | العدد | أكثر الملفات |
|---|---|---|---|
| `gap-1.5` | 6 | 42 | FillForm ×9، FormBuilder ×6، QuestionEditor ×5 |
| `py-1.5` | 6 | 10 | FormRowActions ×2، ResponsesDashboard ×2 |
| `px-2.5` | 10 | 8 | FormRowActions، globals.css (`.chip`) |
| `space-y-1.5` | 6 | 6 | QuestionEditor ×3 |
| `py-2.5` | 10 | 5 | FillForm ×2 |
| `p-1.5` | 6 | 4 | FormBuilder ×3 (أزرار التراجع والإعادة) |
| `py-3.5` | 14 | 3 | FillForm ×2 |
| `mt-0.5` | 2 | 3 | ResponsesDashboard ×2 |
| **المجموع** | | **81** | |

### القيم العشوائية بالأقواس

| القيمة | العدد | الموضع | الدور |
|---|---|---|---|
| `min-w-[420px]` | 2 | QuestionInput، ResponsesDashboard | أدنى عرض لجدول السؤال الشبكي |
| `grid-cols-[1fr_260px]` | 1 | FormBuilder | عمود لوحة إضافة الأسئلة |
| `h-[220px] w-[220px]` | 2 | ShareTools | رمز QR |
| `max-h-[420px]` `max-h-[50vh]` `max-h-[calc(100vh-9rem)]` | 3 | FillForm، NewFormButton، AddQuestionPalette | ارتفاع قوائم تتمرّر |
| `min-w-[220px]` `max-w-[120px]` `min-w-[28px]` | 3 | UsersManager، ResponsesDashboard | أعمدة جداول |
| `has-[:checked]` `data-[state=selected]` | 9 | QuestionInput، table | محدِّدات لا قيم، وهي مقبولة |

المجموع 11 قيمة مقاس عشوائية. لا رمز لها في السجلّ. ← ق١٣، ثقة منخفضة لكل واحدة منها.

## الانحناء

قاعدة 2.0 تحدد خمسة مقاسات لكلٍّ موضعه: `sm` للعناصر، و`md` لصفوف القوائم، و`lg` للبطاقات والحوارات، و`xl` للوحة الأقسام والشريط، و`2xl` لمساحة العمل.

| الصنف | العدد | الموضع الحالي | الحكم في 2.0 |
|---|---|---|---|
| `rounded-xl` | 56 | FillForm ×21 (بطاقات الأسئلة)، QuestionInput ×10، QuestionEditor ×5، page.tsx | **مخالف.** `xl` محجوز للوحة والشريط، وهذه بطاقات، فمكانها `rounded-lg`. ثقة عالية للبطاقات، ومتوسطة لصفحة التعبئة العامة لأنها خارج الهيكل |
| `rounded-lg` | 39 | QuestionEditor ×10، ResponsesDashboard ×7، DesignPanel ×6 | بعضها أزرار أيقونة وحقول، ومكانها `sm`. والبطاقات منها سليمة. تُفرز صفاً صفاً |
| `rounded-full` | 21 | QuestionEditor ×9، ResponsesDashboard ×6، FillForm ×3 | ليس من الخمسة. لكن `badge` و`progress` في السجلّ يستعملانه. ← ق١٣، ثقة متوسطة |
| `rounded-sm` | 13 | QuestionInput ×4 | سليم إن كان على عنصر تحكم |
| `rounded-t` `rounded-none` | 2 | ResponsesDashboard، certificate (للطباعة) | يُراجعان |

## الظلال

| الصنف | العدد | الموضع |
|---|---|---|
| `shadow-lg` | 7 | FillForm ×5، FormRowActions، Icon (التلميح) |
| `shadow-sm` | 7 | NewFormButton ×2، QuestionEditor ×2، ResponsesDashboard ×2 |
| `shadow-xl` | 5 | FillForm ×4، certificate |
| `shadow-md` | 2 | QuestionEditor، page.tsx (hover) |
| `shadow` / `shadow-none` | 2 | globals.css، certificate |

لا ظلّ مكتوباً باليد (`shadow-[..]` أو `box-shadow: rgba`) في ملفات المنصة. الظلال المعرّفة حرفياً موجودة في الثيم المنسوخ فقط (`hsl(0 0% 0% / 0.10)` ×20 وغيرها)، وتُستبدل معه.

**في 2.0:** بطاقات صفحة التعبئة تطفو على خلفية النموذج بـ`shadow-xl`. وإن صارت الخلفية `--surface-deep` فرمزها `--shadow-elevated`. ← يتبع ق١.

## حلقة التركيز

- `focus:outline-none` في 3 مواضع بلا بديل مسجّل: `FormBuilder.tsx:370` (عنوان النموذج)، و`QuestionEditor.tsx:156,175` (عنوان السؤال ووصفه). البديل الوحيد فيها تغيير لون الحد. قاعدة 2.0 حلقة واحدة: `ring-2 ring-ring ring-offset-2`. ثقة عالية.
- `focus-visible` مستعمل في 12 موضعاً، وهذا سليم.
