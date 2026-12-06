import { test } from "node:test";
import assert from "node:assert/strict";
import { inRiyadhDayRange, riyadhDayEnd, riyadhDayStart } from "../src/lib/day-range";

// الاختبارات تعمل بـ TZ=America/New_York، فلا تمرّ بالصدفة على جهاز بتوقيت الرياض.

test("بداية اليوم منتصف الليل في الرياض، أي 21:00 من اليوم السابق بغرينتش", () => {
  assert.equal(riyadhDayStart("2026-12-06"), Date.parse("2026-12-05T21:00:00.000Z"));
});

test("نهاية اليوم 23:59:59.999 في الرياض", () => {
  assert.equal(riyadhDayEnd("2026-12-06"), Date.parse("2026-12-06T20:59:59.999Z"));
});

test("ردٌّ في الثانية فجراً بالرياض يُحسب على يومه لا على السابق", () => {
  const ts = Date.parse("2026-12-06T02:00:00+03:00");
  assert.equal(inRiyadhDayRange(ts, "2026-12-06", "2026-12-06"), true);
  assert.equal(inRiyadhDayRange(ts, "2026-12-05", "2026-12-05"), false);
});

test("ردٌّ قبل منتصف الليل بدقيقة يبقى في يومه", () => {
  const ts = Date.parse("2026-12-06T23:59:00+03:00");
  assert.equal(inRiyadhDayRange(ts, "2026-12-06", "2026-12-06"), true);
  assert.equal(inRiyadhDayRange(ts, "2026-12-07", ""), false);
});

test("الطرف الفارغ أو غير الصالح لا يقيّد", () => {
  const ts = Date.parse("2026-12-06T12:00:00+03:00");
  assert.equal(inRiyadhDayRange(ts, "", ""), true);
  assert.equal(inRiyadhDayRange(ts, "غير-صالح", "2026-13-99"), true);
});
