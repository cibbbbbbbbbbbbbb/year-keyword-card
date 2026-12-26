# 2026 年度關鍵字卡／願望拆解產生器 | Year Keyword Card & Wish Splitter

把你的 2026 做成一張可分享的年度報告卡：3 個關鍵字、一件沒拍下來的小事、一個 2027 願望，並自動把願望拆成今天就能做的一小步。純前端、零依賴、不用註冊，資料不離開瀏覽器。

Turn your 2026 into a shareable year-in-review card: 3 keywords, one unphotographed moment, and one 2027 wish — automatically split into a first small step you can do today. Pure front-end, zero dependencies, no sign-up, data never leaves the browser.

## 功能 | Features
- 關鍵字正規化：逗號／頓號／空白分隔、去重、上限 3 個 | Keyword normalization: split, dedupe, cap at 3
- 願望拆解：今天 10 分鐘 → 本週 30 分鐘 → 月底回看 | Wish splitter: 10 min today → 30 min this week → month-end review
- 產生 1080×1350 SVG 年度報告卡＋分享文，可下載 SVG 或複製文字 | Generates a 1080×1350 SVG card plus share text, with SVG download and text copy
- 輸入跳脫防 XSS、長度上限 | Input escaping (XSS-safe) and length caps

## 使用示例 | Usage
```bash
npm test        # 9 tests
npm run demo    # prints the sample share text
# 或直接用瀏覽器開 index.html（需以 http 伺服器開啟 ES module）
npx serve .     # then open the printed URL
```
```js
import { buildCard, cardToSvg, SAMPLE } from "./src/card.js";
const card = buildCard(SAMPLE);
console.log(card.shareText);   // 鱷魚的 2026 年度報告…
console.log(card.steps);       // 3 concrete steps
const svg = cardToSvg(card);   // 1080×1350 shareable card
```

## 技術 | Tech
Vanilla JavaScript (ES modules), Node built-in test runner, inline SVG. Core logic in `src/card.js` is framework-agnostic and can be dropped into React/Vue as-is.

由胡安格 HUNAG × 布丁製作｜唱歌的人 × 做軟體的人。網站、預約頁、AI 小工具接案中。

## 跨年範例 | Year rollover
`buildCard({ year: 2027, keywords: "街景,街景", wish: "錄音" })` → 1 個關鍵字，2028 願望。
The API accepts four-digit years and defaults to 2026. Text limits count Unicode code points, not joined emoji sequences.
網頁預設回顧 2026。音樂人可搭配 [和弦與剪接工具 / Chord Tool & City Cuts](https://github.com/cibbbbbbbbbbbbbb/hunag-chord-tool) 安排下一支影片。
