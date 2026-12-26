import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeKeywords, splitWish, buildCard, cardToSvg, SAMPLE } from "../src/card.js";

test("keywords: split, dedupe, cap at 3, trim length", () => {
  assert.deepEqual(normalizeKeywords("開始, 做工具、開始，寒流，多餘"), ["開始", "做工具", "寒流"]);
  assert.deepEqual(normalizeKeywords([" a ", "", "b"]), ["a", "b"]);
});
test("splitWish returns 3 concrete steps, empty wish returns []", () => {
  assert.equal(splitWish("每週寫一首歌").length, 3);
  assert.match(splitWish("每週寫一首歌")[0], /10 分鐘/);
  assert.deepEqual(splitWish("  "), []);
});
test("buildCard fills defaults and share text", () => {
  const c = buildCard({});
  assert.equal(c.name, "我"); assert.deepEqual(c.keywords, ["還在路上"]);
  const s = buildCard(SAMPLE);
  assert.match(s.shareText, /鱷魚的 2026 年度報告/);
  assert.match(s.shareText, /開始 \/ 做工具 \/ 還在路上/);
  assert.equal(s.steps.length, 3);
});
test("cardToSvg escapes user input (no raw script tag)", () => {
  const svg = cardToSvg(buildCard({ name: "<script>alert(1)</script>", keywords: ["<b>x</b>"] }));
  assert.ok(!svg.includes("<script>")); assert.match(svg, /&lt;script&gt;/);
  assert.match(svg, /^<svg /); assert.match(svg, /1080/);
});
test("long inputs are truncated safely", () => {
  const c = buildCard({ name: "x".repeat(50), wish: "y".repeat(200) });
  assert.equal(c.name.length, 20); assert.equal(c.wish.length, 60);
});

test("long card text wraps into separate SVG lines", () => {
  const svg = cardToSvg(buildCard({ moment: "字".repeat(80), wish: "願".repeat(60) }));
  assert.match(svg, /y="696"/);
  assert.match(svg, /y="898"/);
});

test("year rolls over in text, SVG and empty wish fallback", () => {
  const c = buildCard({ year: "2027", wish: "演出" });
  assert.match(c.shareText, /2028 願望/);
  assert.match(cardToSvg(c), /2028：演出/);
  assert.match(cardToSvg(buildCard({ year: 2027 })), /2028，先拆/);
  assert.equal(buildCard({ year: Infinity }).year, 2026);
});

test("preserves astral characters at limits and counts distinct keywords", () => {
  const k = "a".repeat(11) + "🎤";
  const c = buildCard({ keywords: [k, k], wish: "🎵".repeat(61) });
  assert.deepEqual(c.keywords, [k]);
  assert.equal(c.wish, "🎵".repeat(60));
  assert.match(cardToSvg(c), /今年的 1 個/);
});
