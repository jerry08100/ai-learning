// node playcards.test.mjs — 五種互動卡的判定與格式檢查，壞掉就會 throw。
import assert from 'node:assert';
import { judgeRank, tuneSide, tuneStart, spotLeft, checkPlay } from './playcards.js';

assert.deepEqual(judgeRank([42.4, 39.2, 11.7], [0, 1, 2]), [true, true, true]);
assert.deepEqual(judgeRank([20, 5000, 80], [2, 1, 0]), [false, false, true], '第 1、2 名對調，第 3 名仍對');
assert.deepEqual(judgeRank([5, 5, 1], [1, 0, 2]), [true, true, true], '同分誰先都算對');
assert.deepEqual([0, 1, 2].map((i) => tuneSide(i, 1)), [-1, 0, 1]);
for (let n = 3; n <= 5; n++) for (let a = 0; a < n; a++) assert.notEqual(tuneStart(n, a), a, '起點不能是正解');
const L = [{ bad: true }, {}, { bad: true }];
assert.equal(spotLeft(L, new Set()), 2); assert.equal(spotLeft(L, new Set([0, 1])), 1, '點到沒問題的句子不算抓到'); assert.equal(spotLeft(L, new Set([0, 2])), 0);

const w = '這是一段夠長的說明文字';
const good = {
  quest: { role: 'r', end: 'e', gates: [1, 2].map(() => ({ n: 'n', q: 'q', opts: [{ t: 'a', out: 'x', ok: true }, { t: 'b', out: 'y' }] })) },
  spot: { doc: 'd', ok: 'o', lines: ['a', 'b', 'c', 'd'].map((t, i) => ({ t, why: w, ...(i ? {} : { bad: true }) })) },
  predict: { q: 'q', why: 'w', unit: '%', bars: [{ l: 'a', v: 1 }, { l: 'b', v: 2 }] },
  order: { q: 'q', ok: 'o', steps: ['a', 'b', 'c', 'd'].map((t, i) => ({ t, why: 'w', ...(i ? { early: 'e' } : {}) })) },
  tune: { q: 'q', knob: 'k', ok: 'o', ans: 1, low: 'l', high: 'h', meters: [{ l: 'a', unit: '%', max: 1 }, { l: 'b', unit: '%', max: 1 }], stops: ['a', 'b', 'c'].map((t) => ({ t, art: 'x', say: 's', m: [0, 1] })) },
};
for (const [type, d] of Object.entries(good)) assert.deepEqual(checkPlay({ type, ...d }), [], type);
const bad = (type, f) => { const d = structuredClone({ type, ...good[type] }); f(d); assert.ok(checkPlay(d).length, `${type} 該擋沒擋：${f}`); };
bad('quest', (d) => delete d.gates[0].opts[0].ok); bad('quest', (d) => (d.gates[0].opts[1].ok = true)); bad('quest', (d) => d.gates.pop()); bad('quest', (d) => (d.gates[0].q = '長'.repeat(61)));
bad('spot', (d) => delete d.lines[0].bad); bad('spot', (d) => d.lines.forEach((x) => (x.bad = true))); bad('spot', (d) => (d.lines[1].why = '')); bad('spot', (d) => d.lines.pop());
bad('predict', (d) => (d.bars[0].v = 2)); bad('predict', (d) => (d.bars[0].v = '1')); bad('predict', (d) => d.bars.pop());
bad('order', (d) => delete d.steps[1].early); bad('order', (d) => (d.steps[1].t = 'a')); bad('order', (d) => d.steps.pop());
bad('tune', (d) => (d.ans = 3)); bad('tune', (d) => delete d.low); bad('tune', (d) => d.meters.pop()); bad('tune', (d) => (d.stops[0].m = [1]));
console.log('PASS playcards');
