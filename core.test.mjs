// node core.test.mjs  — 邏輯壞掉就會 throw。
import assert from 'node:assert';
import { nextBox, isMastered, scoreExam, progressStats, wrongQuestionIds, toMarkdown, reviewPriority,
  bankOf, levelOf, isOfficial, countIn, firstLevelWith, subjectsIn, resolveSubs, rangeQuestions, mergeWorld, rvPending, rvAdd, rvClear, fixFail, rvFill,
  FADE, DAY, LONG, okNote, isFaded, fadedIds, fadeFix, fadeUp, learned, fadeStart, spreadDup } from './core.js';

// 出題優先序:錯題(0) < 沒做過(1) < 做過未掌握(2) < 已掌握(3)
assert.equal(reviewPriority({ box: 1, attempts: 2, wrong: 1 }), 0);
assert.equal(reviewPriority({ box: 1, attempts: 0, wrong: 0 }), 1);
assert.equal(reviewPriority({ box: 2, attempts: 1, wrong: 0 }), 2);
assert.equal(reviewPriority({ box: 3, attempts: 3, wrong: 0 }), 3);

// Leitner(MASTER_BOX=3:連對 2 次即掌握)
assert.equal(nextBox(1, true), 2);
assert.equal(nextBox(2, true), 3, '連對 2 次到頂');
assert.equal(nextBox(3, true), 3, '已到頂不超過 3');
assert.equal(nextBox(2, false), 1, '答錯掉回 1');
assert.equal(isMastered(3), true);
assert.equal(isMastered(2), false);

// 計分
const qs = [
  { id: 'a', subject: 'S1', answer: 1, options: ['x', 'y'], question: 'qa' },
  { id: 'b', subject: 'S1', answer: 0, options: ['x', 'y'], question: 'qb' },
  { id: 'c', subject: 'S2', answer: 1, options: ['x', 'y'], question: 'qc', explanation: 'because' },
];
const r = scoreExam(qs, [1, 1, null]); // a 對、b 錯、c 未作答(錯)
assert.equal(r.correct, 1);
assert.equal(r.wrong, 2);
assert.deepEqual(r.wrongIds, ['b', 'c']);
assert.equal(r.percent, 33.3);

// 統計 + 錯題
const prog = {
  a: { box: 5, attempts: 5, correct: 5, wrong: 0 },
  b: { box: 1, attempts: 2, correct: 0, wrong: 2 },
};
const st = progressStats(qs, prog);
assert.equal(st.practiced, 2);
assert.equal(st.mastered, 1);
assert.equal(st.wrongNow, 1);
const s1 = st.subjects.find((s) => s.subject === 'S1');
assert.equal(s1.accuracy, 71.4); // 5 correct / 7 attempts
assert.deepEqual(wrongQuestionIds(qs, prog), ['b']);

// markdown 匯出(收星標)
const md = toMarkdown(qs, { c: { starred: true, note: '記得 RAG' } });
assert.ok(md.includes('[S2]'));
assert.ok(md.includes('A. x'), '要列出所有選項');
assert.ok(md.includes('B. y ✓（正解）'), '正解選項要標 ✓');
assert.ok(md.includes('我的筆記：記得 RAG'));
assert.ok(!md.includes('qa'), '沒星標也沒筆記的不該出現');

// 有筆記但沒星標也要收(筆記不漏)
const md2 = toMarkdown(qs, { a: { note: '只有筆記沒星標' } });
assert.ok(md2.includes('只有筆記沒星標'), '有筆記就該收');
assert.ok(md2.includes('qa'));

// ---- 練習範圍:題庫 → 級別 → 科目 ----
const bank = [
  { id: 'p1', level: '初級', subject: '初1' },                    // 歷屆(無 source 欄)
  { id: 'p2', level: '初級', subject: '初1', source: '學習指引' },
  { id: 'p3', level: '初級', subject: '初2' },
  { id: 'c1', level: '初級', subject: '初1', source: '自製題' },
  { id: 'c2', level: '初級', subject: '初2', source: '自製題' },
  { id: 'm1', level: '初級', subject: '初1', source: '延伸題' },
  { id: 'g1', level: '中級', subject: '中1' },
  { id: 'g2', level: '中級', subject: '中2' },
];
const ids = (pref) => rangeQuestions(bank, pref).map((q) => q.id);
// 預設(沒設過偏好)= 全題庫 + 初級 + 科目全選
assert.deepEqual(ids({}), ['p1', 'p2', 'p3', 'c1', 'c2', 'm1'], '預設出初級全題庫');
assert.equal(bankOf(undefined).key, 'all');
assert.equal(bankOf('亂填').key, 'all', '認不得的題庫回全題庫');
assert.equal(levelOf('亂填'), '初級', '認不得的級別回初級');
// 級別
assert.deepEqual(ids({ lv: '中級' }), ['g1', 'g2']);
assert.deepEqual(ids({ lv: 'all' }).length, 8, '全部級別+預設全題庫=整包');
// 選官方題就一題非官方都不能漏進來
assert.deepEqual(ids({ bank: 'official' }), ['p1', 'p2', 'p3'], '官方題只出官方');
assert.deepEqual(ids({ bank: 'official', lv: 'all' }), ['p1', 'p2', 'p3', 'g1', 'g2']);
// 題庫
assert.deepEqual(ids({ bank: '自製題' }), ['c1', 'c2']);
assert.deepEqual(ids({ bank: '延伸題' }), ['m1']);
assert.deepEqual(ids({ bank: '歷屆' }), ['p1', 'p3'], '歷屆=沒有 source 欄的題');
assert.deepEqual(ids({ bank: '學習指引' }), ['p2']);
assert.deepEqual(ids({ bank: 'all', lv: 'all' }).length, 8);
// 科目多選(釘住題庫,只測科目那層)
assert.deepEqual(ids({ bank: 'official', subs: ['初2'] }), ['p3']);
assert.deepEqual(ids({ bank: 'official', subs: ['初1', '初2'] }), ['p1', 'p2', 'p3']);
assert.deepEqual(ids({ subs: ['初2'] }), ['p3', 'c2'], '全題庫時科目篩選也含非官方');
// 存的科目不屬於目前題庫/級別 → 當全選(不能變成 0 題)
assert.deepEqual(ids({ lv: '中級', subs: ['初1'] }), ['g1', 'g2'], '換級別後舊科目失效就全選');
assert.deepEqual(ids({ bank: 'official', subs: [] }), ['p1', 'p2', 'p3'], '空陣列也當全選');
// 科目清單與題數
assert.deepEqual(subjectsIn(bank, bankOf('official'), '初級'),
  [{ subject: '初1', count: 2 }, { subject: '初2', count: 1 }]);
assert.deepEqual([...resolveSubs(bank, bankOf('自製題'), '初級', null)], ['初1', '初2']);
// 級別題數 + 該題庫沒中級時自動跳級
assert.equal(countIn(bank, bankOf('official'), '中級'), 2);
assert.equal(countIn(bank, bankOf('自製題'), '中級'), 0, '自製題沒有中級');
assert.equal(firstLevelWith(bank, bankOf('自製題')), '初級');
assert.equal(firstLevelWith(bank, bankOf('official')), '初級');

// 世界地圖同步合併：聯集、知識點取新、通過取早、清除進度後舊紀錄不回來、cur 以本機為準
{
  const pc = { notes: { a: { s: 'fail', t: 10 }, b: { s: 'ok', t: 5 } }, passed: { 'r:0': 30 }, cur: 'x' };
  const ph = { notes: { a: { s: 'ok', t: 20 }, c: { s: 'ok', t: 7 } }, passed: { 'r:0': 25, 'r:1': 40 }, cur: 'y' };
  const m = mergeWorld(pc, ph);
  assert.deepEqual(m.notes, { a: { s: 'ok', t: 20 }, b: { s: 'ok', t: 5 }, c: { s: 'ok', t: 7 } });
  assert.deepEqual(m.passed, { 'r:0': 25, 'r:1': 40 });
  assert.equal(m.cur, 'x');
  assert.deepEqual(mergeWorld(m, m), m, '合併兩次結果不變');
  const reset = mergeWorld({ notes: { d: { s: 'ok', t: 60 } }, passed: {}, cur: 'x', resetAt: 50 }, ph);
  assert.deepEqual(reset.notes, { d: { s: 'ok', t: 60 } }); assert.deepEqual(reset.passed, {}); assert.equal(reset.resetAt, 50);
  assert.deepEqual(mergeWorld({}, {}), { notes: {}, passed: {}, rv: {}, cur: undefined });
  // 複習清單：答對移除的記號（ok:1、較新）不會被另一台舊的待複習加回來
  const rm = mergeWorld({ rv: { q1: { n: 'a', t: 30, ok: 1 } } }, { rv: { q1: { n: 'a', t: 10 }, q2: { n: 'b', t: 12 } } });
  assert.deepEqual(rm.rv, { q1: { n: 'a', t: 30, ok: 1 }, q2: { n: 'b', t: 12 } });
}

// 複習清單：答錯加入→知識點待複習；同一則的題全答對才變熟練；舊 fail 轉待複習並補題
{
  const st = { notes: { a: { s: 'ok', t: 1 } } };
  rvAdd(st, 'q1', 'a', 10); rvAdd(st, 'q2', 'a', 11);
  assert.equal(st.notes.a.s, 'rv'); assert.equal(rvPending(st).length, 2);
  assert.equal(rvClear(st, 'q1', 20), true); assert.equal(st.notes.a.s, 'rv', '還有一題沒答對');
  assert.equal(rvClear(st, 'q1', 21), false, '已移除的不重複算');
  rvClear(st, 'q2', 22); assert.equal(st.notes.a.s, 'ok'); assert.equal(rvPending(st).length, 0);
  assert.equal(rvClear(st, 'nope'), false);
  const old = { notes: { x: { s: 'fail', t: 5 }, y: { s: 'fail', t: 6 }, z: { s: 'ok', t: 7 }, w: { s: 'fail', t: 8 } } };
  fixFail(old); assert.deepEqual(old.notes, { x: { s: 'rv', t: 5 }, y: { s: 'rv', t: 6 }, z: { s: 'ok', t: 7 }, w: { s: 'rv', t: 8 } });
  const QS = { x: [{ id: 'x1' }, { id: 'x2' }, { id: 'x3' }], y: [] }; // w：資料沒載到（null）
  assert.equal(rvFill(old, (n) => QS[n] || null, 2, 9), true);
  assert.deepEqual(rvPending(old).map((v) => v.q), ['x1', 'x2']); assert.equal(old.notes.y.s, 'ok', '沒題可出就算熟練');
  assert.equal(old.notes.w.s, 'rv', '資料沒載到先不動');
  assert.equal(rvFill(old, (n) => QS[n] || null, 2, 9), false, '補過不重補');
}

// ipasAI 開放教材題：自成一個題庫、不算官方（官方題庫與模擬考試卷都排除）
{
  const pa = { id: 'x1', level: '中級', subject: '中1', source: 'ipasAI' }, off = { id: 'x2', level: '中級', subject: '中1' };
  assert.ok(bankOf('ipasAI').test(pa) && !bankOf('ipasAI').test(off));
  assert.ok(!isOfficial(pa) && isOfficial(off) && !bankOf('official').test(pa));
}

// 褪色複習（finH）：1／3／7／21 天到期褪色，答對升級，21 天那級答對後長期記住
{
  const T0 = 1e12, D = DAY;
  assert.deepEqual(FADE, [1, 3, 7, 21]);
  const v = okNote(T0); assert.deepEqual(v, { s: 'ok', t: T0, lv: 0, f: T0 });
  assert.ok(!isFaded(v, T0 + D - 1), '未滿 1 天不褪色'); assert.ok(isFaded(v, T0 + D), '滿 1 天褪色');
  assert.ok(!isFaded({ s: 'rv', t: 0, lv: 0, f: 0 }, T0), '待複習不算褪色');
  assert.ok(!isFaded({ s: 'ok', t: 0, lv: LONG, f: 0 }, T0), '長期記住不褪色');
  // 升級：lv0→1 重新計時，3 天後才再褪色
  const st = { notes: { a: okNote(T0), b: okNote(T0) }, rv: {} };
  assert.deepEqual(fadedIds(st, T0 + 2 * D), ['a', 'b']);
  assert.equal(fadeUp(st, 'a', T0 + 2 * D), true); assert.equal(st.notes.a.lv, 1); assert.equal(st.notes.a.t, T0 + 2 * D, '升級要更新 t 給同步比新舊');
  assert.ok(!isFaded(st.notes.a, T0 + 4 * D)); assert.ok(isFaded(st.notes.a, T0 + 5 * D));
  for (let i = 0; i < 5; i++) fadeUp(st, 'a', T0); assert.equal(st.notes.a.lv, LONG, '上限＝長期記住');
  assert.ok(!isFaded(st.notes.a, T0 + 999 * D));
  // 答錯：轉待複習、題目進清單；之後答對回到熟練 lv0
  rvAdd(st, 'qb', 'b', T0 + 3 * D); assert.equal(st.notes.b.s, 'rv'); assert.deepEqual(fadedIds(st, T0 + 3 * D), []);
  rvClear(st, 'qb', T0 + 4 * D); assert.deepEqual(st.notes.b, okNote(T0 + 4 * D));
  assert.equal(fadeUp(st, 'b', T0) && fadeUp({ notes: { x: { s: 'rv', t: 0 } } }, 'x'), false, '不是熟練不能升級');
  // 舊進度：沒有 lv／f 的 ok 當 lv0、f＝第一次開新版那天 + id 雜湊 0～6 天，t 不動；不管哪天才開新版都不會一載入就褪色
  const mk = () => ({ notes: { p: { s: 'ok', t: 5 }, q: { s: 'ok', t: 6 }, r: { s: 'rv', t: 7 } }, passed: { 'plain:0': 5 }, rv: { qq: { n: 'r', t: 7 } } });
  for (const day of [0, 8, 45]) { const now = T0 + day * D, o = mk(); assert.equal(fadeFix(o, now), true);
    assert.deepEqual(o.notes.p, { s: 'ok', t: 5, lv: 0, f: fadeStart('p', now) }); assert.deepEqual(o.notes.r, { s: 'rv', t: 7 });
    assert.deepEqual(fadedIds(o, now), [], `第 ${day} 天才開新版也不會一開就褪色`); assert.equal(fadeFix(o, now + D), false, '補過不重補'); }
  const days = new Set(Array.from({ length: 50 }, (_, i) => (fadeStart(`n${i}`, T0) - T0) / D)); assert.ok(days.size > 3 && Math.max(...days) <= 6, '分散在一週內');
  // 跨裝置模擬（照 world.js 開頁順序）：雲端舊格式 → A 第 0 天、B 第 2 天各自補出不同 f；同步後收斂、之後不再上傳，兩台 f 相同
  { const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
    let remote = mk(); const A = mk(), B = mk(), pushes = [];
    const open = (S, now) => { fadeFix(S, now); const m = mergeWorld(S, remote); Object.keys(S).forEach((x) => delete S[x]); Object.assign(S, m); fadeFix(S, now);
      const p = canon(m) !== canon(remote); if (p) remote = structuredClone(m); pushes.push(p); };
    [[A, 0], [B, 2], [A, 3], [B, 4], [A, 5], [B, 6]].forEach(([S, d]) => open(S, T0 + d * D));
    assert.deepEqual(pushes, [true, true, false, false, false, false]); assert.deepEqual(A.notes, B.notes); }
  // t 平手：不管誰當本機都選同一筆（lv 高者，再比 f 大者）
  const x1 = { s: 'ok', t: 5, lv: 1, f: 9 }, x2 = { s: 'ok', t: 5, lv: 0, f: 20 }, x3 = { s: 'ok', t: 5, lv: 1, f: 12 };
  assert.deepEqual(mergeWorld({ notes: { p: x1 } }, { notes: { p: x2 } }).notes.p, x1); assert.deepEqual(mergeWorld({ notes: { p: x2 } }, { notes: { p: x1 } }).notes.p, x1);
  assert.deepEqual(mergeWorld({ notes: { p: x1 } }, { notes: { p: x3 } }).notes.p, x3); assert.deepEqual(mergeWorld({ notes: { p: x3 } }, { notes: { p: x1 } }).notes.p, x3);
  assert.deepEqual(mergeWorld({ notes: { p: { s: 'rv', t: 5 } } }, { notes: { p: x2 } }), mergeWorld({ notes: { p: x2 } }, { notes: { p: { s: 'rv', t: 5 } } }), '狀態不同也一致');
  // 同步合併：新欄位跟著整筆走，升級過（t 較新）的那台贏
  const m = mergeWorld({ notes: { p: { s: 'ok', t: 9, lv: 2, f: 9 } } }, { notes: { p: { s: 'ok', t: 5, lv: 0, f: 5 } } });
  assert.deepEqual(m.notes.p, { s: 'ok', t: 9, lv: 2, f: 9 });
  // 讀完一則：第一次→lv0；重讀沒褪色的不打回 0；重讀褪色的算複習一次；還有待複習→rv
  const s2 = { notes: { k: { s: 'ok', t: 1, lv: 2, f: T0 } } };
  learned(s2, 'k', 0, T0 + D); assert.equal(s2.notes.k.lv, 2);
  learned(s2, 'k', 0, T0 + 7 * D); assert.equal(s2.notes.k.lv, 3);
  learned(s2, 'n', 0, T0); assert.deepEqual(s2.notes.n, okNote(T0));
  learned(s2, 'n', 1, T0); assert.equal(s2.notes.n.s, 'rv');
}

{ // 換句話說的同組題：先各出一題，其餘排最後，一題都不少
  const q = [{ id: 'a', dup: 0 }, { id: 'b', dup: 0 }, { id: 'c' }, { id: 'd', dup: 1 }, { id: 'e' }];
  assert.equal(spreadDup(q).map((x) => x.id).join(''), 'acdeb'); assert.deepEqual(spreadDup([]), []);
}

console.log('PASS');
