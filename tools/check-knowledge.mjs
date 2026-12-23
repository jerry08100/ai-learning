// knowledge.json 硬檢查：schema、id 唯一、出處必附、題目掛載覆蓋率。
// 用法：node tools/check-knowledge.mjs（在 01_網站/ 下跑）
import fs from 'fs';
import { K_STOP } from '../kmatch.js'; // 停用字表與前端共用：出現率太高的字沒有鑑別力，不能當命中證據

const K = JSON.parse(fs.readFileSync('knowledge.json', 'utf8'));
const Q = JSON.parse(fs.readFileSync('questions.json', 'utf8'));
const notes = K.notes || [];
const fail = [];
const warn = [];
const REQ = ['id', 'title', 'levels', 'subject', 'topics', 'chapters', 'summary', 'body', 'refs'];

const seen = new Set();
for (const n of notes) {
  const at = n.id || '(無 id)';
  for (const f of REQ) {
    const v = n[f];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) fail.push(`${at}: 缺 ${f}`);
  }
  if (seen.has(n.id)) fail.push(`${at}: id 重複`);
  seen.add(n.id);
  if (!/^k-[a-z0-9-]+$/.test(n.id || '')) fail.push(`${at}: id 格式應為 k-xxx（小寫英數與連字號）`);
  for (const l of n.levels || []) if (!['初級', '中級'].includes(l)) fail.push(`${at}: levels 只能是 初級／中級，出現「${l}」`);
  for (const r of n.refs || []) {
    if (!r.t) fail.push(`${at}: refs 少了來源名稱`);
    if (r.u && !/^https:\/\//.test(r.u)) fail.push(`${at}: 來源網址必須是 https（${r.u}）`);
  }
  if ((n.summary || '').length > 60) warn.push(`${at}: summary 偏長（${n.summary.length} 字），建議一句話收掉`);
}

// 掛載：topic 精準對應優先，chapter 當退路；與 app.js 的 notesFor() 同規則
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
const byTopic = new Map(), byChap = new Map();
for (const n of notes) {
  for (const t of n.topics || []) { const k = norm(t); if (k) (byTopic.get(k) || byTopic.set(k, []).get(k)).push(n.id); }
  for (const c of n.chapters || []) (byChap.get(c) || byChap.set(c, []).get(c)).push(n.id);
}
const miss = new Map();
for (const q of Q.questions) {
  if (q.note) { for (const id of [].concat(q.note)) if (!seen.has(id)) fail.push(`${q.id}: note 指到不存在的知識點 ${id}`); continue; } // 題目自帶 note＝逐題指定
  if (byTopic.has(norm(q.topic)) || byChap.has(q.chapter)) continue;
  const k = q.chapter || q.subject || '(無章節)';
  miss.set(k, (miss.get(k) || 0) + 1);
}
for (const [ch, n] of miss) warn.push(`章節「${ch}」的 ${n} 題連章節層級都對不到知識點`);

// 相關度：走 chapter 退路的題，知識點關鍵字有沒有真的出現在題幹／選項／解析裡。
// 與 app.js 的 rankByRelevance() 同規則；重疊為零＝掛的是「同章節但不對題」的知識點。
const keysOf = new Map(notes.map((n) => [n.id, [...new Set([
  ...(n.topics || []),
  ...String(n.title || '').split(/[\s,，、：:（）()／/]+/),
])].map(norm).filter((s) => s.length >= 2 && !K_STOP.has(s))]));

// 重算每個關鍵字在題庫的出現率，超過 15% 又沒被停用就提醒（題庫長大後這張表會過時）
const hays = Q.questions.map((q) => norm(`${q.question}${(q.options || []).join('')}${q.explanation || ''}`));
const allKeys = [...new Set(notes.flatMap((n) => [...new Set([
  ...(n.topics || []),
  ...String(n.title || '').split(/[\s,，、：:（）()／/]+/),
])].map(norm).filter((s) => s.length >= 2)))];
for (const k of allKeys) {
  if (K_STOP.has(k)) continue;
  const df = hays.reduce((a, h) => a + (h.includes(k) ? 1 : 0), 0) / hays.length;
  if (df > 0.15) warn.push(`關鍵字「${k}」出現在 ${(df * 100).toFixed(0)}% 的題目裡，鑑別力不足，建議加進 kmatch.js 的 K_STOP`);
}
// 實際掛載數：照 app.js 的對應順序算，world-pool.json（知識大陸逐題判斷的對應）→ 題目 note → topic → chapter＋關鍵字。
// chapter 退路只掛關鍵字真的有重疊的（零重疊寧可不掛，不硬湊覆蓋率）。
const WP = fs.existsSync('world-pool.json') ? JSON.parse(fs.readFileSync('world-pool.json', 'utf8')) : {};
const qids = new Set(Q.questions.map((q) => q.id));
const inWP = new Set();
for (const [nid, ids] of Object.entries(WP)) {
  if (!seen.has(nid)) fail.push(`world-pool.json: 知識點 ${nid} 不存在`);
  for (const id of ids) { if (!qids.has(id)) fail.push(`world-pool.json: ${nid} 指到不存在的題目 ${id}`); inWP.add(id); }
}
// world-dup.json：換句話說的同組題，抽題時不一起出現；一題只能在一組，且都要是地圖用得到的題
const dupSeen = new Set();
for (const g of JSON.parse(fs.readFileSync('world-dup.json', 'utf8'))) {
  if (g.length < 2) fail.push(`world-dup.json: 只有一題的組 ${g}`);
  for (const id of g) { if (!inWP.has(id) || dupSeen.has(id)) fail.push(`world-dup.json: ${id} 不在對應表或重複列組`); dupSeen.add(id); }
}
let wpHit = 0, noteHit = 0, tHit = 0, fbHit = 0, fbNone = 0;
const bySrc = new Map();
for (const q of Q.questions) {
  const src = q.source || '歷屆';
  if (!bySrc.has(src)) bySrc.set(src, [0, 0]);
  const row = bySrc.get(src);
  row[0]++;
  if (inWP.has(q.id)) { wpHit++; row[1]++; continue; } // 在對應表的題目，前端只看對應表，note／topic 都不看
  if (q.note) { if (q.note.length) { noteHit++; row[1]++; } else fbNone++; continue; } // note 空清單＝明確不掛
  if (byTopic.has(norm(q.topic))) { tHit++; row[1]++; continue; }
  const pool = byChap.get(q.chapter);
  if (!pool) { fbNone++; continue; }
  const hay = norm(`${q.question}${(q.options || []).join('')}${q.explanation || ''}`);
  const best = Math.max(...pool.map((id) => keysOf.get(id).filter((k) => hay.includes(k)).length));
  if (best > 0) { fbHit++; row[1]++; } else fbNone++;
}

console.log(`知識點 ${notes.length} 則｜topic 索引 ${byTopic.size} 個｜chapter 索引 ${byChap.size} 個`);
console.log(`題目 ${Q.questions.length} 題（照前端順序）：world-pool 對應表 ${wpHit} 題、題目 note ${noteHit} 題、topic 精準掛載 ${tHit} 題、chapter 且關鍵字有重疊 ${fbHit} 題、不掛任何知識點 ${fbNone} 題`);
console.log('各來源實際掛得到知識點的比例：');
for (const [src, [t, h]] of [...bySrc].sort((a, b) => b[1][0] - a[1][0])) {
  console.log(`  ${src.padEnd(6)} ${h}/${t} = ${(h / t * 100).toFixed(0)}%`);
}
for (const w of warn) console.log('WARN ' + w);
if (fail.length) { console.error(`\nFAIL ${fail.length} 項：`); fail.forEach((f) => console.error('  - ' + f)); process.exit(1); }
console.log('OK');
