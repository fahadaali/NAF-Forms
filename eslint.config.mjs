import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/* إعداد ESLint.
 *
 * لم يكن في المستودع إعداد أصلًا — لا `.eslintrc*` ولا `eslint.config.*` —
 * فكان `npm run lint` يدخل في معالج إعداد تفاعلي ويخرج بـ1. أي أن لا فحص
 * أنماط يعمل هنا، ولا في أي تكامل مستمر يستدعيه.
 *
 * وقاعدة `react-hooks/exhaustive-deps` مرفوعة إلى تحذير لا مطفأة: هي
 * بالضبط ما كان سيكشف خللَي الإغلاق القديم في `FormBuilder` (لقطة التراجع
 * ومستمع لوحة المفاتيح)، وقد أُسكتت في ستة مواضع بـ`eslint-disable`.
 * المواضع الباقية مقصودة وموثَّقة سطرًا سطرًا.
 */
const config = [
  /* eslint-config-next 16 يصدّر إعداداً مسطّحاً مباشرة، فلا حاجة إلى
     `FlatCompat` الذي كان يلفّ الصيغة القديمة. */
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      ".open-next/**",
      "node_modules/**",
      "public/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // الطبقة فوق D1 تتعامل مع صفوف بلا أنواع مولّدة، و`any` فيها مقصود
      "@typescript-eslint/no-explicit-any": "off",
      "react-hooks/exhaustive-deps": "warn",

      /* قواعد React Compiler الجديدة في eslint-config-next 16
         (eslint-plugin-react-hooks 7). وجدت 14 موضعاً كانت تمرّ في الإصدار 15:
         setState داخل effect، وقراءة ref أثناء الرسم، وDate.now وMath.random
         داخل الرسم. هذه أنماط قائمة لا أخطاء جاءت بها الترقية، فهي تحذيرات
         هنا حتى تُعالج في دفعة مستقلة، ولا تعطّل النشر. */
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",

      /* `<img>` مقصود في هذه المنصة.
         الصور هنا مصدرها ثلاثة: مرفقات R2 يرفعها معبّئ النموذج، وروابط
         خارجية يكتبها صاحب النموذج، ورموز QR بصيغة `data:`. و`next/image`
         يحتاج مُحسِّنًا لا يعمل على Workers افتراضًا، ويعترض على النطاقات
         غير المصرَّح بها — أي أنه يكسر الحالات الثلاث. */
      "@next/next/no-img-element": "off",

      /* نزعُ مفتاح بالتفكيك (`const { secret, ...rest } = obj`) اصطلاحٌ
         مقصود لإسقاط حقل، والمتغيّر المنزوع لا يُستعمل بطبيعته. */
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrors: "none",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  {
    /* `require` الديناميكي في طبقة قاعدة البيانات وإعداد PostCSS/Next.
       في `lib/db.ts` هو ما يمنع تجميع better-sqlite3 — وهي وحدة Node
       أصلية — في حزمة Workers. واستيرادٌ ساكن يجرّها إلى الحزمة فيفشل
       البناء. والملفان الآخران بصيغة CommonJS بطبيعتهما. */
    files: ["src/lib/db.ts", "*.js", "*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
];

export default config;
