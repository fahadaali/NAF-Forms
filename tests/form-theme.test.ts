import { test } from "node:test";
import assert from "node:assert/strict";
import { ownerTheme, bgStyle, fgStyle } from "../src/lib/form-theme";

test("ما لم يختره صاحب النموذج لا يُملأ", () => {
  assert.deepEqual(ownerTheme(undefined), {});
  assert.deepEqual(ownerTheme({}), {});
  assert.equal(bgStyle(undefined), undefined);
  assert.equal(fgStyle(undefined), undefined);
});

test("افتراضيات الإصدار الأول تُقرأ «غير مختارة»", () => {
  assert.deepEqual(
    ownerTheme({ primary: "#937133", background: "#E8EBED", text: "#333333", cardBg: "#ffffff" }),
    {},
  );
});

test("اختيار صاحب النموذج يبقى، وما ليس hex يُسقط", () => {
  assert.deepEqual(ownerTheme({ primary: "#1c59f5", background: "red", text: "" }), { primary: "#1c59f5" });
  assert.deepEqual(bgStyle("#1c59f5"), { background: "#1c59f5" });
});

import { themeContrastErrors } from "../src/lib/form-theme";

test("ثيمٌ لم يُختر منه شيء لا خطأ فيه", () => {
  assert.deepEqual(themeContrastErrors({}), []);
  assert.deepEqual(themeContrastErrors({ primary: "#937133", cardBg: "#ffffff" }), []);
});

test("نصٌّ فاتح على خلفية فاتحة يُرفض باسمَي الحقلين", () => {
  const errors = themeContrastErrors({ text: "#dddddd" });
  assert.equal(errors.length, 2);
  assert.equal(errors[0].field, "text");
  assert.equal(
    errors[0].message,
    "تباين لون النص مع الخلفية أقلّ من الحدّ المقبول. اختر لوناً أفتح أو أغمق.",
  );
  assert.match(errors[1].message, /مع خلفية البطاقة/);
});

test("لونٌ أساسيّ فاتح على البطاقة يُرفض، والداكن يُقبل", () => {
  assert.equal(themeContrastErrors({ primary: "#ffe082" })[0].field, "primary");
  assert.deepEqual(themeContrastErrors({ primary: "#1c59f5" }), []);
});

test("أساسيٌّ فاتح يُرفض مرّتين: على البطاقة، ونصّ الأزرار عليه", () => {
  const errors = themeContrastErrors({ primary: "#ffe082" });
  assert.equal(errors.length, 2);
  assert.equal(
    errors[1].message,
    "تباين نص الأزرار مع اللون الأساسي أقلّ من الحدّ المقبول. اختر لوناً أغمق.",
  );
  assert.equal(errors[1].field, "primary");
});
