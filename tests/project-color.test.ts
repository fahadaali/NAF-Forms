import { test } from "node:test";
import assert from "node:assert/strict";
import { toProjectColor, isProjectColor, DEFAULT_PROJECT_COLOR } from "../src/lib/project-color";

test("المفتاح الصالح يبقى كما هو", () => {
  for (const k of ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]) {
    assert.equal(toProjectColor(k), k);
    assert.ok(isProjectColor(k));
  }
});

test("الافتراضي chart-1 لما لا يُقرأ", () => {
  assert.equal(DEFAULT_PROJECT_COLOR, "chart-1");
  assert.equal(toProjectColor(undefined), "chart-1");
  assert.equal(toProjectColor(""), "chart-1");
  assert.equal(toProjectColor("red"), "chart-1");
  assert.equal(toProjectColor("chart-9"), "chart-1");
});

test("القيم القديمة المعروفة تُحوَّل إلى أقرب درجة", () => {
  // الافتراضي القديم في القاعدة: أزرق
  assert.equal(toProjectColor("#1c59f5"), "chart-2");
  // الأساسي الذهبي في v1
  assert.equal(toProjectColor("#937133"), "chart-1");
  // slate-500 من قوالب النظام: رماديّ بلا درجة
  assert.equal(toProjectColor("#64748b"), "chart-1");
});

test("الألوان الصريحة تقع على درجاتها", () => {
  assert.equal(toProjectColor("#2e9e5b"), "chart-3"); // أخضر
  assert.equal(toProjectColor("#8a4fd1"), "chart-4"); // بنفسجي
  assert.equal(toProjectColor("#d14b4b"), "chart-5"); // أحمر
});

test("ما لا يقرب أي درجة يأخذ chart-1", () => {
  // سماوي/فيروزي: بين الأخضر (155) والأزرق (240)، بعيد عن كليهما
  assert.equal(toProjectColor("#00c2c2"), "chart-1");
});
