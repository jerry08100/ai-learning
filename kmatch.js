// 題庫練習（app.js）與知識大陸（world.js）共用：解析斷行加粗、知識點↔題目對應。兩邊原本各複製一份，規則一改就不同步。

// 解析顯示用：在「。／；後面的 (A)～(D) 選項分析」與「記憶點」等段落標題前斷行並加粗，把長段落變條列（不動資料）。
// 輸入是已經跳脫過的 HTML 字串（兩頁的 esc 不同，各自先跳脫再交給這裡）。
export const markExp = (h) => h
  // 學習指引題＝官方原文＋本站補充，兩段之間與補充的第一個選項都要斷開（官方原文結尾不一定有句號）
  .replace(/\s*(本站補充：)\s*/g, '<br>$1')
  .replace(/(本站補充：)\s*([(（][A-DＡ-Ｄ][)）])/g, '$1<br>$2')
  .replace(/([。；])\s*([(（][A-DＡ-Ｄ][)）])/g, '$1<br>$2')
  // 組合題／程式碼題不用 (A) 而是寫「原因 A：」「選項 B 的」，沒這條會整段擠成密文
  .replace(/([。；])\s*(原因\s*[A-DＡ-Ｄ]|選項\s*[A-DＡ-Ｄ])/g, '$1<br>$2')
  .replace(/([。；])\s*(核心概念|核心記憶點|記憶點|干擾項設計理由|延伸考點|出處：)/g, '$1<br>$2') // 後三個是 ipasAI 題的段落標題
  .replace(/(^|<br>)\s*(正解\s*[(（][A-DＡ-Ｄ][)）]|本站補充|[(（][A-DＡ-Ｄ][)）]|原因\s*[A-DＡ-Ｄ]|選項\s*[A-DＡ-Ｄ]|核心概念|核心記憶點|記憶點|干擾項設計理由|延伸考點)/g, '$1<strong>$2</strong>');

// ---- 知識點↔題目對應 ----
export const kNorm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
// 太常見的字沒有鑑別力：「ai」出現在 36% 的題目裡、「訓練」36%、「in」25%，拿它們當命中證據
// 等於整章亂掛（2026-09-16 驗收實測：322 題課程題單靠「ai」就被掛上同一張卡）。
// 門檻＝在題庫的出現率超過 15%；tools/check-knowledge.mjs 會重算出現率，超標又不在這張表就 WARN。
export const K_STOP = new Set(['ai', '訓練', 'in', '輸出']); // 輸出：2026-12 題庫出現率 17%
const kKeys = (n) => n._keys || (n._keys = [...new Set([
  ...(n.topics || []),
  ...String(n.title || '').split(/[\s,，、：:（）()／/]+/),
])].map(kNorm).filter((s) => s.length >= 2 && !K_STOP.has(s)));
// 索引載入時建一次：正規化 topic → notes（主要掛載）、chapter → notes（topic 沒中時的退路）
export function knowIndex(notes) {
  const topic = new Map(), chap = new Map();
  for (const n of notes) {
    for (const t of n.topics || []) {
      const k = kNorm(t); if (!k) continue;
      if (!topic.has(k)) topic.set(k, []);
      if (!topic.get(k).includes(n)) topic.get(k).push(n);
    }
    for (const c of n.chapters || []) {
      if (!chap.has(c)) chap.set(c, []);
      chap.get(c).push(n);
    }
  }
  return { topic, chap };
}
// chapter 退路的相關度排序：同一章節常對到十幾則，照檔案順序取前兩則會掛出不相干的知識點
// （例：問 TCO 的題目掛到「可解釋 AI」）。改用題幹／選項／解析與知識點關鍵字的重疊數排序。
function rankByRelevance(list, q) {
  const hay = kNorm(`${q.question}${(q.options || []).join('')}${q.explanation || ''}`);
  return list
    .map((n, i) => ({ n, i, s: kKeys(n).reduce((a, k) => a + (hay.includes(k) ? 1 : 0), 0) }))
    .sort((a, b) => b.s - a.s || a.i - b.i);
}
// 每題掛 0～2 則：byQ（world-pool.json／題目 note 逐題判斷過的對應）優先；否則 topic 命中就直接用（已是精準對應）；
// 走 chapter 退路只取真的有關鍵字重疊的，零重疊就不掛 —— 覆蓋率不是目的，相關才是。
//
// 2026-09-16 修回歸：原本零重疊會退而求其次掛「章節的第一則」以湊到 100% 覆蓋，結果 1843 題
// 課程題的六個章節各只對到一則知識點，整章數百題都掛同一張卡且多半不對題
// （問音訊特徵提取 → 掛「機器學習的四種學習類型」），使用者回報「裡面全部都是一樣的內容」。
export function notesFor(q, idx, byQ) {
  if (byQ && byQ.has(q.id)) return byQ.get(q.id).slice(0, 2);
  const exact = idx.topic.get(kNorm(q.topic));
  if (exact) return exact.slice(0, 2);
  const pool = idx.chap.get(q.chapter);
  if (!pool) return [];
  return rankByRelevance(pool, q).filter((x) => x.s > 0).slice(0, 2).map((x) => x.n);
}
