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
