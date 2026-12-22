// 掃全部對話（talk）每一句的小劇場白板：標題、看板數字放不放得下、是不是半個詞，台詞與白板對不上的列出來。用法：node tools/scan-board-heads.mjs [--all]
// 標題挑法與 stage.js 同一支（boardPlan）；寬度以中文字計（英數半格），標題上限 HEAD_MAX。--empty：另列出畫面單薄卻沒有標題的句子
import { readFileSync } from 'node:fs';
import { boardPlan, headWidth, HEAD_MAX } from '../stage.js';
import { DEMOS } from '../board-demos.js';
const rd = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const N = new Map([...rd('knowledge.json').notes, ...rd('claude-notes.json'), ...rd('net-notes.json'), ...rd('earth-notes.json'), ...rd('history-notes.json')].map((n) => [n.id, n]));
const all = process.argv.includes('--all'), bad = []; let lines = 0, heads = 0;
const clean = (s) => String(s).replace(/(\d)\s+([%％])/g, '$1$2');
for (const f of ['ai-lessons.json', 'earth-lessons.json', 'history-lessons.json']) {
  for (const [id, LK] of Object.entries(rd(f))) {
    const n = N.get(id) || {};
    // 同 world.js lesson() 的 boardTerms
    const terms = [...(n.terms || []).map((x) => x.t), n.title, ...(LK.blocks || []).flatMap((b) => [b.title, ...(b.items || []).map((x) => x.t), ...(b.bins || []).map((x) => x.label), ...(b.type === 'compare' ? b.cols || [] : [])])].filter(Boolean);
    LK.blocks.forEach((b, bi) => {
      if (b.type !== 'talk') return;
      const L = b.lines.map((l) => [l[0], clean(l[1]), l[2]]);
      if (DEMOS[L[0][1]]) return; // 有手做動畫的段落白板不走標題
      boardPlan(L, b.goal, terms).forEach(({ sc, head }, i) => {
        lines++; if (head) heads++;
        const why = [];
        if (head && headWidth(head) > HEAD_MAX) why.push('標題太寬');
        if (/[A-Za-z]$/.test(head) && !/\b[A-Za-z][A-Za-z0-9.+-]*$/.test(head)) why.push('標題切到英文字');
        if (process.argv.includes('--empty') && !head && !sc.n && !sc.bar && sc.tilt == null && sc.items.length <= 2) why.push('白板沒有標題');
        if (all || why.length) bad.push(`${why.join('、') || '　'}\t${id} 第${bi + 1}段第${i + 1}句\t白板「${head}${sc.n ? ` n=${sc.n}` : ''}」\t台詞：${L[i][1].slice(0, 40)}`);
      });
    });
  }
}
for (const x of bad) console.log(x);
console.log(`句數 ${lines}，有標題 ${heads}，${all ? '' : `有問題 ${bad.length}`}`);
process.exit(!all && bad.length ? 1 : 0);
