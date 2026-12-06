// 純邏輯,無 DOM、無 localStorage,方便用 node 測。app.js 與 core.test.mjs 都 import 這裡。

export const MASTER_BOX = 3; // box 從 1 起,到 3 視為「已掌握」= 連續答對 2 次

// Leitner 盒子：答對升一格(上限 MASTER_BOX)、答錯掉回 1。
export function nextBox(box, correct) {
  const b = box || 1;
  return correct ? Math.min(b + 1, MASTER_BOX) : 1;
}

// 出題優先序(數字小先練):答錯未掌握 > 沒做過 > 做過未掌握 > 已掌握。供「智慧複習」排序。
export function reviewPriority(p) {
  const x = p || { box: 1, attempts: 0, wrong: 0 };
  if (isMastered(x.box)) return 3;
  if (x.wrong > 0) return 0;        // 錯過又沒掌握 → 最該練
  if ((x.attempts || 0) === 0) return 1; // 沒做過
  return 2;                          // 做過但還沒掌握
}

export function isMastered(box) {
  return (box || 1) >= MASTER_BOX;
}

// 模擬考計分。questions 為出題順序,answers[i] 為該題選的選項 index(null=未作答)。
export function scoreExam(questions, answers) {
  let correct = 0;
  const wrongIds = [];
  questions.forEach((q, i) => {
    if (answers[i] === q.answer) correct++;
    else wrongIds.push(q.id);
  });
  const total = questions.length;
  return {
    total,
    correct,
    wrong: total - correct,
    percent: total ? Math.round((correct / total) * 1000) / 10 : 0,
    wrongIds,
  };
}

// 依科目彙整正確率與掌握度。progress 為 { [id]: {box, attempts, correct, wrong} }。
export function progressStats(questions, progress) {
  const bySubject = {};
  let practiced = 0, mastered = 0, wrongNow = 0;
  for (const q of questions) {
    const p = progress[q.id] || { box: 1, attempts: 0, correct: 0, wrong: 0 };
    const s = (bySubject[q.subject] ||= { subject: q.subject, total: 0, attempts: 0, correct: 0, mastered: 0 });
    s.total++;
    s.attempts += p.attempts;
    s.correct += p.correct;
    if (isMastered(p.box)) s.mastered++;
    if (p.attempts > 0) practiced++;
    if (isMastered(p.box)) mastered++;
    else if (p.wrong > 0) wrongNow++;
  }
  const subjects = Object.values(bySubject).map((s) => ({
    ...s,
    accuracy: s.attempts ? Math.round((s.correct / s.attempts) * 1000) / 10 : null,
  }));
  return { total: questions.length, practiced, mastered, wrongNow, subjects };
}

// 目前的錯題清單(答錯過、尚未掌握),供「只練錯題 / 錯題本」用。
export function wrongQuestionIds(questions, progress) {
  return questions
    .filter((q) => {
      const p = progress[q.id];
      return p && p.wrong > 0 && !isMastered(p.box);
    })
    .map((q) => q.id);
}

// ---- 練習範圍:題庫 → 級別 → 科目(三層)。純篩選,UI 在 app.js。----
// 非官方題(自製題/延伸題)的隔離改由「題庫」這層負責,預設 official,不再靠章節名比對。
// 非官方題來源（v120 加 ipasAI：zero2005x/ipasAI 開放教材中級模擬題，CC BY-NC-SA 4.0）；官方題庫、模擬考試卷都排除這些
export const UNOFFICIAL = ['自製題', '延伸題', 'ipasAI'];
export const isOfficial = (q) => !UNOFFICIAL.includes(q.source);
export const BANKS = [
  { key: 'official', label: '官方題（歷屆＋學習指引）', test: isOfficial },
  { key: '歷屆', label: '官方・只練歷屆考古題', test: (q) => (q.source || '歷屆') === '歷屆' },
  { key: '學習指引', label: '官方・只練學習指引範例', test: (q) => q.source === '學習指引' },
  { key: '自製題', label: '本站自製題（非官方）', test: (q) => q.source === '自製題' },
  { key: '延伸題', label: '延伸練習題（非官方）', test: (q) => q.source === '延伸題' },
  { key: 'ipasAI', label: 'ipasAI 中級模擬題（非官方・開放教材）', test: (q) => q.source === 'ipasAI' },
  { key: 'all', label: '全部（官方＋非官方）', test: () => true },
];
export const LEVELS = [['初級', '初級'], ['中級', '中級'], ['all', '全部']];
// 首訪預設 = 初級 + 全題庫(官方+非官方),使用者要求;改選後記在 store
export const DEFAULT_BANK = 'all';
export const bankOf = (key) => BANKS.find((b) => b.key === key) || BANKS.find((b) => b.key === DEFAULT_BANK);
export const levelOf = (lv) => (LEVELS.some(([k]) => k === lv) ? lv : '初級'); // 認不得就回初級
const inLevel = (q, lv) => lv === 'all' || q.level === lv;
export const countIn = (questions, bank, lv) => questions.filter((q) => bank.test(q) && inLevel(q, lv)).length;
// 換題庫後若目前級別是空的(例:某題庫沒有中級),跳到第一個有題的級別
export const firstLevelWith = (questions, bank) =>
  (LEVELS.find(([k]) => countIn(questions, bank, k)) || ['all'])[0];
// 該題庫＋級別下有哪些科目(帶題數)。科目名跨級別唯一(初級科目1≠中級科目1),故直接拿科目名當 key。
export function subjectsIn(questions, bank, lv) {
  const m = new Map();
  for (const q of questions) if (bank.test(q) && inLevel(q, lv)) m.set(q.subject, (m.get(q.subject) || 0) + 1);
  return [...m].map(([subject, count]) => ({ subject, count }));
}
// 沒選過、或存的科目已不在目前題庫/級別內 → 當成全選,免得換題庫後一題都選不到。
export function resolveSubs(questions, bank, lv, subs) {
  const all = subjectsIn(questions, bank, lv).map((s) => s.subject);
  const kept = Array.isArray(subs) ? subs.filter((s) => all.includes(s)) : [];
  return new Set(kept.length ? kept : all);
}
// 依偏好 {bank, lv, subs} 篩出題目池(練習頁、背題頁、今日挑戰共用同一份)。
export function rangeQuestions(questions, pref = {}) {
  const bank = bankOf(pref.bank), lv = levelOf(pref.lv);
  const subs = resolveSubs(questions, bank, lv, pref.subs);
  return questions.filter((q) => bank.test(q) && inLevel(q, lv) && subs.has(q.subject));
}

// 把「有星標或有筆記」的題 + 解析 + 筆記整理成 markdown,供匯出。
export function toMarkdown(questions, progress, title = 'iPAS 筆記') {
  const lines = [`# ${title}`, ''];
  let n = 0;
  for (const q of questions) {
    const p = progress[q.id];
    if (!p || (!p.starred && !p.note)) continue;
    n++;
    lines.push(`## ${n}. [${q.subject}] ${q.question}`);
    if (q.image) lines.push('- (此題含附圖,請對照站上題目)');
    q.options.forEach((o, i) => lines.push(`- ${'ABCD'[i]}. ${o}${i === q.answer ? ' ✓（正解）' : ''}`));
    if (q.explanation) lines.push(`- 解析：${q.explanation}`);
    if (p.note) lines.push(`- 我的筆記：${p.note}`);
    lines.push('');
  }
  if (n === 0) lines.push('_(還沒有星標或筆記的題目)_');
  return lines.join('\n');
}

// 世界地圖進度跨裝置合併（v119）：不互蓋，兩邊取聯集——知識點取較新的一筆、試煉通過取較早的時間；
// 任一邊按過「清除進度」(resetAt) 就丟掉比它舊的紀錄，免得被另一台的舊進度救回來。cur（勇者位置）以本機為準。
// rv（複習清單）跟 notes 同規則：每題取較新的一筆，答對移除留 ok:1 當記號，另一台的舊「待複習」才不會把它加回來。
export function mergeWorld(local = {}, remote = {}) {
  const r = Math.max(local.resetAt || 0, remote.resetAt || 0), out = { notes: {}, passed: {}, rv: {}, cur: local.cur || remote.cur };
  if (r) out.resetAt = r;
  for (const s of [local, remote]) {
    for (const f of ['notes', 'rv']) for (const [id, v] of Object.entries(s[f] || {})) if ((v?.t || 0) >= r && (!out[f][id] || (v.t || 0) > (out[f][id].t || 0))) out[f][id] = v;
    for (const [k, t] of Object.entries(s.passed || {})) if ((+t || 0) >= r && !(out.passed[k] <= +t)) out.passed[k] = +t;
  }
  return out;
}

// ---- 世界地圖的複習清單（v127）----
// 小檢查、試煉答錯不再要求整則重讀：知識點標成「學過、待複習」(notes[id].s = 'rv')，答錯的題放進 st.rv。
// st.rv[題目 id] = { n: 知識點 id, t: 時間, ok?: 1 }；ok:1 代表已答對移出清單（留著給跨裝置合併判斷）。
export const rvPending = (st) => Object.entries(st.rv || {}).filter(([, v]) => !v.ok).map(([q, v]) => ({ q, ...v }));
export function rvAdd(st, qid, n, t = Date.now()) { (st.rv ||= {})[qid] = { n, t }; st.notes[n] = { s: 'rv', t }; }
// 答對：移出清單；該則沒有待複習的題了就標成熟練
export function rvClear(st, qid, t = Date.now()) {
  const v = st.rv?.[qid]; if (!v || v.ok) return false;
  st.rv[qid] = { n: v.n, t, ok: 1 };
  if (!rvPending(st).some((x) => x.n === v.n) && st.notes[v.n]?.s === 'rv') st.notes[v.n] = { s: 'ok', t };
  return true;
}
// 舊進度相容：v126 以前答錯標 'fail'（要整則重讀），改成 'rv'；時間不動，跨裝置合併時不會比另一台新
export function fixFail(st) { for (const v of Object.values(st.notes || {})) if (v?.s === 'fail') v.s = 'rv'; }
// 待複習但清單裡沒有題的知識點（舊 fail 轉來的）：補進該則的題（qsOf 回傳該則題目，取前 k 題，各台挑到的一樣；回傳 null＝這則資料沒載到，先跳過）；沒題可出就直接算熟練
export function rvFill(st, qsOf, k = 2, t = Date.now()) {
  const has = new Set(rvPending(st).map((x) => x.n)); let changed = false;
  for (const [n, v] of Object.entries(st.notes || {})) if (v?.s === 'rv' && !has.has(n)) {
    const qs = qsOf(n); if (!qs) continue; changed = true;
    if (qs.length) qs.slice(0, k).forEach((q) => { (st.rv ||= {})[q.id] = { n, t }; }); else st.notes[n] = { s: 'ok', t };
  }
  return changed;
}
