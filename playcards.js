// 五種互動卡（使用者 2026-12-22：小算盤沒有學習作用，換成「先判斷、再看到後果或理由」）。
// quest 情境任務／spot 抓問題／predict 先猜再看／order 排順序／tune 調到剛好。資料格式與寫作要點：06_設計稿/新互動卡規格.md
// lessonkit.js 把工具（tx、h…）傳進 playCards() 後掛進元件表；樣式在 playcards.css。
// 版面不跳的做法：所有會換的文字都先疊一份隱形佔位在同一格，高度一開始就是最高那種，作答前後字級與位置不變。

export const PLAY_KIND = { quest: '情境任務', spot: '抓問題', predict: '先猜再看', order: '排順序', tune: '調到剛好' };

// ---- 判定（純函式，playcards.test.mjs 會測）----
// 名次：picks[名次] = 長條索引。數值一樣的長條誰先誰後都算對
export const judgeRank = (vals, picks) => { const top = [...vals].sort((a, b) => b - a); return picks.map((i, r) => vals[i] === top[r]); };
// 旋鈕：-1 太低、0 剛好、1 太高
export const tuneSide = (at, ans) => Math.sign(at - ans);
// 旋鈕起點：放在離正解最遠的那一端，不會一進來就是答案
export const tuneStart = (n, ans) => (ans >= n - 1 - ans ? 0 : n - 1);
// 抓問題：還剩幾句沒抓到
export const spotLeft = (lines, seen) => lines.filter((x, i) => x.bad && !seen.has(i)).length;

export function playCards({ tx, h, shuffle, seeIt }) {
  const art = (f) => new URL(`assets/stage/${f}.webp`, import.meta.url).href;
  const btn = (cls, html, fn) => { const b = h('button', cls, html); b.type = 'button'; b.onclick = fn; return b; };
  const replay = (e, cls) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };
  // 回饋區：texts 是所有可能出現的內容（隱形佔位），live 給報讀器念
  const note = (cls, texts) => { const el = h('div', `pc-note ${cls}`), live = h('div', 'pc-live'); live.setAttribute('role', 'status'); live.tabIndex = -1;
    texts.forEach((t) => { const g = h('div', 'pc-ghost', t); g.setAttribute('aria-hidden', 'true'); el.append(g); }); el.append(live);
    return { el, say(html, kind = '') { live.innerHTML = html; el.dataset.k = kind; if (kind) { replay(live, 'pop'); seeIt(el); } }, focus: () => live.focus({ preventScroll: true }) }; };
  const tag = (t, cls = '') => `<b class="pc-tag ${cls}">${t}</b> `;

  return {
    // {role, gates:[{n, q, opts:[{t, out, ok?}]}], end}
    quest(b, el, ctx, done) {
      const n = b.gates.length, path = h('ol', 'pc-path'), stage = h('div', 'pc-gates');
      path.innerHTML = b.gates.map((g) => `<li><i></i><span>${tx(g.n)}</span></li>`).join('') + '<li class="goal"><i>★</i><span>完成</span></li>';
      const me = h('span', 'pc-me', `<img src="${art('me')}" alt="">`); path.append(me); path.style.setProperty('--n', n + 1);
      el.append(path, stage);
      const go = (k) => { path.style.setProperty('--at', k); [...path.children].forEach((li, i) => { if (li.tagName !== 'LI') return; li.classList.toggle('past', i < k); li.classList.toggle('on', i === k); });
        [...stage.children].forEach((x, i) => x.classList.toggle('on', i === k)); };
      const head = (q, small) => { const p = h('div', 'pc-scene', `<span class="pc-face"><img src="${art(`npc-${ctx.region}`)}" alt="" onerror="this.parentNode.hidden=true"></span><div>${small ? `<small>${tx(small)}</small>` : ''}<p tabindex="-1">${tx(q)}</p></div>`); return p; };
      b.gates.forEach((g, k) => { const gate = h('section', 'pc-gate'), opts = h('div', 'pc-opts'); opts.style.setProperty('--n', g.opts.length);
        // 史國：選錯的後果是推演不是史實，提示處講明
        const TIP = '選一個做法，看看結果會怎樣。' + (document.body.dataset.country === 'history' ? `<small class="pc-guess">${tx('選項的結果是推演，用來幫你想清楚原因；真實發生的事會另外註明。')}</small>` : '');
        const out = note('pc-out', [...g.opts.map((o) => tag('結果') + tx(o.out)), TIP]);
        const next = btn('pc-go', k < n - 1 ? '走到下一關 ▶' : '看結論 ▶', () => { go(k + 1); const p = stage.children[k + 1].querySelector('p'); p.focus({ preventScroll: true }); seeIt(path); if (k === n - 1) done(); });
        next.classList.add('off'); next.disabled = true;
        shuffle(g.opts).forEach((o) => opts.append(btn('pc-opt', tx(o.t), (e) => { const me = e.currentTarget;
          opts.querySelectorAll('.pick').forEach((x) => x.classList.remove('pick')); me.classList.add('pick', o.ok ? 'ok' : 'no');
          if (o.ok) { opts.querySelectorAll('button').forEach((x) => (x.disabled = true)); next.disabled = false; next.classList.remove('off'); out.say(tag('✔ 結果') + tx(o.out), 'ok'); next.focus({ preventScroll: true }); }
          else { replay(me, 'shake'); out.say(tag('✘ 結果') + tx(o.out) + ' <span class="pc-again">換個做法試試。</span>', 'no'); } })));
        out.el.querySelectorAll('.pc-ghost').forEach((x, i) => { if (g.opts[i] && !g.opts[i].ok) x.innerHTML += ' <span class="pc-again">換個做法試試。</span>'; });
        out.say(TIP); const foot = h('div', 'pc-foot'); foot.append(out.el, next); gate.append(head(g.q, k ? '' : b.role), opts, foot); stage.append(gate); });
      const end = h('section', 'pc-gate pc-end'); end.append(head(b.end, '任務完成'), h('ul', 'pc-recap', b.gates.map((g) => `<li><b>${tx(g.n)}</b>${tx(g.opts.find((o) => o.ok).t)}</li>`).join(''))); stage.append(end); go(0);
    },

    // {doc, lines:[{t, bad?, why}], ok}
    spot(b, el, ctx, done) {
      const seen = new Set(), all = spotLeft(b.lines, seen), left = () => spotLeft(b.lines, seen); let fin = false;
      const paper = h('div', 'pc-paper', `<div class="pc-doc"><b>📄 ${tx(b.doc)}</b><span class="pc-cnt"></span></div>`), cnt = paper.querySelector('.pc-cnt');
      const say = (x) => (x.bad ? tag('✘ 有問題', 'bad') : tag('✔ 這句沒問題')) + tx(x.why), last = `<p class="pc-sum">${tag('✔ 全抓到了')}${tx(b.ok)}</p>`;
      const out = note('pc-side', b.lines.map((x) => say(x) + (x.bad ? last : '')));
      const count = () => { cnt.innerHTML = left() ? `還有 <b>${left()}</b> 句` : '全抓到了'; cnt.classList.toggle('ok', !left()); };
      shuffle(b.lines.map((x, i) => [x, i])).forEach(([x, i]) => { const l = btn('pc-line', `<i aria-hidden="true">？</i><span>${tx(x.t)}</span>`, () => {
        const first = !seen.has(i); seen.add(i); l.classList.add(x.bad ? 'bad' : 'good'); l.firstChild.textContent = x.bad ? '✘' : '✔'; l.setAttribute('aria-label', `${x.bad ? '有問題' : '沒問題'}：${x.t}`);
        paper.querySelectorAll('.cur').forEach((y) => y.classList.remove('cur')); l.classList.add('cur'); count();
        const win = x.bad && first && !left(); out.say(say(x) + (win ? last : ''), x.bad ? 'ok' : 'info'); if (win && !fin) { fin = true; done(); } }); paper.append(l); });
      count(); out.say(`<span class="pc-wait">🔍 裡面藏了 ${all} 句有問題的話，點出來。</span>`);
      const box = h('div', 'pc-spot'); box.append(paper, out.el); el.append(box);
    },

    // {q, unit, bars:[{l, v}], why}
    predict(b, el, ctx, done) {
      const n = b.bars.length, vals = b.bars.map((x) => x.v), top = Math.max(...vals), box = h('div', 'pc-bars'), rows = []; let picks = [];
      const num = (v) => `${v.toLocaleString('zh-TW')}${/^[%％]/.test(b.unit) ? '' : ' '}${b.unit}`;
      const ends = ['✔ 全部猜對', ...b.bars.map((_, i) => `✘ 猜中 ${i} 個`)];
      const out = note('pc-out', ends.map((t) => tag(t) + tx(b.why)));
      const show = btn('pc-go', '看答案', () => { const ok = judgeRank(vals, picks), hit = ok.filter(Boolean).length, sorted = [...vals].sort((x, y) => y - x); box.classList.add('open');
        picks.forEach((i, r) => { const R = rows[i], real = sorted.indexOf(vals[i]) + 1; R.disabled = true; R.classList.add(ok[r] ? 'hit' : 'miss'); R.querySelector('.fill').style.width = `${Math.max(vals[i] / top * 100, .6)}%`;
          R.querySelector('.val').textContent = num(vals[i]); R.querySelector('.real').textContent = ok[r] ? '✔ 猜對' : `✘ 其實第 ${real}`; R.setAttribute('aria-label', `${b.bars[i].l}，${num(vals[i])}，你猜第 ${r + 1}，實際第 ${real}`); });
        show.disabled = true; show.classList.add('off'); out.say(tag(ends[hit === n ? 0 : hit + 1]) + tx(b.why), hit === n ? 'ok' : 'no'); out.focus(); done(); });
      const draw = () => { rows.forEach((R, i) => { const r = picks.indexOf(i); R.querySelector('.rk').textContent = r < 0 ? '' : r + 1; R.classList.toggle('pick', r >= 0); R.setAttribute('aria-label', r < 0 ? b.bars[i].l : `${b.bars[i].l}，你排第 ${r + 1}，再點一次取消`); });
        show.disabled = picks.length < n; const k = picks.length + 1; out.say(k > n ? '排好了，按「看答案」。' : k === 1 ? '你覺得哪個最高？從最高的開始點。' : `接著點第 ${k} 高的。點錯了就再點一次取消。`); };
      b.bars.forEach((x, i) => { rows[i] = btn('pc-bar', `<span class="rk"></span><span class="lb">${tx(x.l)}</span><span class="tr"><i class="fill"></i><em class="q">？</em></span><span class="rs"><b class="val"></b><small class="real"></small></span>`, () => { const r = picks.indexOf(i); r < 0 ? picks.push(i) : (picks = picks.filter((y) => y !== i)); draw(); }); });
      shuffle(rows).forEach((R) => box.append(R)); const foot = h('div', 'pc-foot'); foot.append(out.el, show); el.append(h('p', 'lk-q', tx(b.q)), box, foot); draw();
    },

    // {q, steps:[{t, why, early?}], ok}
    order(b, el, ctx, done) {
      const n = b.steps.length, slots = h('ol', 'pc-slots'), pool = h('div', 'pc-pool'); let at = 0;
      slots.style.setProperty('--n', n > 4 ? Math.ceil(n / 2) : n);
      b.steps.forEach((s, i) => { const li = h('li', '', `<i>${i + 1}</i><span class="pc-ghost" aria-hidden="true">${tx(s.t)}</span>`); slots.append(li); });
      const good = (s) => tag('✔ 放對了') + tx(s.why), bad = (s) => tag('✘ 還太早') + tx(s.early || ''), last = `<p class="pc-sum">${tag('✔ 完成')}${tx(b.ok)}</p>`;
      const out = note('pc-out', [...b.steps.map((s, i) => good(s) + (i === n - 1 ? last : '')), ...b.steps.slice(1).map(bad)]);
      const mark = () => [...slots.children].forEach((li, i) => li.classList.toggle('on', i === at));
      let mix = shuffle(b.steps.map((_, i) => i)); while (mix.every((x, i) => x === i)) mix = shuffle(mix); // 不能剛好照順序排好
      mix.forEach((i) => { const s = b.steps[i], c = btn('pc-chip', tx(s.t), () => {
        if (i !== at) { replay(c, 'shake'); return out.say(bad(s), 'no'); }
        const li = slots.children[at]; li.classList.add('set'); li.lastChild.classList.remove('pc-ghost'); li.lastChild.removeAttribute('aria-hidden'); c.disabled = true; c.classList.add('gone'); at++; mark();
        out.say(good(s) + (at === n ? last : ''), 'ok'); if (at === n) { out.focus(); done(); } else pool.querySelector('button:not([disabled])').focus({ preventScroll: true }); }); pool.append(c); });
      out.say('從第一步開始，照順序點下面的步驟。'); mark(); el.append(h('p', 'lk-q', tx(b.q)), slots, pool, out.el);
    },

    // {q, knob, meters:[{l, unit, max}]×2, stops:[{t, art, say, m:[a,b]}], ans, low, high, ok}
    tune(b, el, ctx, done) {
      const n = b.stops.length, id = `pc-${ctx.uid}`; let at = tuneStart(n, b.ans), fin = false;
      const pic = h('div', 'pc-pic', `<div class="art" aria-hidden="true"></div><div class="say">${b.stops.map((s) => `<p class="pc-ghost" aria-hidden="true">${tx(s.say)}</p>`).join('')}<p class="now" role="status"></p></div>`);
      const mets = h('div', 'pc-mets', b.meters.map((m) => `<div class="pc-met"><span>${tx(m.l)}</span><b></b><div class="tr"><i class="fill"></i></div></div>`).join(''));
      const knob = h('div', 'pc-knob', `<label for="${id}">${tx(b.knob)}</label><input id="${id}" type="range" min="0" max="${n - 1}" step="1"><div class="pc-ticks"></div>`), rg = knob.querySelector('input'), ticks = knob.lastChild; knob.style.setProperty('--n', n);
      b.stops.forEach((s, i) => { const t = btn('', tx(s.t), () => set(i)); t.tabIndex = -1; ticks.append(t); }); // 鍵盤走滑桿的方向鍵，不重複停留
      const both = '<div class="pc-both">' + (b.low ? `<p class="pc-sum">${tag('◀ 太低', 'side')}${tx(b.low)}</p>` : '') + (b.high ? `<p class="pc-sum">${tag('太高 ▶', 'side')}${tx(b.high)}</p>` : '') + '</div>', win = tag('✔ 剛剛好') + tx(b.ok) + both;
      const out = note('pc-out', [win]), TIP = '轉動旋鈕，看畫面和兩條量表怎麼變。';
      const ok = btn('pc-go', '就選這一檔', () => { const d = tuneSide(at, b.ans);
        if (d) return out.say(tag(d < 0 ? '✘ 太低了' : '✘ 太高了') + tx(d < 0 ? b.low : b.high), 'no');
        fin = true; ok.disabled = true; ok.classList.add('off'); ticks.children[b.ans].classList.add('best'); out.say(win, 'ok'); out.focus(); done(); });
      function set(i) { const s = b.stops[i], chg = i !== at || !pic.dataset.on; at = i; pic.dataset.on = 1; rg.value = i; rg.setAttribute('aria-valuetext', s.t); rg.style.setProperty('--p', i / (n - 1));
        [...ticks.children].forEach((t, j) => t.classList.toggle('on', j === i)); if (!chg) return;
        pic.firstChild.textContent = s.art; replay(pic.firstChild, 'pop'); pic.querySelector('.now').innerHTML = tx(s.say);
        [...mets.children].forEach((e, j) => { const m = b.meters[j]; e.querySelector('.fill').style.width = `${Math.min(100, Math.max(0, s.m[j] / m.max * 100))}%`; e.querySelector('b').textContent = `${s.m[j].toLocaleString('zh-TW')}${/^[%％]/.test(m.unit) ? '' : ' '}${m.unit}`; });
        if (!fin) out.say(TIP); }
      rg.oninput = () => set(+rg.value);
      const view = h('div', 'pc-view'), foot = h('div', 'pc-foot'); view.append(pic, mets); foot.append(out.el, ok); el.append(h('p', 'lk-q', tx(b.q)), view, knob, foot); set(at);
    },
  };
}

// ---- 格式檢查（lessonkit.validate 呼叫，tools/check-lessons.mjs 會跑到）：回傳錯誤字串陣列 ----
export function checkPlay(b) {
  const e = [], len = (s) => [...String(s)].length;
  const need = (o, k, max, min = 1) => { const s = o?.[k]; if (typeof s !== 'string' || !s.trim()) return e.push(`${b.type} 缺 ${k}`); if (len(s) > max || len(s) < min) e.push(`${b.type} 的 ${k}「${s.slice(0, 12)}…」${len(s)} 字，要 ${min}～${max}`); };
  const list = (a, lo, hi, name) => { if (Array.isArray(a) && a.length >= lo && a.length <= hi) return a; e.push(`${b.type} 的 ${name} 要 ${lo}～${hi} 個`); return []; };
  const uniq = (a, name) => { if (new Set(a).size !== a.length) e.push(`${b.type} 的 ${name} 有重複`); };
  if (b.title) need(b, 'title', 20);
  if (b.type === 'quest') { need(b, 'role', 26); need(b, 'end', 70);
    for (const g of list(b.gates, 2, 3, 'gates')) { need(g, 'n', 6); need(g, 'q', 60); const o = list(g.opts, 2, 3, 'opts'); for (const x of o) { need(x, 't', 24); need(x, 'out', 48); } uniq(o.map((x) => x.t), 'opts');
      if (o.filter((x) => x.ok === true).length !== 1) e.push(`quest 關卡「${g.n}」要剛好 1 個 ok:true`); } }
  if (b.type === 'spot') { need(b, 'doc', 16); need(b, 'ok', 50); const l = list(b.lines, 4, 6, 'lines'); for (const x of l) { need(x, 't', 36); need(x, 'why', 60, 8); } uniq(l.map((x) => x.t), 'lines');
    const k = l.filter((x) => x.bad === true).length; if (k < 1 || k > 3) e.push(`spot 有問題的句子（bad:true）要 1～3 句，現在 ${k} 句`); if (l.length - k < 2) e.push('spot 沒問題的句子至少 2 句'); }
  if (b.type === 'predict') { need(b, 'q', 70); need(b, 'why', 90); need(b, 'unit', 8); const l = list(b.bars, 2, 4, 'bars'); for (const x of l) { need(x, 'l', 12); if (!Number.isFinite(x.v) || x.v < 0) e.push(`predict「${x.l}」的 v 要是 0 以上的數字`); }
    uniq(l.map((x) => x.l), 'bars'); if (l.length && new Set(l.map((x) => x.v)).size < l.length) e.push('predict 的 v 不能一樣大，會分不出名次'); }
  if (b.type === 'order') { need(b, 'q', 60); need(b, 'ok', 60); const l = list(b.steps, 4, 6, 'steps'); l.forEach((x, i) => { need(x, 't', 14); need(x, 'why', 40); if (i) need(x, 'early', 36); }); uniq(l.map((x) => x.t), 'steps'); }
  if (b.type === 'tune') { need(b, 'q', 60); need(b, 'knob', 12); need(b, 'ok', 50); const m = list(b.meters, 2, 2, 'meters'), l = list(b.stops, 3, 5, 'stops');
    for (const x of m) { need(x, 'l', 14); need(x, 'unit', 6); if (!(x.max > 0)) e.push(`tune 量表「${x.l}」要有 max`); }
    for (const x of l) { need(x, 't', 8); need(x, 'art', 12); need(x, 'say', 30); if (x.m?.length !== 2 || x.m.some((v) => !Number.isFinite(v) || v < 0)) e.push(`tune 檔位「${x.t}」的 m 要是兩個 0 以上的數字`); }
    uniq(l.map((x) => x.t), 'stops'); if (!(Number.isInteger(b.ans) && b.ans >= 0 && b.ans < l.length)) e.push('tune 的 ans 要是檔位的索引'); if (b.ans > 0) need(b, 'low', 45); if (b.ans < l.length - 1) need(b, 'high', 45); }
  return e;
}
