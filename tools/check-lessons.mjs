// 檢查互動關卡資料（earth-lessons.json、ai-lessons.json）：格式、算式、對到的知識點存在。用法：node tools/check-lessons.mjs
import { readFileSync } from 'node:fs';
import { validate } from '../lessonkit.js';
const rd = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const notes = new Set([...rd('earth-notes.json').map((n) => n.id), ...rd('knowledge.json').notes.map((n) => n.id), ...rd('claude-notes.json').map((n) => n.id), ...rd('net-notes.json').map((n) => n.id)]);
const fail = []; let total = 0;
for (const f of ['earth-lessons.json', 'ai-lessons.json']) {
  const L = rd(f);
  for (const [id, l] of Object.entries(L)) { total++; if (!notes.has(id)) fail.push(`${f}: ${id} 不是知識點`); fail.push(...validate(id, l).map((e) => `${f}: ${e}`)); }
}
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
for (const x of fail) console.log('FAIL ' + x);
console.log(fail.length ? `FAIL ${fail.length} 筆` : `PASS 關卡 ${total} 則`);
process.exit(fail.length ? 1 : 0);
