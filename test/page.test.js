import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { buildCard, cardToSvg } from "../src/card.js";

test("page renders, copies and prepares an SVG download", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1]
    .replace(/import\{buildCard,cardToSvg\}from"\.\/src\/card\.js";/, "");
  const elements = Object.fromEntries(["name","kw","moment","wish","out","card","go","copy","save","status"].map(id => [id, {}]));
  Object.assign(elements.name, {value:"測試"});
  Object.assign(elements.kw, {value:"開始,工具"});
  Object.assign(elements.moment, {value:"一件小事"});
  Object.assign(elements.wish, {value:"寫歌"});
  let copied = "", downloaded = "", blob;
  const link = {click(){ downloaded = this.download; }};
  const document = {
    getElementById: id => elements[id],
    querySelector: () => ({outerHTML:elements.card.innerHTML}),
    createElement: () => link
  };
  vm.runInNewContext(script, {
    document, buildCard, cardToSvg, Blob,
    navigator: {clipboard:{writeText:async value => {copied=value;}}},
    URL:{createObjectURL: value => {blob=value;return "blob:test";},revokeObjectURL(){}},
    setTimeout: fn => fn()
  });
  assert.match(elements.card.innerHTML, /測試/);
  assert.match(elements.out.textContent, /寫歌/);
  await elements.copy.onclick();
  assert.match(copied, /測試/);
  elements.save.onclick();
  assert.equal(downloaded, "year-keyword-card.svg");
  assert.match(await blob.text(), /^<svg /);
});
