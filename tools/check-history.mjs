// 華夏史國資料硬檢查：history-world.json／history-notes.json／history-quiz.json（互動關卡在 check-lessons.mjs 一起驗）
// 規則照 check-earth.mjs，差別：沒有考綱代碼與級別；題目解析要逐項交代 (A)～(D)；每則要有互動關卡。
// 用法：node tools/check-history.mjs（在 01_網站/ 下跑）。有 FAIL 就 exit 1。
import fs from 'fs';

const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const W = rd('history-world.json'), N = rd('history-notes.json'), Q = rd('history-quiz.json'), L = rd('history-lessons.json');
const fail = [], warn = [];
const REQ = ['id', 'region', 'title', 'summary', 'body', 'pitfalls', 'terms', 'topics', 'refs'];

const NM = new Map();
for (const n of N) {
  const at = n.id || '(無 id)';
  for (const f of REQ) { const v = n[f]; if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) fail.push(`${at}: 缺 ${f}`); }
  if (NM.has(n.id)) fail.push(`${at}: id 重複`); NM.set(n.id, n);
  if (!/^h-[a-z]+-[a-z0-9-]+$/.test(n.id || '')) fail.push(`${at}: id 格式應為 h-<區>-xxx`);
  for (const r of n.refs || []) if (!r.t || !/^https:\/\//.test(r.u || '')) fail.push(`${at}: 出處要有名稱與 https 網址`);
  for (const t of n.terms || []) if (!t.t || !t.d) fail.push(`${at}: 名詞解釋缺欄位`);
  if (!L[n.id]) fail.push(`${at}: 沒有互動關卡（history-lessons.json）`);
  if ((n.summary || '').length > 60) warn.push(`${at}: summary ${n.summary.length} 字，建議 60 字內`);
  const len = (n.body || '').length; if (len < 400) warn.push(`${at}: 內文只有 ${len} 字`);
}
for (const id of Object.keys(L)) if (!NM.has(id)) fail.push(`history-lessons.json: ${id} 不是知識點`);

// 地圖：每則恰好出現一次、所在區層跟知識點的 region／layer 一致、開放條件指到存在的層、不會卡死
const used = new Map(), layerKeys = new Set();
for (const r of W.regions) r.layers.forEach((l, i) => { layerKeys.add(`${r.id}:${i}`); for (const id of l.notes) { const n = NM.get(id);
  if (!n) fail.push(`world ${r.id}:${i} 引用不存在的知識點 ${id}`); else if (n.region !== r.id || n.layer !== i) fail.push(`${id} 的 region/layer（${n.region}:${n.layer}）跟地圖位置 ${r.id}:${i} 不一致`);
  used.set(id, (used.get(id) || 0) + 1); } });
for (const [id, k] of used) if (k > 1) fail.push(`${id} 在地圖上出現 ${k} 次`);
for (const id of NM.keys()) if (!used.has(id)) fail.push(`${id} 沒放進任何區域`);
for (const r of W.regions) r.layers.forEach((l, i) => l.req.forEach((k) => { if (!layerKeys.has(k)) fail.push(`${r.id}:${i} 的開放條件 ${k} 不存在`); }));
{ const ok = new Set(); let grew = true;
  while (grew) { grew = false; for (const r of W.regions) r.layers.forEach((l, i) => { const k = `${r.id}:${i}`; if (!ok.has(k) && l.req.every((x) => ok.has(x))) { ok.add(k); grew = true; } }); }
  for (const k of layerKeys) if (!ok.has(k)) fail.push(`${k} 永遠打不開（開放條件循環）`); }

// 題目：四選一、逐項解析（正解＋其他三個選項都要交代）、選項不重複
const QI = new Set(), per = new Map([...NM.keys()].map((id) => [id, 0]));
for (const q of Q) {
  const at = q.id || '(無 id)';
  if (QI.has(q.id)) fail.push(`${at}: id 重複`); QI.add(q.id);
  if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !String(o).trim())) fail.push(`${at}: 選項要 4 個且不可空白`);
  else if (new Set(q.options).size !== 4) fail.push(`${at}: 選項重複`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) fail.push(`${at}: answer 要是 0～3 的整數`);
  if (!q.question) fail.push(`${at}: 缺題幹`);
  const e = q.explanation || '';
  if (!e.startsWith(`正解 (${'ABCD'[q.answer]})`)) fail.push(`${at}: 解析要以「正解 (${'ABCD'[q.answer]})」開頭`);
  for (const k of 'ABCD') if (!e.includes(`(${k})`)) fail.push(`${at}: 解析沒交代 (${k})`);
  if (!/記憶點：/.test(e)) warn.push(`${at}: 解析沒有記憶點`);
  const ns = [].concat(q.note || []); if (!ns.length) fail.push(`${at}: 沒有對到知識點`);
  for (const id of ns) { if (!per.has(id)) fail.push(`${at}: note ${id} 不存在`); else per.set(id, per.get(id) + 1); }
}
for (const [id, k] of per) if (k < 3) fail.push(`${id}「${NM.get(id).title}」只有 ${k} 題，至少要 3 題`);
for (const r of W.regions) r.layers.forEach((l, i) => { const n = Q.filter((q) => [].concat(q.note).some((x) => l.notes.includes(x))).length;
  if (n < 8) fail.push(`${r.id}:${i} 試煉只有 ${n} 題，至少要 8 題`); });
// 正解位置別太集中（盲答時「挑最長／挑 B」不能穩贏）
const pos = [0, 0, 0, 0]; Q.forEach((q) => pos[q.answer]++);
if (Math.max(...pos) > Q.length * 0.45) warn.push(`正解位置分布 ${pos.join('/')}，有一個位置超過 45%`);

console.log(`知識點 ${N.length} 則、題目 ${Q.length} 題（正解 A/B/C/D＝${pos.join('/')}）、關卡 ${Object.keys(L).length} 則、區域 ${W.regions.length}、層 ${layerKeys.size}`);
warn.forEach((m) => console.log('WARN', m));
fail.forEach((m) => console.log('FAIL', m));
console.log(fail.length ? `FAIL ${fail.length} 項` : 'PASS');
process.exit(fail.length ? 1 : 0);
