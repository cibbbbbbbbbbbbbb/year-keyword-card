function clip(value, limit) {
  return Array.from(String(value ?? "").trim()).slice(0, limit).join("");
}

// Year Keyword Card core logic (no dependencies, works in browser & Node)
export function normalizeKeywords(input, max = 3) {
  const raw = Array.isArray(input) ? input : String(input ?? "").split(/[,，、\s]+/);
  const seen = new Set(); const out = [];
  for (const item of raw) {
    const k = clip(item, 12);
    if (!k || seen.has(k)) continue;
    seen.add(k); out.push(k);
    if (out.length >= max) break;
  }
  return out;
}
export function splitWish(wish) {
  const w = clip(wish, 60);
  if (!w) return [];
  return [
    `今天先做 10 分鐘：為「${w}」寫下第一個小動作`,
    `這週排一次 30 分鐘，只做最容易的那一步`,
    `月底回看：留下有用的，刪掉太大的`,
  ];
}
export function buildCard({ name = "", year = 2026, keywords = [], moment = "", wish = "" } = {}) {
  const ks = normalizeKeywords(keywords);
  const card = {
    name: clip(name, 20) || "我",
    year: /^[1-9]\d{3}$/.test(String(year).trim()) ? Number(year) : 2026,
    keywords: ks.length ? ks : ["還在路上"],
    moment: clip(moment, 80),
    wish: clip(wish, 60),
    steps: splitWish(wish),
  };
  card.shareText = [
    `${card.name}的 ${card.year} 年度報告`,
    `關鍵字：${card.keywords.join(" / ")}`,
    card.moment ? `沒拍下來的小事：${card.moment}` : null,
    card.wish ? `${card.year + 1} 願望：${card.wish}（先拆成一小步）` : null,
    "#年度報告 #胡安格",
  ].filter(Boolean).join("\n");
  return card;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function lines(text, y, size, maxChars, color, weight = "normal") {
  const chars = Array.from(String(text));
  const chunks = [];
  for (let i = 0; i < chars.length; i += maxChars) chunks.push(chars.slice(i, i + maxChars).join(""));
  return chunks.map((t, i) => `<text x="540" y="${y + i * (size + 10)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle">${esc(t)}</text>`).join("");
}
export function cardToSvg(card) {
  const chips = card.keywords.map((k, i) =>
    `<rect x="${70 + i * 300}" y="430" width="270" height="96" rx="48" fill="#f4f1e6"/><text x="${205 + i * 300}" y="492" font-size="${Math.min(44, Math.floor(230 / Math.max(1, Array.from(k).length)))}" font-weight="bold" fill="#0f2e2a" text-anchor="middle">${esc(k)}</text>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#0f2e2a"/>${lines(`${card.name}的 ${card.year} 年度報告`, 150, 56, 16, "#f2c14e", "bold")}<text x="540" y="330" font-size="46" fill="#f4f1e6" text-anchor="middle">今年的 ${card.keywords.length} 個關鍵字</text>${chips}${lines(card.moment || "有一件小事，沒拍下來，但記得", 650, 36, 24, "#f4f1e6")}${lines(card.wish ? `${card.year + 1}：${card.wish}` : `${card.year + 1}，先拆成一小步`, 850, 38, 23, "#f2c14e", "bold")}<text x="540" y="1220" font-size="38" fill="#f4f1e6" text-anchor="middle">胡安格 HUNAG × 布丁</text></svg>`;
}
export const SAMPLE = { name: "鱷魚", year: 2026, keywords: "開始,做工具,還在路上", moment: "寒流夜裡把願望拆成一小步", wish: "每週寫一首歌" };
