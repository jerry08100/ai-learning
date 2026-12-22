// 檢查互動關卡資料（earth-lessons.json、ai-lessons.json、history-lessons.json）：格式、算式、對到的知識點存在。用法：node tools/check-lessons.mjs
import { readFileSync } from 'node:fs';
import { validate } from '../lessonkit.js';
import { headWidth, HEAD_MAX } from '../stage.js';
const rd = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const notes = new Set([...rd('earth-notes.json').map((n) => n.id), ...rd('knowledge.json').notes.map((n) => n.id), ...rd('claude-notes.json').map((n) => n.id), ...rd('net-notes.json').map((n) => n.id), ...rd('history-notes.json').map((n) => n.id)]);
const fail = []; let total = 0;
for (const f of ['earth-lessons.json', 'ai-lessons.json', 'history-lessons.json']) {
  const L = rd(f);
  for (const [id, l] of Object.entries(L)) { total++; if (!notes.has(id)) fail.push(`${f}: ${id} 不是知識點`); fail.push(...validate(id, l).map((e) => `${f}: ${e}`)); }
}
// 分類小遊戲每張卡都要有 why（放對後顯示的解析，使用者 2026-12-06）：8～60 字、不能只是卡片文字
let whyCount = 0;
for (const f of ['earth-lessons.json', 'ai-lessons.json', 'history-lessons.json']) for (const [id, l] of Object.entries(rd(f))) for (const [i, b] of (l.blocks || []).entries()) if (b.type === 'sort')
  for (const x of b.items || []) { whyCount++; const n = [...(x.why || '')].length;
    if (!x.why) fail.push(`${f}: ${id} 第 ${i + 1} 張「${x.t}」沒有 why`); else if (n < 8 || n > 60) fail.push(`${f}: ${id} 第 ${i + 1} 張「${x.t}」why ${n} 字，要 8～60`); else if (x.why.trim() === x.t.trim()) fail.push(`${f}: ${id} 第 ${i + 1} 張「${x.t}」why 等於卡片文字`); }
// 外海小島（Claude 工坊島、協定燈塔島）：知識點與題目是獨立檔。題目的 note 要存在、四個選項、answer 在範圍內；每則知識點都要有課與題目
const AL = rd('ai-lessons.json');
for (const [nf, qf] of [['claude-notes.json', 'claude-quiz.json'], ['net-notes.json', 'net-quiz.json']]) {
  const N = new Set(rd(nf).map((n) => n.id)), Q = rd(qf), ids = new Set(), used = new Set();
  for (const q of Q) {
    if (ids.has(q.id)) fail.push(`${qf}: ${q.id} id 重複`); ids.add(q.id);
    if (!N.has(q.note)) fail.push(`${qf}: ${q.id} 的 note ${q.note} 不在 ${nf}`); used.add(q.note);
    if (q.options?.length !== 4 || q.options.some((o) => !o)) fail.push(`${qf}: ${q.id} 要有 4 個選項`);
    if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options?.length || 0))) fail.push(`${qf}: ${q.id} answer 超出範圍`);
    if (!q.question || !q.explanation) fail.push(`${qf}: ${q.id} 缺題幹或解析`);
  }
  for (const id of N) { if (!AL[id]) fail.push(`${nf}: ${id} 沒有互動課`); if (!used.has(id)) fail.push(`${nf}: ${id} 沒有題目`); }
}
// 對話白板標題 t=：寬度以中文字計（英數半格），超過 HEAD_MAX 白板放不下（驗收第 1 輪：標題被切半句）
let tCount = 0;
for (const f of ['earth-lessons.json', 'ai-lessons.json', 'history-lessons.json']) for (const [id, l] of Object.entries(rd(f))) for (const [i, b] of (l.blocks || []).entries()) if (b.type === 'talk')
  for (const [j, ln] of (b.lines || []).entries()) for (const tk of String(ln[2] || '').split(/\s+/)) { const m = /^t=(.+)$/.exec(tk); if (!m) continue; tCount++;
    const w = headWidth(m[1].replace(/_/g, ' ')); if (w > HEAD_MAX) fail.push(`${f}: ${id} 第 ${i + 1} 張第 ${j + 1} 句 t=${m[1]} 寬 ${w.toFixed(1)}，超過 ${HEAD_MAX}`); }
// 每段對話前的「這段要講」卡（world.js）：goal 必填、15～35 字（口語講這段聽完要懂什麼，使用者 2026-12-09 收緊）；卡上列的名詞要真的出現在該段台詞（驗收 SUSPECTED 3、4，2026-12-07）
// 名詞挑法照抄 world.js：比對整個區塊（含 goal、title），所以 goal／title 提到、台詞沒講的名詞也會被列上卡，這裡擋掉
const termsOf = new Map([...rd('earth-notes.json'), ...rd('knowledge.json').notes, ...rd('claude-notes.json'), ...rd('net-notes.json'), ...rd('history-notes.json')].map((n) => [n.id, n.terms || []]));
const keys = (t) => [t, ...t.split(/[（）()／/]/)].map((x) => x.trim()).filter((x) => x.length >= 2);
let goalCount = 0;
for (const f of ['earth-lessons.json', 'ai-lessons.json', 'history-lessons.json']) for (const [id, l] of Object.entries(rd(f))) {
  const terms = termsOf.get(id) || [], said = new Set();
  for (const [i, b] of (l.blocks || []).entries()) {
    const txt = JSON.stringify(b);
    if (b.type === 'talk') { goalCount++; const n = [...(b.goal || '')].length;
      if (!b.goal) fail.push(`${f}: ${id} 第 ${i + 1} 張對話沒有 goal`); else if (n < 15 || n > 35) fail.push(`${f}: ${id} 第 ${i + 1} 張 goal ${n} 字，要 15～35`);
      const lines = JSON.stringify((b.lines || []).map((x) => x[1]));
      for (const x of terms) if (!said.has(x.t) && keys(x.t).some((k) => txt.includes(k)) && !keys(x.t).some((k) => lines.includes(k)))
        fail.push(`${f}: ${id} 第 ${i + 1} 張「這段要講」列了「${x.t}」，台詞沒提到（多半是 goal／title 寫到）`); }
    terms.forEach((x) => { if (keys(x.t).some((k) => txt.includes(k))) said.add(x.t); });
  }
}
for (const x of fail) console.log('FAIL ' + x);
console.log(fail.length ? `FAIL ${fail.length} 筆` : `PASS 關卡 ${total} 則、分類卡 why ${whyCount} 條、白板標題 t= ${tCount} 個（≤ ${HEAD_MAX} 字寬）、對話 goal ${goalCount} 段`);
process.exit(fail.length ? 1 : 0);
