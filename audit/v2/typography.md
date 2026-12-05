# الخط: جرد مقابل v2.20.0

## العائلة

| المصدر | العائلة | الحكم |
|---|---|---|
| `src/app/naf-font.css` + `@fontsource/ibm-plex-sans-arabic` | IBM Plex Sans Arabic، 400 و500 و600 و700 | من السجلّ. يُتحقق أن ملف v2.20.0 لم يتغيّر |
| `globals.css` | `font-family: var(--font-sans)` | سليم |
| `api/f/[slug]/submit/route.ts:285,299` | `Tahoma,Arial,sans-serif` | قالب بريد. استثناء §١ الأول يغطي القيم الحرفية، لكنه لا يسمّي عائلة الخط. ← قرار (ق١٢)، ثقة منخفضة |

## المقاسات (ملفات المنصة)

| الصنف | العدد | أكثر الملفات | ملاحظة |
|---|---|---|---|
| `text-sm` | 105 | QuestionEditor ×17، ResponsesDashboard ×16، QuestionInput ×15 | |
| `text-xs` | 87 | ResponsesDashboard ×23، DesignPanel ×15، QuestionEditor ×12 | |
| `text-2xl` | 10 | FillForm ×3 | |
| `text-lg` | 9 | FillForm ×2، ResponsesDashboard ×2 | |
| `text-xl` | 9 | FillForm ×4، page.tsx ×2 | |
| `text-3xl` | 6 | FillForm ×2، page.tsx ×2، certificate ×2 | |
| `text-base` | 2 | Navbar (مهجور)، QuestionEditor | **أقل من ٣** |
| `text-4xl` | 1 | `app/page.tsx` (بطاقة الترحيب) | **أقل من ٣** |

لا مقاس عشوائياً بالأقواس (`text-[..]`). كل المقاسات من السلّم.

## الأوزان

| الصنف | العدد |
|---|---|
| `font-bold` (700) | 66 |
| `font-medium` (500) | 41 |
| `font-semibold` (600) | 11 |

كلها من الأوزان الأربعة المسموحة.

## ارتفاع السطر

لا `leading-*` في ملفات المنصة، فلا تخفيض للسلّم. لكن قاعدة 2.0 الجديدة تطلب `leading-prose` للنص الطويل، و**لا موضع يطبّقها اليوم**. المرشّحان لها وصف النموذج الطويل في صفحة التعبئة، ونص الموافقة (`CONSENT`) ونص القسم (`SECTION`) في `QuestionInput.tsx`. ثقة متوسطة.

## ملاحظات 2.0

- **`text-4xl` و`text-3xl` في بطاقة الترحيب (`app/page.tsx`):** في 2.0 تنتقل الشاشة الرئيسية إلى مساحة العمل، ورأس الصفحة يأتي من `page-header` في السجلّ. ← يتبع قرار الهيكل.
- **العنوان القابل للتحرير في المحرر (`FormBuilder.tsx:370`)** يستعمل `text-lg font-bold` داخل `<input>`. لا مقابل له في السجلّ. ← ق١٣
