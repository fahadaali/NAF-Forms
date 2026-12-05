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
