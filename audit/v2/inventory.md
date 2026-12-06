# جرد المنصة: الإطار والمكوّنات والحالة

## الإطار

| البند | القيمة | مقابل v2.20.0 |
|---|---|---|
| الإطار | Next.js `^15.5.21` (App Router) على Cloudflare عبر `@opennextjs/cloudflare`، وقاعدة D1 (وbetter-sqlite3 محلياً) | — |
| React | `^18.3.1` | — |
| التنسيق | Tailwind `4.3.3` (مثبّت بدقة) عبر `@tailwindcss/postcss`، وثيم في CSS بلا `tailwind.config` محمَّل | السجلّ على `^4.3.3`. متوافق |
| الأيقونات | `lucide-react` `1.27.0` مثبّت بدقة | يطابق `registry.json` (`lucide-react@1.27.0`) |
| الهوية | `naf-auth#v3.4.0` (SSO من naf-id) | عقدا المظهر والشريط في 2.0 (`/api/appearance` و`/api/rail`) يحتاجان سرّ المنصة من خادمها. ← ق٨ |
| `.naf-version` | `v1.55.0` | المطلوب `v2.20.0` |
| `CLAUDE.md` و`naf-terms.md` و`naf-icons.md` في الجذر | نسخ v1.55.0 | تختلف عن v2.20.0. ينقص `CLAUDE.md` المحلي قرابة 20 قاعدة من 2.0: الهيكل يُركَّب، والزجاج، والانحناء الخماسي، والحلقة الواحدة، و`--emphasis`، والتحديد والإبراز، والمظهر من الحساب، و`formatCount`، والبند ١٢ في تعريف الإنجاز |

## المكوّنات بوظيفتها

### من السجلّ (نسخ v1، تُستبدل)
`app-shell.tsx` و`theme-toggle.tsx` و`button` و`card` و`input` و`alert` و`table` و`naf-logo`، و`naf-theme.css` و`naf-app-shell.css` و`naf-font.css`.

### محلية وتعيد بناء ما في السجلّ

| المحلي | الموضع | مقابله في v2.20.0 | الثقة |
|---|---|---|---|
| `StarRating.tsx`، ونجوم `RATING` في `QuestionInput` | المراجعة وصفحة التعبئة | `rating` (`naf-rating`) | عالية |
| تبويبات المحرر (أزرار بحد سفلي) | `FormBuilder.tsx:449` | `tabs` | عالية |
| 4 نوافذ منبثقة بـ`fixed inset-0` | `NewFormButton`، `CreateProjectButton`، `ProjectSettings`، `FormRowActions` | `dialog` | عالية |
| قائمة إجراءات الصف | `FormRowActions.tsx` | `dropdown-menu` | عالية |
| `confirm()` الأصلية من المتصفح ×4 | `ProjectSettings`، `FormRowActions`، `UsersManager`، `ResponsesDashboard` | `dialog`، ونصوص التأكيد في naf-terms §٤ «التأكيدات» | عالية |
| `.chip` و`.chip-*` | 17 موضعاً | `badge`، والشرائح القابلة للنقر `filter-chip` | متوسطة: أنواع النماذج تحتاج ألواناً (ق٣) |
| `<select>` ×10 و`<textarea>` ×8 عبر `inputVariants()` | متفرقة | `select` و`textarea` و`field` | عالية |
| `checkbox` ×12 و`radio` ×2 أصلية | QuestionEditor، DesignPanel، QuestionInput | `checkbox`. ولا `radio` في السجلّ | عالية للمربع، و**منخفضة للراديو** (ق١٣) |
| `type="date"` ×3 | ResponsesDashboard (المرشّح)، QuestionInput | `date-picker` | متوسطة: الحقل في الصفحة العامة يُدخله المجيب |
| شريط التقدّم | `FillForm.tsx:783` | `progress` | عالية |
| `IconTip` (تلميح) | `ui/Icon.tsx` | `popover`؟ ولا مكوّن تلميح في السجلّ | منخفضة |
| `Stat` وبطاقات الأرقام | `app/page.tsx`، ResponsesDashboard | `stat-card` | عالية |
| رأس الصفحة (`h1` مع زرّ) | page.tsx، projects، responses | `page-header` | عالية |
| أزرار الأنواع الثلاثة في المحرر | `FormBuilder.tsx:480` | `segmented-control` | عالية |
| تبويب ونماذج التخصيص (`DesignPanel`) | | لا مقابل | — |
| `ui/Icon.tsx`، خريطة اسم إلى أيقونة Lucide | 79 اسماً | لا مكوّن في السجلّ. الأيقونات تُستورد مباشرة | متوسطة: الطبقة تخفي الاسم عن `/verify-icons` |

### محلية بلا مقابل (مكوّنات المجال)
`FormBuilder` و`QuestionEditor` و`AddQuestionPalette` و`OptionsEditor` و`ImageOptionsEditor` و`DesignPanel` و`ShareTools` (رابط وQR وتضمين)، و`FillForm` و`QuestionInput` (26 نوع حقل)، و`MapPicker` (Leaflet)، و`ResponsesDashboard`، و`MembersManager` و`UsersManager`.

### ملفات مهجورة (لا تُستهلك، وأُبقيت لأن الحذف ممنوع)
`components/Navbar.tsx`، و`components/LogoutButton.tsx`، و`components/ThemeToggle.tsx`، و`app/login/page.tsx`، و`app/change-password/page.tsx`. فيها قيم مخالفة (`.glass` و`gradient-text`)، لكنها لا تُرسم. ← تُترك، ويُذكر ذلك في التقرير النهائي.

## الوضع الداكن

- `.dark` على الجذر يضعه سكربت في `<head>` (`layout.tsx`) من `localStorage['naf-theme']`، ومعه `ThemeToggle` من السجلّ (v1) داخل `AccountMenu`.
- **هذا يخالف `naf-appearance.md` في v2.20.0:** المنصة لا تحفظ الوضع عندها، والقيمة تأتي من الرمز الموقّع ومن `GET /api/appearance`، والكتابة عبر `PUT`. والسكربت المحلي يحل محله `APPEARANCE_BOOT_SCRIPT`. ← ق٨
- لا زجاج ولا خلفية متحركة اليوم (`data-glass` و`data-backdrop` غير موجودين).

## ملفات الشعار

`public/brand/naf-logo.svg` و`-dark` و`-mono`، و`naf-mark.svg` و`-dark`، و`src/app/icon.svg`، و`public/naf-logo.jpg`، و`public/icons/*` المولّدة بـ`scripts/build-app-icons.mjs`. **في 2.0 ينتقل الشعار إلى الشريط ويخرج من رأس اللوحة** (`ShellChrome.tsx:136`). وما زال في بطاقة الترحيب (`page.tsx:57`) وفي الشهادة.

## الاتجاه

| النمط | العدد | الموضع | الحكم |
|---|---|---|---|
| أصناف فيزيائية (`ml-` `mr-` `pl-` `pr-` `left-` `right-` `text-left` `text-right` `border-l/r` `rounded-l/r`) | **0** | — | سليم |
| `rect.left` | 1 | `QuestionInput.tsx:531` | إحداثيات لوحة التوقيع، وليست تنسيقاً |
| `padding-left/right: env(safe-area-inset-*)` | 2 | `naf-safe-area.css` | فيزيائي بطبيعته، ومعلَّق عليه |
| `"ml"` | 1 | `api/upload/route.ts` | امتداد ملف لا صنف |
| أسهم في التعبئة (`arrow-left` و`arrow-right`) | 4 | FillForm | تُقلب في LTR بـ`MIRROR_IN_LTR`. سليم |

## الإيموجي

**صفر في الواجهة.** الرموز التي التقطها الفحص كلها خارجها: `→` في تعليقات (5)، و`⇦` في تعليق (`UsersManager.tsx:142`)، و`✓` في مخرجات `console.log` لسكربت البذر (`prisma/seed.ts`، مرتين). وقوالب البريد بلا إيموجي.

## أيقونات Lucide المستعملة وغير المسجّلة في `naf-icons.md` v2.20.0

`Undo2` و`Redo2` و`ChevronUp` و`Asterisk` و`GripVertical` و`Film` و`Signature` و`GitBranch` و`Pilcrow` و`Hash` و`CircleDot` و`SquareCheck` و`Ruler` و`Table` و`Heading` و`SeparatorHorizontal` و`MapPinHouse`: **17 أيقونة**. التفصيل والمعاني في `terms-icons-gaps.md`.
