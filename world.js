// 知識大陸：架空地圖上逐區學知識點。兩個國家共用這支，頁面 <body data-country> 決定是哪一國：
// - ai（ai.html）：AI 智能國。world.json＋knowledge.json＋questions.json，進度存 'ipas-world'（沿用舊 key，舊進度不動）
// - earth（earth.html）：地球永續國。earth-world.json＋earth-notes.json＋earth-quiz.json，進度存 'earth-world'
// - history（history.html）：華夏史國。history-*.json 同 earth 的檔案結構，進度存 'history-world'，沒有演武島
// 進度只存在本機，不碰主站的練習進度與同步；兩國互不解鎖。

import { mountFx } from './fx.js';
import { mergeWorld, rvPending, rvAdd, rvClear, fixFail, rvFill, fadeFix, fadedIds, isFaded, fadeUp, learned, spreadDup } from './core.js';
import { mount, termsCard, trapsCard, KIND, GATED, tx } from './lessonkit.js';
import { markExp, knowIndex, notesFor } from './kmatch.js';

const CC = ['earth', 'history'].includes(document.body.dataset.country) ? document.body.dataset.country : 'ai';
const CFG = {
  ai: { key: 'ipas-world', start: 'plain', map: './world-map.js', name: '知識大陸', port: { id: 'arena', name: '演武島', domain: '依 iPAS 歷屆考題建置' } },
  earth: { key: 'earth-world', start: 'climate', map: './earth-map.js', name: '地球永續國', port: { id: 'arena', name: '演武島', domain: '依 iPAS 官方考題建置' } },
  history: { key: 'history-world', start: 'xianqin', map: './history-map.js', name: '華夏史國', port: null },
}[CC];
let makeMap, TW, TH, LAYOUT, route; // 地圖繪製器依國家動態載入
const KEY = CFG.key;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 解析斷行與粗體：規則在 kmatch.js（與題庫練習頁共用）
const unesc = (s) => s.replace(/&(amp|lt|gt|quot);/g, (_, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"' }[k]));
// 標記之間的文字交給 lessonkit 的 tx() 插詞邊界 <wbr>（CSS .fb keep-all），解析不再把「基線」拆成兩行
// 地圖裡不用「記憶點」這種備考說法，顯示時換成「一句話記住」；題庫練習頁照舊（資料不動）
const formatExp = (t) => markExp(esc(t)).replace(/(核心)?記憶點/g, '一句話記住').replace(/延伸考點/g, '延伸重點').split(/(<[^>]+>)/).map((p, i) => (i % 2 || !p ? p : tx(unesc(p)))).join('');
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); };

// ---- 進度 ----
// notes[id] = { s: 'ok' 熟練 | 'rv' 學過、待複習（舊版的 'fail' 載入時轉成 rv）, t }；passed['區域:層'] = 通過試煉時間；cur = 勇者所在區域
// rv[題目 id] = { n: 知識點 id, t, ok?: 1 } 複習清單（v127：答錯加進來、複習答對移出，不用整則重讀；規則在 core.js）
// 熟練的 notes 另有 lv（褪色等級 0～3、4＝長期記住）與 f（這一級開始計時的時間），到期就褪色、進複習（finH，規則在 core.js）
const ST = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
ST.notes ||= {}; ST.passed ||= {}; ST.rv ||= {}; ST.cur ||= CFG.start; fixFail(ST);
if (fadeFix(ST)) try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} // 舊進度的熟練補褪色起算日（從第一次開新版起算、分散在之後一週，不會一次全部褪色；兩台不同由合併收斂）
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} clearTimeout(pushT); pushT = setTimeout(push, 3000); };
// ---- 跨裝置同步（v119）：沿用題庫練習「設定」頁的同步碼（AI 國 ipas_quiz_progress.syncCode），兩國地圖各存一個衍生碼
// （fox-river-82 → fox-riverwa-82／fox-riverwe-82，符合後端碼格式，後端不用改）；開頁先拉雲端合併（mergeWorld，不互蓋），有變動 3 秒後上傳、切走時立即上傳
const SYNC_URL = 'https://ipas-sync-823719914514.asia-east1.run.app';
const syncKey = () => { try { const c = JSON.parse(localStorage.getItem('ipas_quiz_progress'))?.syncCode; return c ? c.replace(/^([a-z]+)-([a-z]+)-/i, `$1-$2${({ ai: 'wa', earth: 'we', history: 'wh' })[CC]}-`) : null; } catch { return null; } };
let pushT = 0;
const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
function push(keepalive) { clearTimeout(pushT); pushT = 0; const k = syncKey(); if (k) fetch(`${SYNC_URL}/sync/${encodeURIComponent(k)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ST), keepalive: !!keepalive }).catch(() => {}); }
async function pull() { const k = syncKey(); if (!k) return;
  try { const r = await fetch(`${SYNC_URL}/sync/${encodeURIComponent(k)}`); if (!r.ok && r.status !== 404) return;
    const remote = r.ok ? await r.json() : {}, m = mergeWorld(ST, remote);
    if (JSON.stringify(m) !== JSON.stringify(ST)) { Object.keys(ST).forEach((x) => delete ST[x]); Object.assign(ST, m); fixFail(ST); fadeFix(ST); try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch {} }
    if (canon(m) !== canon(remote)) push(); // 欄位順序不同不算變動，免得每次開頁都多傳一次（驗收 SUSPECTED）
  } catch {} }
addEventListener('visibilitychange', () => { if (document.hidden && pushT) push(true); });
addEventListener('online', () => push()); // 離線時的上傳會失敗，連回來補傳一次

let W, KN, POOL, QID, LS = new Map(); // world.json、知識點 id→內容、知識點 id→相關題目、知識點 id→互動關卡（*-lessons.json）
const LN = (i) => W.regions[0].layers[i].name;

// ---- 知識點↔題目對應（world-pool.json 載不到時的退路）：規則在 kmatch.js，與 app.js 共用 ----
function buildPool(notes, questions) {
  const idx = knowIndex(notes), pool = new Map(notes.map((n) => [n.id, []]));
  for (const q of questions) for (const n of notesFor(q, idx)) pool.get(n.id).push(q);
  return pool;
}

// ---- 規則 ----
const key = (r, i) => `${r.id}:${i}`;
const unlocked = (r, i) => r.layers[i].req.every((k) => ST.passed[k]);
const regionOpen = (r) => unlocked(r, 0);
// 褪色：熟練但到期了；沒有題可出的知識點不褪色（題庫還沒載到時先照算，載到後重畫）
const faded = (id) => isFaded(ST.notes[id]) && KN.has(id) && (!POOL || !!POOL.get(id)?.length);
const fdList = () => fadedIds(ST).filter(faded);
const noteSt = (id, r, i) => (!unlocked(r, i) ? 'lock' : faded(id) ? 'fade' : ST.notes[id]?.s || 'new');
const layerSt = (r, i) => (ST.passed[key(r, i)] ? 'pass' : unlocked(r, i) ? 'learn' : 'lock');
const layerReady = (r, i) => unlocked(r, i) && r.layers[i].notes.every((id) => ST.notes[id]);
const reqText = (req) => req.map((k) => { const [rid, l] = k.split(':'); return `${W.regions.find((x) => x.id === rid).name} ${LN(+l)}`; }).join('、');
const cnt = (r) => { const a = r.layers.flatMap((l, i) => l.notes.map((id) => noteSt(id, r, i)));
  return { all: a.length, ok: a.filter((s) => s === 'ok' || s === 'fade').length, fd: a.filter((s) => s === 'fade').length, rv: a.filter((s) => s === 'rv').length, nw: a.filter((s) => s === 'new').length }; };
const segs = (c, n) => { const ok = Math.round(n * c.ok / c.all), fd = Math.round(n * (c.fd || 0) / c.all), bad = Math.round(n * c.rv / c.all);
  return Array.from({ length: n }, (_, i) => `<i class="${i < ok - fd ? 'on' : i < ok ? 'on fd' : i < ok + bad ? 'bad' : ''}"></i>`).join(''); };
const needsMark = (r) => r.layers.some((l, i) => layerSt(r, i) !== 'lock' && (l.notes.some((id) => ST.notes[id]?.s === 'rv' || faded(id)) || (layerSt(r, i) === 'learn' && layerReady(r, i))));

const rvN = () => rvPending(ST).length + fdList().length; // 複習題數＝答錯的題＋褪色的知識點（每則出 1 題）
// 「繼續冒險」：先複習答錯的題，再學目前區域的新知識點，再挑戰可挑戰的試煉，最後才換區
function nextAction() {
  const regs = [W.regions.find((r) => r.id === ST.cur), ...W.regions.filter((r) => r.id !== ST.cur)];
  if (rvN()) return { kind: 'review', label: `複習 ${rvN()} 題`, why: !fdList().length ? '答錯過的題再答一次' : rvPending(ST).length ? '答錯的題和褪色的知識點' : '有些知識點很久沒複習了，答一題重新點亮' };
  for (const r of regs) for (let i = 0; i < 3; i++) if (layerSt(r, i) === 'learn') {
    const n = r.layers[i].notes.find((id) => !ST.notes[id]); if (n) return { kind: 'lesson', r, i, id: n, label: `學習「${KN.get(n).title}」` };
    if (layerReady(r, i)) return { kind: 'trial', r, i, label: `挑戰「${LN(i)}」試煉` };
  }
  return null;
}

// ---- 地圖（繪圖在 world-map.js）----
let MAP = null, FX = null, frame = 0, timer = null;
// 演武島（只有 AI 國）：原本的 iPAS 題庫練習（practice.html），不走知識點與試煉，一開始就能進
const PORT = CFG.port;
let WALK = null; // 換區走路中的勇者位置（finH）
const drawMap = () => { MAP.draw({ walk: WALK, open: { ...Object.fromEntries(W.regions.map((r) => [r.id, regionOpen(r)])), ...(PORT ? { [PORT.id]: true } : {}) }, marks: W.regions.filter(needsMark).map((r) => r.id), hero: ST.cur, frame }); FX?.update(); };

// ---- 畫面：地圖 ----
let selId = null, foldList = false;
// 區域清單照學習順序由上往下：開放前要先通過的層數少的在上（使用者 2026-11-14）；層數相同再照地圖由上往下、由左往右
const need = (k, seen = new Set()) => { const [rid, i] = k.split(':'); for (const x of W.regions.find((r) => r.id === rid).layers[+i].req) if (!seen.has(x)) { seen.add(x); need(x, seen); } return seen; };
const byMap = () => [...W.regions].map((r) => [r, need(`${r.id}:0`).size]).sort(([a, na], [b, nb]) => { if (na !== nb) return na - nb;
  const A = LAYOUT[a.id] || { sx: 0, sy: 99 }, B = LAYOUT[b.id] || { sx: 0, sy: 99 }; return Math.abs(A.sy - B.sy) < 4 ? A.sx - B.sx : A.sy - B.sy; }).map(([r]) => r);
const LOCK = '<i class="lk" aria-hidden="true"></i>';
function hud() {
  const all = W.regions.flatMap((r) => r.layers.flatMap((l) => l.notes)), ok = all.filter((id) => ST.notes[id]?.s === 'ok').length;
  $('#hud').innerHTML = `熟練 <b>${ok}</b>/${all.length}<br>開放 <b>${W.regions.filter(regionOpen).length}</b>/${W.regions.length} 區`;
}
const regionStatus = (r) => { if (!regionOpen(r)) return '未開放'; const n = r.layers.filter((_, i) => ST.passed[key(r, i)]).length; return n === 3 ? '全部通過' : `已過 ${n}/3 層`; };
let leaveMsg = null; // 目前頁面離開前要確認的話（試煉中）
// 瀏覽器返回鍵（v120）：從地圖進學習／試煉頁時記一筆歷史（wv）；「回地圖」與返回鍵都退回那筆，由 popstate 畫地圖，試煉中先確認、取消就把那筆補回去
addEventListener('popstate', () => { if (history.state?.wv || $('#app').classList.contains('map-mode')) return;
  if (leaveMsg && !confirm(leaveMsg)) { history.pushState({ wv: 1 }, ''); return; } leaveMsg = null; showMap(); });
function showMap() {
  BACK = null; if (history.state?.wv) return history.back();
  clearInterval(timer); FX?.stop(); $('#app').classList.add('map-mode'); hud(); qKey = null;
  const na = nextAction();
  $('#view').innerHTML = `
    <div class="side-col win ${foldList ? 'fold' : ''}">
      <button class="fold-btn" id="fold" aria-expanded="${!foldList}">${foldList ? '展開清單' : '收合清單'}</button>
      <button class="pbtn" id="go" ${na ? '' : 'disabled'}>繼續冒險<small>${na ? `${na.r ? `${esc(na.r.name)}<br>` : `${na.why}<br>`}${esc(na.label)}` : '目前沒有可做的事了'}</small></button>
      ${rvN() ? `<button class="pbtn sec" id="rv">複習（${rvN()} 題）</button>` : ''}
      <button class="pbtn sec" id="book">收藏冊<small>收集 ${bookCnt(W.regions)}</small></button>
      <ul class="rlist" aria-label="區域列表">${byMap().map((r) => { const c = cnt(r), open = regionOpen(r);
        return `<li><button data-id="${r.id}" class="${r.id === selId ? 'sel' : ''}"><span class="rname ${open ? '' : 'lock'}">${open ? '' : LOCK}${esc(r.name)}</span>
          <span class="rst">${regionStatus(r)}</span>${open ? `<span class="seg">${segs(c, 12)}</span>` : ''}</button></li>`; }).join('')}
        ${PORT ? `<li><button data-id="${PORT.id}" class="${PORT.id === selId ? 'sel' : ''}"><span class="rname">${PORT.name}</span><span class="rst">${PORT.domain}</span></button></li>` : ''}</ul>
      <p class="foot"><span>${!syncKey() ? '進度存在這台裝置的瀏覽器' : navigator.onLine ? '進度已跨裝置同步' : '離線中，連線後自動同步'}</span><button class="lite" id="reset">重設進度</button></p>
    </div>
    <div class="mapbox" id="mapbox"><div class="mapview" id="mapview"><div class="mapwrap" id="mapwrap"><canvas id="cv" aria-label="地圖，點區域看進度；可拖曳或滾輪移動"></canvas></div></div></div>`;
  const cv = $('#cv'); MAP = makeMap(cv);
  const wrap = $('#mapwrap'), view = $('#mapview'), box = $('#mapbox');
  // 電腦版：地圖滿版吃滿頁首以下（使用者 2026-11-14），寬度貼齊、高度超出就拖曳／滾輪上下移動，像遊戲鏡頭；清單與區域面板浮在上面
  // 手機：地圖滿寬、清單放在地圖下面、區域面板從底部滑上來
  const layout = () => { const desk = innerWidth >= 900, V = $('#view');
    // 電腦版寬度＝左右兩個浮動面板之間的空間（至少整張塞滿高度），外圍是同色深海，看起來一樣滿版
    const w = Math.max(240, Math.floor(desk ? Math.min(V.clientWidth, Math.max(V.clientHeight * TW / TH, V.clientWidth - 2 * Math.min(380, V.clientWidth * .28))) : V.clientWidth - 20)), h = Math.round(w * TH / TW);
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
    if (desk) { box.style.width = box.style.height = ''; document.documentElement.style.setProperty('--maptop', Math.round($('header').getBoundingClientRect().bottom + 12) + 'px'); }
    else { box.style.width = w + 'px'; box.style.height = h + 'px'; } };
  if (innerWidth < 900) $('#view').appendChild($('.side-col'));
  $('#fold').onclick = () => { foldList = !foldList; const sc = $('.side-col'); sc.classList.toggle('fold', foldList); $('#fold').textContent = foldList ? '展開清單' : '收合清單'; $('#fold').setAttribute('aria-expanded', !foldList); };
  layout(); window.onresize = layout;
  FX = mountFx(wrap, cv, { outer: box });
  { const P = MAP.tagPos(ST.cur) || { top: 50 }; view.scrollTop = P.top / 100 * wrap.offsetHeight - view.clientHeight / 2; } // 鏡頭先對準勇者所在區域
  // 滑鼠拖曳移動鏡頭；拖過就不算點擊
  let drag = null, dragged = false;
  view.onpointerdown = (e) => { if (e.pointerType !== 'mouse' || e.button) return; drag = { x: e.clientX, y: e.clientY, l: view.scrollLeft, t: view.scrollTop }; dragged = false; };
  view.onpointermove = (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 5) { dragged = true; view.classList.add('drag'); }
    if (dragged) { view.scrollLeft = drag.l - dx; view.scrollTop = drag.t - dy; } };
  view.onpointerup = view.onpointerleave = () => { drag = null; view.classList.remove('drag'); };
  W.regions.forEach((r) => {
    const P = MAP.tagPos(r.id), t = document.createElement('div'), c = cnt(r);
    t.className = 'tag' + (regionOpen(r) ? '' : ' lock') + (r.id === selId ? ' sel' : ''); t.dataset.id = r.id;
    t.style.left = P.left + '%'; t.style.top = P.top + '%';
    t.innerHTML = regionOpen(r) ? `${esc(r.name)}<span class="seg">${segs(c, 8)}</span>` : `${LOCK}${esc(r.name)}`;
    t.setAttribute('aria-hidden', 'true'); wrap.appendChild(t);
    if (r.id === ST.cur) { // 目前所在區域：聚落上方插一支會跳的「你在這裡」旗標（使用者 2026-11-15：只有小人看不出在哪）
      t.classList.add('here'); const pin = document.createElement('div'); pin.className = 'here-pin'; pin.dataset.id = r.id; pin.innerHTML = '<span>你在這裡</span>';
      pin.style.left = P.left + '%'; pin.style.top = Math.max(2, P.top - 12) + '%'; pin.setAttribute('aria-hidden', 'true'); wrap.appendChild(pin); }
  });
  if (PORT) { const P = MAP.tagPos(PORT.id), t = document.createElement('div'); t.className = 'tag' + (selId === PORT.id ? ' sel' : ''); t.dataset.id = PORT.id;
    t.style.left = P.left + '%'; t.style.top = P.top + '%'; t.textContent = PORT.name; t.setAttribute('aria-hidden', 'true'); wrap.appendChild(t); }
  document.querySelectorAll('.rlist button').forEach((b) => (b.onclick = (e) => { openSheet(b.dataset.id); if (!e.detail) $('#sh-x').focus(); })); // e.detail 0＝鍵盤按的：焦點移進區域面板
  // 名稱標籤不接滑鼠事件，點在標籤上也算點那一區（小島標籤會超出陸地，驗收 2026-12-01 協定燈塔島）
  const tagAt = (x, y) => [...wrap.querySelectorAll('.tag')].find((t) => { const b = t.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; })?.dataset.id;
  cv.onclick = (e) => { if (dragged) { dragged = false; return; } const id = tagAt(e.clientX, e.clientY) || MAP.regionAt(e.clientX, e.clientY); if (id && (id === PORT?.id || W.regions.some((r) => r.id === id))) openSheet(id); };
  $('#go').onclick = () => { if (na) na.r && na.r.id !== ST.cur ? walkTo(na.r.id, () => run(na)) : run(na); }; // 要換區就先走過去
  if ($('#rv')) $('#rv').onclick = () => run({ kind: 'review' });
  $('#book').onclick = () => book();
  $('#reset').onclick = () => { if (confirm(`確定要清除${CFG.name}的全部進度嗎？清除後無法復原，${CC === 'ai' ? '演武島的紀錄' : '其他國的進度'}不受影響。`)) { ST.notes = {}; ST.passed = {}; ST.rv = {}; ST.cur = CFG.start; ST.resetAt = Date.now(); save(); selId = null; showMap(); } };
  drawMap();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => { frame++; drawMap(); }, 450);
  $('#sheet').hidden = false;
  if (selId) openSheet(selId); else if (matchMedia('(min-width:900px)').matches) openSheet(ST.cur); else $('#sheet').classList.remove('on');
}
const LYT = { pass:['通過試煉','t-pass'], learn:['冒險中','t-learn'], lock:['未開放','t-lock'] };
function portSheet() {
  $('#sh-head').innerHTML = `<h2><span>${PORT.name}</span><button class="x" id="sh-x" aria-label="關閉">✕</button></h2><div class="dom">${PORT.domain}</div>`;
  $('#sh-body').innerHTML = `<div class="layer"><div class="lc plain">${CC === 'earth' ? '這座演武島依據 iPAS 淨零碳規劃管理師 115 年官方考題建置，另外補了少量練習題。可以照科目練習、背題、模擬考，也有錯題本和筆記。紀錄跟地圖分開存。' : '這座演武島依據 iPAS AI 應用規劃師歷屆考題建置，另外補了練習題。可以照章節練習、背題、模擬考，也有錯題本和筆記。紀錄跟地圖分開存。'}</div>
    <a class="pbtn trial" href="${CC === 'earth' ? 'earth-practice.html' : 'practice.html'}">進入演武島</a></div>`;
}
function openSheet(id) {
  if (id === PORT?.id) { selId = id; document.querySelectorAll('.tag, .rlist button').forEach((t) => t.classList.toggle('sel', t.dataset.id === id)); portSheet(); bindSheetX(); $('#sheet').classList.add('on'); return; }
  const r = W.regions.find((x) => x.id === id), c = cnt(r), open = regionOpen(r); selId = id;
  document.querySelectorAll('.tag, .rlist button').forEach((t) => t.classList.toggle('sel', t.dataset.id === id));
  $('#sh-head').innerHTML = `
    <h2><span>${open ? '' : LOCK}${esc(r.name)}</span><button class="x" id="sh-x" aria-label="關閉">✕</button></h2>
    <div class="dom">${esc(r.domain)}</div>
    <div class="hp"><span>熟練</span><div class="bar">${segs(c, 12)}</div><span>${c.ok}/${c.all}</span></div>
    <div class="nums"><span class="ok">熟練 ${c.ok}</span>${c.fd ? `<span class="fd">褪色 ${c.fd}</span>` : ''}<span class="bad">待複習 ${c.rv}</span><span>未學 ${c.nw}</span></div>
    ${open ? '' : `<div class="cond">開放條件：通過「${esc(reqText(r.layers[0].req))}」試煉</div>`}`;
  $('#sh-body').innerHTML = (r.cert ? certHtml(r) : '') + r.layers.map((l, i) => {
    const st = layerSt(r, i), [tag, cls] = LYT[st], ready = layerReady(r, i);
    return `<div class="layer ${st === 'lock' ? 'lock' : ''}">
      <div class="ly-h"><span>${esc(l.name)}　${l.notes.length} 則</span><span class="t ${cls}">${tag}</span></div>
      ${st === 'lock' && open ? `<div class="lc">通過「${esc(reqText(l.req))}」試煉後開放</div>` : ''}
      <ul class="pts">${l.notes.map((nid) => { const s = noteSt(nid, r, i);
        return `<li class="s-${s}" data-id="${nid}" data-i="${i}" ${s === 'lock' ? '' : 'tabindex="0" role="button"'}><span class="ic">${{ ok:'✓', fade:'✓', rv:'↻', new:'', lock:'' }[s]}</span><span>${esc(KN.get(nid).title)}</span>${s === 'rv' ? '<span class="hint">待複習</span>' : s === 'fade' ? '<span class="hint fd">褪色了</span>' : ''}</li>`; }).join('')}</ul>
      ${st === 'learn' ? `<button class="pbtn trial" data-i="${i}" ${ready ? '' : 'disabled'}>${ready ? `挑戰試煉（答對 ${Math.round(W.meta.passRate * 100)}% 通過）` : `讀完這層 ${l.notes.length} 則才能挑戰試煉，還差 ${l.notes.filter((n) => !ST.notes[n]).length} 則`}</button>` : ''}
      ${st === 'pass' ? `<button class="pbtn sec trial" data-i="${i}">再挑戰一次試煉</button>` : ''}
    </div>`;
  }).join('');
  bindSheetX();
  // 真的要去才走（finH2）：側欄按進知識點／試煉，那區不是勇者所在區就先走過去
  const goRun = (a) => (r.id !== ST.cur && !WALK ? walkTo(r.id, () => run(a)) : run(a));
  $('#sh-body').querySelectorAll('li').forEach((li) => { const go = () => { if (li.classList.contains('s-lock')) return toast('這層還沒開放'); goRun({ kind:'lesson', r, i:+li.dataset.i, id:li.dataset.id }); };
    li.onclick = go; li.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; });
  $('#sh-body').querySelectorAll('button.trial').forEach((b) => b.onclick = () => { if (!b.disabled) goRun({ kind:'trial', r, i:+b.dataset.i }); });
  $('#sheet').classList.add('on');
}
function bindSheetX() { $('#sh-x').onclick = () => { document.querySelector('.rlist button.sel')?.focus({ preventScroll: true }); selId = null; $('#sheet').classList.remove('on'); document.querySelectorAll('.tag, .rlist button').forEach((t) => t.classList.remove('sel')); }; }
// 官方課程在 Claude Academy（academy.claude.com，舊站 Skilljar 2026-12 關閉）。本站只放連結、不抄課程內容；
// 課程項目的第二格是 slug（接在 academy 網址後）或完整 https 網址；cert 可帶 tag／desc／all 換掉 Claude 專用文案（協定燈塔島用）。
// 完成徽章由官方發放，本站無法代為登錄，所以不做打勾，進度看官方頁。
function certHtml(r) {
  const c = r.cert, done = r.layers.every((_, i) => ST.passed[key(r, i)]);
  const li = ([t, slug, dur]) => `<li><a href="${/^https:/.test(slug) ? esc(slug) : `https://academy.claude.com/courses/${esc(slug)}`}" target="_blank" rel="noopener">${esc(t)} ↗</a>${dur ? `<span class="muted">${esc(dur)}</span>` : ''}</li>`;
  return `<div class="layer"><div class="ly-h"><span>${esc(c.name)}</span><span class="t ${done ? 't-pass' : 't-lock'}">${done ? '島上三層都通過了' : esc(c.tag || '免費・英文影片')}</span></div>
    <div class="lc plain">${c.desc ? esc(c.desc) : `島上的知識點依官方文件整理成中文重點。想上完整課程、考測驗、拿完成徽章，可以到 Claude Academy（免費註冊）。${done ? '三層試煉都過了，可以去官方課程考測驗、領徽章。' : ''}`}
    ${(c.groups || []).map((g, i) => `<details class="courses"${i ? '' : ' open'}><summary>${esc(g.t)}</summary><ul>${g.c.map(li).join('')}</ul></details>`).join('')}
    <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.all || '全部課程目錄')} ↗</a></div></div>`;
}
// ---- 換區走路（finH）：從側欄進別區的知識點／試煉、或「繼續冒險」要換區時，勇者沿地圖道路從舊區走到新區（外海小島走直線、海上那段坐小船），走完才進關卡。
// 只點區域看看不走、ST.cur 不變（finH2）。點畫面或按任一鍵跳過；prefers-reduced-motion 直接瞬移
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function walkTo(id, then) {
  // 名牌在地圖上的範圍（地圖像素）：路線避開會被名牌蓋住的地方（finJ）
  const cb = $('#cv')?.getBoundingClientRect(), k = cb?.width ? TW * 16 / cb.width : 0;
  const avoid = k ? [...document.querySelectorAll('#mapwrap .tag')].map((t) => { const b = t.getBoundingClientRect(); return [(b.left - cb.left) * k, (b.top - cb.top) * k, (b.right - cb.left) * k, (b.bottom - cb.top) * k]; }) : [];
  const from = ST.cur, pts = route?.(from, id, (x) => { const r = W.regions.find((y) => y.id === x); return r && regionOpen(r); }, avoid) || []; ST.cur = id; save();
  if (RM() || pts.length < 2 || !$('#cv')) return then();
  clearInterval(timer); $('#sheet').classList.remove('on');
  document.querySelectorAll('.here-pin').forEach((p) => p.remove()); document.querySelectorAll('.tag.here').forEach((t) => t.classList.remove('here'));
  const view = $('#mapview'), wrap = $('#mapwrap'), desk = innerWidth >= 900, dur = Math.max(1000, Math.min(1500, pts.length * 2.2));
  // 手機從地圖下方的區域清單換區時地圖可能在畫面外（驗收 finH 不過 2）：先把地圖捲進畫面再走（reduced-motion 上面已直接進關卡）
  const bx = $('#mapbox')?.getBoundingClientRect(), hid = bx && (bx.top < 0 || bx.bottom > innerHeight);
  if (hid) $('#mapbox').scrollIntoView({ behavior: 'smooth', block: bx.height > innerHeight ? 'start' : 'center' });
  let raf = 0, over = false, t0 = 0;
  const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(st0); WALK = null; removeEventListener('click', skip, true); removeEventListener('keydown', skip, true); then(); };
  const skip = (e) => { e.preventDefault(); e.stopPropagation(); end(); };
  addEventListener('click', skip, true); addEventListener('keydown', skip, true);
  const tick = (now) => { const p = Math.max(0, Math.min(1, (now - t0) / dur)), // rAF 的時間戳可能比 t0 早一點
      [x, y, sea] = pts[Math.round(p * (pts.length - 1))];
    WALK = { x, y, sea, step: Math.max(0, Math.floor((now - t0) / 140)) }; frame = WALK.step >> 1; drawMap();
    if (desk) view.scrollTop += (y / (TH * 16) * wrap.offsetHeight - view.clientHeight / 2 - view.scrollTop) * 0.2; // 鏡頭跟著勇者
    if (p < 1) raf = requestAnimationFrame(tick); else setTimeout(end, 120); };
  const st0 = setTimeout(() => { t0 = performance.now(); raf = requestAnimationFrame(tick); }, hid ? 450 : 0);
}

// ---- 收藏冊（finH）：每區一頁，熟練的卡彩色、待複習／褪色有標記、還沒學的是剪影；點學過的卡回看那則 ----
const learnedIds = (regs) => regs.flatMap((r) => r.layers.flatMap((l) => l.notes)).filter((id) => ST.notes[id]);
const bookCnt = (regs) => `${learnedIds(regs).length}／${regs.reduce((a, r) => a + r.layers.reduce((b, l) => b + l.notes.length, 0), 0)}`;
// 收藏冊頁首 NPC 頭像先預載（finH2：快取冷的時候剛開收藏冊只看到空框），第一次操作時抓一次（wake）
let npcPre = false;
const preNpc = () => { if (npcPre) return; npcPre = true; W.regions.forEach((r) => { new Image().src = `assets/stage/npc-${r.id}.webp`; }); };
let bookAt = null, BACK = null; // BACK：從收藏冊點卡回看時記那區，回看頁的「回收藏冊」帶回那頁（finH2）
const backTo = () => { const b = BACK; BACK = null; b ? book(b) : showMap(); };
function book(rid = bookAt || ST.cur) {
  BACK = null; preNpc(); leaveMap(); const regs = byMap(), k = Math.max(0, regs.findIndex((x) => x.id === rid)), r = regs[k]; bookAt = r.id;
  const ST_T = { ok: '熟練', fade: '褪色了', rv: '待複習' };
  const cards = r.layers.flatMap((l, i) => l.notes.map((id) => { const s = noteSt(id, r, i), seen = s !== 'new' && s !== 'lock' && ST.notes[id], t = KN.get(id)?.title || '';
    return seen ? `<button class="bk-c s-${s}" data-id="${id}" data-i="${i}" title="${esc(t)}"><img src="assets/map/lm-${r.id}.webp" alt=""><b>${esc(t)}</b><i>${ST_T[s]}${s === 'ok' && (ST.notes[id].lv ?? 0) >= 4 ? '・長期記住' : ''}</i></button>`
      : `<div class="bk-c s-new" aria-label="還沒學的知識點"><img src="assets/map/lm-${r.id}.webp" alt=""><b>？？？</b><i>${s === 'lock' ? '未開放' : '還沒學'}</i></div>`; })).join('');
  page({ title: '收藏冊',
    main: `<div class="bk"><nav class="bk-tabs" aria-label="選區域">${regs.map((x, j) => `<button data-k="${j}" ${j === k ? 'aria-current="true"' : ''}>${esc(x.name)}</button>`).join('')}</nav>
      <div class="bk-h"><img src="assets/stage/npc-${r.id}.webp" alt="" onerror="this.remove()"><h2>${esc(r.name)}</h2><span class="bk-n">收集 <b>${bookCnt([r])}</b></span><span class="bk-all">全冊 ${bookCnt(W.regions)}</span></div>
      <div class="bk-grid">${cards}</div></div>`,
    nav: `<button class="pbtn sec" id="bk-prev">上一區</button><button class="pbtn sec" id="bk-next">下一區</button>` });
  if (innerWidth >= 900) { // 桌機卡片區不內捲（finJ）：最後一列到外框不到 32px 就把標題改單行；手機照舊整頁捲
    const c = $('#card'), cs = getComputedStyle(c), last = Math.max(...[...c.querySelectorAll('.bk-c')].map((e) => e.getBoundingClientRect().bottom));
    if (c.getBoundingClientRect().bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth) - last < 32) $('.bk').classList.add('tight'); }
  const go = (j) => book(regs[(j + regs.length) % regs.length].id);
  $('#bk-prev').onclick = () => go(k - 1); $('#bk-next').onclick = () => go(k + 1);
  document.querySelectorAll('.bk-tabs button').forEach((b) => (b.onclick = () => go(+b.dataset.k)));
  document.querySelectorAll('button.bk-c').forEach((b) => (b.onclick = () => { BACK = r.id; run({ kind: 'lesson', r, i: +b.dataset.i, id: b.dataset.id, stay: 1 }); })); // 回看不搬家
  qKey = (e) => { if (e.target.closest?.('input, textarea, select')) return; // 左右鍵翻區
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(k + (e.key === 'ArrowRight' ? 1 : -1)); setTimeout(() => $('.bk-tabs [aria-current]')?.focus(), 0); } };
}

// ---- 試煉通過特效（finH）：約 1.8 秒像素彩帶＋光芒＋徽章，點一下或按鍵跳過；reduced-motion 只放靜態徽章。音效只在講解影片音效開著時播 ----
function celebrate() {
  const rm = RM(), el = document.createElement('div'); el.className = 'cele' + (rm ? ' still' : ''); el.setAttribute('role', 'status');
  const C = ['#e8c877', '#5fbf72', '#8fe3da', '#e39a62', '#c8564b', '#6fb3e8', '#f3ead4'];
  el.innerHTML = `${rm ? '' : '<i class="cele-ray"></i>' + Array.from({ length: 36 }, (_, j) => `<i class="cele-p" style="--x:${(Math.random() * 100).toFixed(1)}vw;--d:${(Math.random() * .5).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--c:${C[j % C.length]}"></i>`).join('')}<div class="cele-b"><span>★</span>試煉通過<span>★</span></div>`;
  document.body.appendChild(el);
  let h = 0; const off = () => { clearTimeout(h); el.remove(); removeEventListener('keydown', off, true); };
  el.onclick = off; addEventListener('keydown', off, true); h = setTimeout(off, 1800);
  try { if (JSON.parse(localStorage.getItem('ipas-xp-audio'))?.sfx) { const a = new AudioContext(), t = a.currentTime; // 四個音往上爬的小號角（WebAudio 合成，不用音檔）
    [523, 659, 784, 1047].forEach((f, j) => { const o = a.createOscillator(), g = a.createGain(), s = t + j * 0.11; o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.04, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + (j === 3 ? 0.5 : 0.16)); o.connect(g).connect(a.destination); o.start(s); o.stop(s + 0.55); });
    setTimeout(() => a.close(), 1500); } } catch {}
}

const leaveMap = () => { clearInterval(timer); FX?.stop(); $('#sheet').classList.remove('on'); $('#sheet').hidden = true; $('#app').classList.remove('map-mode'); scrollTo(0, 0); };
async function run(a) {
  if (a.r && !a.stay) { ST.cur = a.r.id; save(); }
  leaveMap();
  if (!POOL || !lsDone) { $('#view').innerHTML = '<p class="loading">題目載入中…</p>';
    try { await Promise.all([loadPool(), lsReady]); } catch { $('#view').innerHTML = '<p class="loading">題目載入失敗，請重新整理。</p>'; return; } }
  a.kind === 'review' ? review() : a.kind === 'lesson' ? lesson(a.r, a.i, a.id) : trial(a.r, a.i);
}

// ---- 題目卡（小檢查、試煉、複習共用）：答完一定顯示解析 ----
function qHtml(q) { // .ghost：把解析先隱形排進去撐版，作答前後版面一樣大，才能依空間放大字級
  const gh = `<div class="fb ghost" aria-hidden="true"><div class="res">答錯了，正解是 (A)</div>${q.explanation ? formatExp(q.explanation) : ''}</div>`;
  return `<div id="lkb" class="lk-fit"><div class="qwrap${q.image ? ' qimg' : ''}"><p class="q">${esc(q.question)}</p>${q.image ? `<img src="${esc(q.image)}" alt="題目附圖">` : ''}
    <div class="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}">(${'ABCD'[k]}) ${esc(o)}</button>`).join('')}</div><div id="fbx"><div class="fb-ph">${gh}<span class="fb-ph-t">點選答案，再按「確認答案」，解析會顯示在這裡。</span></div></div></div></div>`;
}
// 作答兩步（v127，使用者點錯選項被直接判錯）：點選項＝選取（可改選），按「確認答案」（下方按鈕列的 #next）才判對錯。
// 鍵盤：數字鍵 1～4 或方向鍵選、Enter 確認。回傳 { done, confirm }，呼叫端的 #next 在還沒確認時改呼叫 confirm()
let qKey = null; // 目前題目的鍵盤處理；換頁（page／showMap）時清掉
document.addEventListener('keydown', (e) => { if (qKey && !e.altKey && !e.ctrlKey && !e.metaKey) qKey(e); });
function bindQ(q, onDone) {
  const nx = $('#next'), label = nx.textContent.trim(), opts = [...document.querySelectorAll('.opt')], n = opts.length; let sel = -1, done = false;
  nx.textContent = '確認答案'; nx.disabled = true;
  const pick = (k, focus) => { if (done) return; sel = k; opts.forEach((x, j) => { x.classList.toggle('sel', j === k); x.setAttribute('aria-pressed', j === k); });
    nx.disabled = false; if (focus) opts[k].focus(); const ph = $('.fb-ph-t'); if (ph) ph.textContent = '想好了就按「確認答案」，按之前都能改選。'; };
  const confirm = () => { if (done || sel < 0) return; done = true; const right = sel === q.answer;
    opts.forEach((x) => { x.disabled = true; x.classList.remove('sel'); x.removeAttribute('aria-pressed'); const kk = +x.dataset.k; if (kk === q.answer) x.classList.add('right'); else if (kk === sel) x.classList.add('wrong'); });
    $('#fbx').innerHTML = `<div class="fb"><div class="res ${right ? 'ok' : 'bad'}">${right ? '答對了' : `答錯了，正解是 (${'ABCD'[q.answer]})`}</div>${q.explanation ? formatExp(q.explanation) : ''}</div>`;
    if (right && rvClear(ST, q.id)) save(); // 複習清單裡的題在哪裡答對都算
    nx.textContent = label; onDone(right); nx.disabled = false; nx.focus({ preventScroll: true }); };
  opts.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(+b.dataset.k); });
  qKey = (e) => { if (done) return;
    const d = /^[1-9]$/.test(e.key) ? +e.key - 1 : -1, dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d >= 0 && d < n) { e.preventDefault(); pick(d, true); }
    else if (dir && !e.target.closest?.('input, textarea, select')) { e.preventDefault(); pick(sel < 0 ? (dir > 0 ? 0 : n - 1) : (sel + dir + n) % n, true); }
    else if (e.key === 'Enter' && sel >= 0) { const t = e.target; // 焦點在別的按鈕（回地圖、上一張）或另一個選項上時照原本的 Enter
      if (t.closest?.('button, a, input, textarea, select') && !(t.classList.contains('opt') && +t.dataset.k === sel) && t !== nx) return;
      e.preventDefault(); confirm(); } };
  return { done: () => done, confirm };
}
// 學習與試煉頁的共用骨架：頂端一條（回地圖、標題、進度點），左卡片＋下方按鈕列，寬螢幕右側大綱
function page({ title, dots = '', main, nav, side = '', guard = null }) {
  leaveMsg = guard; qKey = null; if (!history.state?.wv) history.pushState({ wv: 1 }, '');
  $('#view').innerHTML = `<div class="lbar win"><button class="back" id="back">${BACK ? '回收藏冊' : '回地圖'}</button><span class="ttl">${esc(title)}</span><span class="dots" aria-hidden="true">${dots}</span>${side ? '<button class="pbtn-s" id="prog" aria-expanded="false" aria-controls="lside">進度</button>' : ''}</div>
    <div class="lgrid"><div class="lmain"><div class="card win" id="card">${main}</div><div class="nav">${nav}</div></div></div>
    ${side ? `<aside class="lside win" id="lside" aria-label="這一則的大綱與進度" hidden>${side}</aside>` : ''}`;
  $('#back').onclick = backTo;
  { const cd = $('#card'); cd.tabIndex = -1; cd.focus({ preventScroll: true }); // 換卡後焦點留在新卡，鍵盤不用從網頁最上面重新 Tab
    $('.nav').insertAdjacentHTML('afterbegin', '<div class="scrollcue" aria-hidden="true">▼ 往下還有內容</div>'); cd.onscroll = cue; cue(); } // 提示放在卡片外（按鈕列上方的空條），不蓋內容
  const pb = $('#prog'), ls = $('#lside');
  if (pb) {
    const set = (on) => { ls.hidden = !on; pb.setAttribute('aria-expanded', on); };
    pb.onclick = (e) => { e.stopPropagation(); set(ls.hidden); };
    ls.onclick = (e) => e.stopPropagation();
    $('#view').onclick = () => set(false);
    $('#view').onkeydown = (e) => { if (e.key === 'Escape' && !ls.hidden) { set(false); pb.focus(); } };
  }
}
// 右側：這一層的知識點與狀態
function layerSide(r, i, curId) {
  const L = r.layers[i];
  return `<section><h3>${esc(r.name)}　${esc(L.name)}</h3><ul class="olist">${L.notes.map((nid) => { const s = noteSt(nid, r, i);
    return `<li><span class="it ${nid === curId ? 'cur' : s === 'new' ? 'dim' : ''}"><span class="ic" style="flex:none">${{ ok:'✓', fade:'✓', rv:'↻', new:'', lock:'' }[s]}</span>${esc(KN.get(nid).title)}</span></li>`; }).join('')}</ul></section>`;
}

// ---- 畫面：學一則知識點（滑卡）----
// 名詞小視窗：滑鼠移過去或鍵盤聚焦就顯示；手機點一下顯示、點別處關掉
const tip = document.createElement('div'); tip.className = 'tip win'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
let tipFor = null, tipAt = 0;
function showTip(el) {
  if (tipFor !== el) tipAt = Date.now(); tipFor = el; tip.textContent = el.dataset.d; tip.hidden = false;
  const b = el.getBoundingClientRect(), w = Math.min(420, innerWidth - 24); tip.style.width = w + 'px';
  tip.style.left = Math.max(12, Math.min(b.left + b.width / 2 - w / 2, innerWidth - w - 12)) + 'px';
  const h = tip.offsetHeight; tip.style.top = (b.bottom + 8 + h < innerHeight ? b.bottom + 8 : b.top - h - 8) + 'px';
}
function hideTip() { tip.hidden = true; tipFor = null; }
document.addEventListener('mouseover', (e) => { const t = e.target.closest?.('.tm'); if (t) showTip(t); else if (tipFor) hideTip(); });
document.addEventListener('focusin', (e) => { const t = e.target.closest?.('.tm'); if (t) showTip(t); });
document.addEventListener('focusout', (e) => { if (e.target.closest?.('.tm')) hideTip(); });
document.addEventListener('click', (e) => { const t = e.target.closest?.('.tm'); if (!t) return hideTip(); if (tipFor === t && !tip.hidden && Date.now() - tipAt > 400) hideTip(); else showTip(t); }); // 手機點一下會先觸發 mouseover，0.4 秒內的點擊不當成關閉
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideTip(); });
addEventListener('scroll', hideTip, true);
// 關卡卡片內容依卡片可用高度放大（電腦版卡片固定一屏高；手機照常捲動不放大）。作答後會長內容的卡型留一點空間
const GROW = new Set(['sort', 'timeline', 'toggles', 'quest', 'spot', 'predict', 'order', 'tune']), CPT = ['lk-cpt', 'lk-cpt2', 'lk-cpt3', 'lk-cpt4', 'lk-cpt5', 'lk-cpt6', 'lk-cpt7'];
document.addEventListener('click', (e) => e.target.closest?.('.lk-cpt6 .qwrap .q')?.classList.toggle('open')); // 作答後收成一行的題目點一下展開（finJ）
// 卡內放不下要能捲時，底部出現漸層與「往下還有」提示（使用者看得出能捲）
function cue() { const c = $('#card'); if (!c) return; c.classList.toggle('more', matchMedia('(min-width:900px)').matches && c.scrollHeight > c.clientHeight + 4 && c.scrollTop + c.clientHeight < c.scrollHeight - 4); }
// 流程步驟換行後，每列最後一步不畫往右的箭頭（箭頭會指到框外）
const flowArrows = (only) => (only ? [only] : document.querySelectorAll('.lk-flow')).forEach((ol) => { const li = [...ol.children]; li.forEach((x, i) => x.classList.toggle('eol', i === li.length - 1 || li[i + 1].offsetTop !== x.offsetTop)); });
// 題目、選項最後一行只剩 1～3 個字（例「…連成／一片」）：字級往下試到 85%（不低於 18px），取孤字最少的最大字級；沒改善就用原字級（finJ）
const tail = (e) => { // 最後一行幾個字；只有一行回 99
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) T.push(w.currentNode);
  const g = document.createRange(); let y = null, n = 0;
  for (let i = T.length - 1; i >= 0; i--) for (let k = T[i].data.length - 1; k >= 0; k--) { if (!T[i].data[k].trim()) continue;
    g.setStart(T[i], k); g.setEnd(T[i], k + 1); const b = g.getBoundingClientRect(); if (!b.height) continue;
    if (y === null) y = b; else if (b.bottom < y.top + y.height * 0.4) return n; if (++n > 3) return 99; }
  return 99; };
const orphans = (box) => [...box.querySelectorAll('.lk-q, .lk-opts button, .qwrap .q, .qwrap .opt')].filter((e) => tail(e) <= 3).length;
function noOrphan(card, box) { const f0 = parseFloat(box.style.fontSize); if (!(f0 > 18) || !matchMedia('(min-width:900px)').matches) return;
  let n = orphans(box), best = f0; const over = card.scrollHeight - card.clientHeight;
  for (let f = f0 - 1; n && f >= Math.max(18, f0 * 0.85); f--) { box.style.fontSize = f + 'px'; const m = orphans(box); if (m < n && card.scrollHeight - card.clientHeight <= Math.max(0, over)) { n = m; best = f; } }
  box.style.fontSize = best + 'px'; }
function fitCard(shrinkOnly) { const cd = $('#card'); if (cd) { cd.style.flex = ''; cd.classList.remove('fill'); } const bx = cd?.querySelector('.lk-fit'), f0 = bx?.style.fontSize; fitCard0(shrinkOnly);
  if (bx && (!shrinkOnly || bx.style.fontSize !== f0)) noOrphan(cd, bx);
  // 記憶點、開關卡內容少：字級到頂後讓內容撐滿卡片（CSS .fill），其他卡內容矮就收高面板
  if (cd && matchMedia('(min-width:900px)').matches && cd.querySelector('.lk-fit > .lk-memo, #lkb > .lk-tog')) cd.classList.add('fill'); else collapseCard();
  flowArrows(); cue(); fitObs?.takeRecords(); } // 量版面時自己切換的 class 不算內容變動，丟掉免得又觸發重算
// 進卡先粗算一次，等字型、卡內圖片載完、再過兩個 frame（版面穩定）後完整重算；換卡太快時舊卡的延後重算用代號擋掉
let fitGen = 0;
function fitCardSettled() {
  const g = ++fitGen, cd = $('#card'); fitCard();
  const imgs = [...(cd?.querySelectorAll('img') || [])].filter((x) => !x.complete).map((x) => new Promise((ok) => { x.addEventListener('load', ok, { once: true }); x.addEventListener('error', ok, { once: true }); }));
  Promise.all([document.fonts?.ready, ...imgs]).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { if (g === fitGen && cd?.isConnected) fitCard(); })));
}
// 內容（字級已到上限）比卡片矮很多時，面板依內容收高，按鈕列仍貼底，不留一大片空白
function collapseCard() { const card = $('#card'), last = card?.lastElementChild; if (!last || !document.querySelector('#card .lk-fit') || !matchMedia('(min-width:900px)').matches) return;
  const need = last.getBoundingClientRect().bottom - card.getBoundingClientRect().top + parseFloat(getComputedStyle(card).paddingBottom); if (need < card.clientHeight * 0.9) card.style.flex = 'none'; }
function fitCard0(shrinkOnly) { // shrinkOnly：作答後內容變長時只往小調（到 18px 為止），不往大調，避免畫面跳動
  const box = document.querySelector('#card .lk-fit'); if (!box) return;
  if (!shrinkOnly) box.style.fontSize = '';
  if (!matchMedia('(min-width:900px)').matches) return;
  if (box.querySelector('.lk-stage')) return; // 對話卡：場景撐滿卡片（CSS），對話框字級由 CSS 定，不跟著放大
  const card = $('#card'), cs = getComputedStyle(card), head = card.firstElementChild;
  const avail = (card.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - head.offsetHeight - 16) * (box.dataset.grow && !box.querySelector('.lk-terms') && !shrinkOnly && !box.classList.contains('solved') ? 0.82 : 0.97);
  // 流程卡：先依當下版面重算列尾箭頭再量（列尾箭頭會伸出框外，用上一次版面留下的 eol 判會誤判溢出，字卡在小號、拉大視窗與直接進卡結果不同；v117）；步驟內文字不准溢出步驟框
  const ol = box.querySelector('.lk-flow'), olt = ol ? ol.querySelectorAll('b, em') : [];
  // 步驟框至少 7 個字寬（18px 時不限），免得排成一列窄柱、每行只有四五個字
  const wide = () => { const fs = parseFloat(getComputedStyle(box).fontSize); return fs <= 18.5 || ol.firstElementChild.clientWidth >= 7 * fs; };
  const ok = () => { if (ol) flowArrows(ol); return box.scrollHeight <= avail && box.scrollWidth <= box.clientWidth + 1 && (!ol || ([...olt].every((e) => e.scrollWidth <= e.clientWidth + 1) && wide())); };
  const top = Math.round(Math.min(64, 40 * Math.max(1, Math.min(innerWidth / 1500, innerHeight / 800)))); // 上限 40px，超大螢幕再放大到 64px，免得內容縮在中間留一大片空
  const T = box.querySelector('.lk-terms');
  if (T) { // 名詞卡（v118，使用者：好閱讀、不留大片空、不放大到滿版難讀）：欄數固定、解釋先佔位，展開收起不重排；字 15～22px、每行 12～32 字，取放得下的最大字；15px 仍放不下就讓卡片捲
    if (shrinkOnly) return;
    T.style.gap = ''; T.style.height = ''; const n = T.children.length, gap = parseFloat(getComputedStyle(T).columnGap) || 14;
    const cpl = (c, f) => ((T.clientWidth - gap * (c - 1)) / c - 1.8 * f - 4) / (f * 1.056); // 每行約幾字
    const C = [...new Set([1, 2, 3, 4, 5, 6].map((r) => Math.ceil(n / r)))].filter((c) => c === n || n % c === 0 || n % c >= c / 2);
    const fits = () => box.scrollHeight <= avail && [...T.children].every((e) => e.scrollWidth <= e.clientWidth + 1);
    // 15px 仍放不下（1366×657 名詞多、解釋長）：.lk-cpt 各列照自己最高那格算高（不再整齊等高），還不行 .lk-cpt2 解釋不先佔位、點開才撐開（字上限 18px）
    T.classList.remove(...CPT); let best = null; // 名詞卡只用前兩級
    for (let s = 0; s < 3; s++) { if (s) { if (fits()) break; T.classList.add(CPT[s - 1]); best = null; }
    for (const c of C) { T.style.setProperty('--cols', c); let lo = 15, hi = s === 2 ? 18 : 22;
      for (let k = 0; k < 6; k++) { const mid = (lo + hi) / 2; box.style.fontSize = mid + 'px'; if (fits() && cpl(c, mid) >= 12) lo = mid; else hi = mid; }
      lo = Math.floor(lo); box.style.fontSize = lo + 'px'; const w = cpl(c, lo), sc = [fits() && w >= 12 && w <= 32 ? 1 : 0, w >= 12 ? 1 : 0, lo, -Math.abs(w - 20)];
      const d = best ? sc.findIndex((v, k) => v !== best[1][k]) : 0; if (!best || (d >= 0 && sc[d] > best[1][d])) best = [c, sc]; } // 依序比：放得下且好讀 ＞ 每行夠寬 ＞ 字大 ＞ 每行接近 20 字
    T.style.setProperty('--cols', best[0]); box.style.fontSize = best[1][2] + 'px'; }
    if (fits() && !T.classList.contains('lk-cpt2')) { // 放得下：多的高度先拉開格子間距（最多 40px），剩下平均撐高各列，卡片下方不留空（使用者：下面還有點空間、卡片可以有點間隔）
      let lo = gap, hi = 40; for (let k = 0; k < 5; k++) { const mid = (lo + hi) / 2; T.style.gap = mid + 'px'; if (fits()) lo = mid; else hi = mid; }
      T.style.gap = Math.floor(lo) + 'px'; T.style.height = T.offsetHeight + Math.max(0, Math.floor(avail - box.scrollHeight)) + 'px'; }
    return;
  }
  let lo = 18, hi = top;
  if (shrinkOnly) { if (ok()) return; hi = parseFloat(box.style.fontSize) || top; }
  const search = () => { for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2; box.style.fontSize = mid + 'px'; if (ok()) lo = mid; else hi = mid; } box.style.fontSize = Math.floor(lo) + 'px'; };
  // 流程卡排法：一列、兩列、三列、四列（每列步數平均，最後一列至少半列，不排「8＋1」）各找最大字級，取字最大的；v117 驗收：步驟一列排開時字小、卡片只佔一半高
  // 陷阱卡、先認識名詞也比 1～3 欄：字到上限時取撐得較滿的排法（2560 三張陷阱並排只佔半張卡）
  const G = ol || box.querySelector('.lk-traps, .lk-pre-terms dl'), gp = G?.classList.contains('lk-traps') ? '--n' : '--cols', n = G ? G.children.length : 0;
  const COLS = shrinkOnly || !G ? [] : ol ? [...new Set([1, 2, 3, 4].map((r) => Math.ceil(n / r)))].filter((c) => c >= 2 && (n % c === 0 || n % c >= c / 2)) : [...new Set([Math.min(n, 3), 2, 1])].filter((c) => c <= n);
  // 收緊與否看卡片實際會不會捲（ok() 為作答後變長的卡多留了餘量，流程卡不會變長，用它判會在放得下時誤收緊）
  const fitsCard = () => card.scrollHeight <= card.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1;
  // 排法優先序：完全放得下 ＞ 卡片不捲 ＞ 都不行；同級取字大，再同取撐得滿
  const searchCols = () => { if (!COLS.length) return search(); let best = null;
    for (const c of COLS) { G.style.setProperty(gp, c); lo = 18; hi = hi0; search(); const f = parseFloat(box.style.fontSize), fit = ok() ? 2 : fitsCard() ? 1 : 0, hgt = box.scrollHeight;
      if (!best || fit > best[2] || (fit === best[2] && (f > best[1] || (f === best[1] && hgt > best[3])))) best = [c, f, fit, hgt]; }
    G.style.setProperty(gp, best[0]); box.style.fontSize = best[1] + 'px'; if (ol) flowArrows(ol); };
  // 流程卡收緊（.tight）不沿用上一次的結論：每次先不收緊找字級，18px 仍放不下才收緊再找一次（驗收第 3 輪：進卡瞬間誤收緊後不再重判）
  const hi0 = hi, ghost = box.querySelector('.fb-ph .ghost, .lk-ph .ghost'); box.classList.remove('tight'); if (ghost && !shrinkOnly) ghost.hidden = false;
  if (!shrinkOnly) for (const c of CPT) if (box.classList.contains(c)) box.classList.remove(c);
  searchCols();
  if (!ok() && !fitsCard() && ol) { box.classList.add('tight'); lo = 18; hi = hi0; searchCols(); }
  // 18px 仍要卡內捲（1366×657 這類矮螢幕）：依序收緊版面再找字級（.lk-cpt 收間距；.lk-cpt2 小檢查解析改佔右欄全高；.lk-cpt3 小檢查選項排兩欄；.lk-cpt4 再加寬解析欄）。放得下的尺寸不會進來
  // 小檢查：右欄先用隱形解析撐高（作答前後不跳版），題目長到 18px 也放不下時拿掉它，進卡不用捲（驗收第 3 輪 e-cl-ghg-co2e）
  // 依序試，第一個不用捲的就停；都要捲就取捲最少的
  if (ol || ok() || fitsCard()) return;
  const guess = ghost?.closest('.lk-ph'); // 先猜猜看：解析放不下時不佔位，字用 18px（作答後也是 18px，不跳）
  const g0 = ghost && !ghost.hidden, over = () => card.scrollHeight - card.clientHeight;
  const qe = box.querySelector('.qwrap .q');
  const set = ([cs, g, f = 18]) => { for (const c of CPT) if (box.classList.contains(c) !== cs.includes(c)) box.classList.toggle(c); if (ghost) ghost.hidden = !g;
    if (qe) qe.title = cs.includes('lk-cpt6') ? '點一下看完整題目' : ''; box.querySelectorAll('.qwrap .opt').forEach((o) => (o.title = cs.includes('lk-cpt6') ? o.textContent : '')); lo = f; hi = cs.includes('lk-cpt5') ? Math.min(hi0, 20) : !g && guess ? 18 : hi0; search(); /* 長題排法字不放大：作答前後字級差不多，不跳 */ return ok() || (over() <= 0 && fitsCard()) ? -1 : over(); }; // 1px 也算捲（finJ：差 1px 時改試下一種排法）
  const lv = box.querySelector('.qwrap') ? 4 : box.querySelector('.lk-pre-terms') ? 3 : box.querySelector('.lk-bins') ? 2 : 1, S = [];
  for (const g of g0 ? [true, false] : [false]) for (let L = 0; L <= lv; L++) S.push([CPT.slice(0, L), g]);
  // 小檢查長題（finJ，1366×657 最多捲 276px）：再試 .lk-cpt5（題目全寬、選項兩欄、解析放下面、作答前不放佔位框），字級下限照舊 18px；
  // 作答後還放不下才 .lk-cpt6（選的和正解佔整列、其他收成一行兩兩並排並附 title、題目收成一行點了展開、解析分兩欄；有附圖時選項移到圖下）
  // 還不行再加 .lk-cpt7（行高、間距、附圖再收，作答後選的和正解收兩行）
  if (lv === 4) { const C5 = ['lk-cpt', 'lk-cpt5'], C6 = [...C5, 'lk-cpt6'], post = box.querySelector('#fbx > .fb'); S.push([C5, false]); if (post) S.push([C6, false]); S.push([[...(post ? C6 : C5), 'lk-cpt7'], false]); }
  let best = null; for (const s of S) { const o = set(s); if (o < 0) return; if (!best || o < best[1]) best = [s, o]; }
  set(best[0]);
}
let fitObs = null, fitRaf = 0;
// 進卡排一次字級；作答、展開、換提示後內容會變長：只往小調，保證不出現卡內捲動
function watchFit() {
  fitCardSettled(); fitObs?.disconnect(); fitObs = null; const b = $('#lkb'); if (!b) return;
  fitObs = new MutationObserver(() => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(() => { const k = $('#lkb'); if (k) fitCard(!k.classList.contains('solved')); }); }); // 換卡瞬間 #lkb 已不在就跳過
  fitObs.observe(b, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
}
let fitT = 0; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitCardSettled, 150); });
// 大螢幕的放大比例（跟 fitCard 字級上限同一個式子）給 CSS 用：系統介面跟著內容一起放大
const setScale = () => document.documentElement.style.setProperty('--s', Math.max(1, Math.min(innerWidth / 1500, innerHeight / 800)).toFixed(3));
setScale(); addEventListener('resize', setScale);
const refT = (t) => esc(t).replace(/[^\s、]*[（(][^）)]*[）)]/g, (m) => `<bdi class="nw">${m}</bdi>`); // 出處裡的（縮寫）跟前一個詞綁一起不斷行
const XP = new Set(['net-01', 'net-02', 'net-03', 'net-04', 'net-05', 'net-06', 'net-07', 'net-08', 'net-09', 'net-10', 'net-11']); // 有講解影片的知識點（explain/<id>.js）；其他課做好再加
function lesson(r, i, id, plain = false) {
  const n = KN.get(id), qs = spreadDup(shuffle(POOL.get(id) || [])).slice(0, 2), LK = plain ? null : LS.get(id);
  // 有互動關卡就用關卡（使用者 2026-11-14 選定）；隨時可切回原本的全文閱讀
  const modeBtn = (LS.has(id) ? `<button class="pbtn-s lk-mode" id="lkmode">${plain ? '互動版' : '看全文'}</button>` : '')
    + (XP.has(id) ? '<button class="pbtn-s lk-mode" id="lkxp">▶ 講解影片</button>' : '');
  // 一段一頁、單欄。名詞在內文標色，滑鼠移過去（手機點一下）跳出解釋；每個名詞只標第一次出現的地方
  const seen = new Set(), TERMS = (n.terms || []).slice().sort((x, y) => y.t.length - x.t.length);
  // 小劇場白板的重點詞來源（美術升級第 2 階段）：本則名詞、標題、本課各卡的標題與卡名
  const boardTerms = [...(n.terms || []).map((x) => x.t), n.title, ...(LK?.blocks || []).flatMap((b) => [b.title, ...(b.items || []).map((x) => x.t), ...(b.bins || []).map((x) => x.label), ...(b.type === 'compare' ? b.cols || [] : [])])].filter(Boolean);
  const mark = (raw) => { let h = esc(raw); const slots = [];
    for (const x of TERMS) { if (seen.has(x.t)) continue; const k = esc(x.t), p = h.indexOf(k); if (p < 0) continue;
      seen.add(x.t); slots.push(`<span class="tm" tabindex="0" role="button" data-d="${esc(x.d)}">${k}</span>`);
      h = h.slice(0, p) + `\u0000${slots.length - 1}\u0001` + h.slice(p + k.length); }
    return h.replace(/\u0000(\d+)\u0001/g, (_, j) => slots[+j]); };
  // 閱讀內容切成區塊（重點、各段、容易搞混、補充名詞、出處），再依畫面高度把放得下的區塊排在同一頁，放不下才換頁
  const blocks = [`<p class="big">${mark(n.summary)}</p>`, ...String(n.body || '').split(/\n/).filter(Boolean).map((p) => `<p>${mark(p)}</p>`)];
  if ((n.pitfalls || []).length) blocks.push(`<h3 class="ph">容易搞混</h3><ul>${n.pitfalls.map((x) => `<li>${mark(x)}</li>`).join('')}</ul>`);
  const left = (n.terms || []).filter((x) => !seen.has(x.t)); // 沒在內文出現的名詞，最後列出
  if (left.length) blocks.push(`<h3 class="ph th">名詞解釋</h3><dl class="terms">${left.map((x) => `<dt>${esc(x.t)}</dt><dd>${esc(x.d)}</dd>`).join('')}</dl>`);
  if ((n.refs || []).length) blocks.push(`<div class="refs">出處：${n.refs.map((x) => x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${refT(x.t)}</a>` : refT(x.t)).join('、')}</div>`);
  let cards;
  if (LK) {
    // 每段對話（小劇場）前一定先放一張「這段要講什麼」：解說哪個重點＋這段會用到、前面還沒介紹過的名詞（使用者 2026-12-01；原本只在有沒解釋的名詞時才插，2026-11-15）
    const keys = (t) => [t, ...t.split(/[（）()／/]/)].map((x) => x.trim()).filter((x) => x.length >= 2);
    const said = new Set(); cards = [];
    for (const b of LK.blocks) {
      const txt = JSON.stringify(b);
      if (b.type === 'talk') {
        const need = (n.terms || []).filter((x) => !said.has(x.t) && keys(x.t).some((k) => txt.includes(k)));
        cards.push({ kind: '這段要講', html: `<div class="lk-pre-terms"><p class="lk-goal">🎬 這段對話要講：<b>${tx(b.goal || b.title || n.title)}</b></p>${need.length ? `<p class="lk-small lk-pre-hd">會用到這幾個詞，先看一下：</p><dl>${need.map((x) => `<div><dt>${tx(x.t)}</dt><dd>${tx(x.d)}</dd></div>`).join('')}</dl>` : ''}</div>` });
      }
      (n.terms || []).forEach((x) => { if (keys(x.t).some((k) => txt.includes(k))) said.add(x.t); });
      cards.push({ kind: KIND[b.type], blk: b });
    }
    if ((n.terms || []).length) cards.push({ kind: '名詞卡', fn: (el) => termsCard(n.terms, el) });
    if ((n.pitfalls || []).length) cards.push({ kind: '容易搞混', pit: true, fn: (el) => trapsCard(n.pitfalls, el) });
    cards.push({ kind: '一句話記住', html: `<div class="lk-memo">${tx(LK.memo)}</div>${(n.refs || []).length ? `<div class="refs">出處：${n.refs.map((x) => x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${refT(x.t)}</a>` : refT(x.t)).join('、')}</div>` : ''}` });
  } else {
  page({ title: n.title, main:'<span class="kind">閱讀</span><div id="meas"></div>', nav:'<button class="pbtn">下一張</button>' });
  const meas = $('#meas'), navH = $('.nav').offsetHeight, groups = [[]];
  // 寬螢幕（≥1200）用左右兩欄排滿整張卡：固定高度的分欄容器，溢出成第三欄就代表這頁放不下
  const wide = matchMedia('(min-width:1200px)').matches, H = Math.floor($('#card').getBoundingClientRect().bottom - 18 - meas.getBoundingClientRect().top);
  if (wide) { meas.className = 'flow'; meas.style.height = H + 'px'; }
  const fits = wide ? () => meas.scrollWidth <= meas.clientWidth + 1
    : () => meas.getBoundingClientRect().bottom <= Math.min($('#card').getBoundingClientRect().bottom - 18, innerHeight - navH - 16);
  for (const b of blocks) {
    const g = groups[groups.length - 1]; meas.insertAdjacentHTML('beforeend', b);
    if (g.length && !fits()) { meas.innerHTML = b; groups.push([b]); } else g.push(b); // 單一區塊本身就太長時照樣放，卡片內可捲
  }
  cards = groups.map((g, j) => ({ kind: groups.length > 1 ? `閱讀 ${j + 1}/${groups.length}` : '閱讀', html: wide ? `<div class="flow" style="height:${H}px">${g.join('')}</div>` : g.join('') }));
  }
  qs.forEach((q, j) => cards.push({ kind:`小檢查 ${j + 1}/${qs.length}`, chk:true, q }));
  if (!qs.length) cards.push({ kind:'小檢查', html:'<p>這則目前沒有對應的題目，讀完就算學過。</p>' });
  let at = 0; const wrongQ = [], answered = new Set(), cleared = new Set(); // cleared：互動卡已完成（對話講完、猜題答完…）
  const finish = () => { // 小檢查答錯不用重讀（v127）：這則算學過、標待複習，答錯的題加進複習清單
    wrongQ.forEach((q) => rvAdd(ST, q.id, id));
    const left = rvPending(ST).filter((v) => v.n === id).length; learned(ST, id, left); save(); // 重讀熟練的不把褪色等級打回 0（core.js learned）
    const ready = layerSt(r, i) === 'learn' && layerReady(r, i), nx = r.layers[i].notes.find((x) => !ST.notes[x]);
    page({ title: n.title, side: layerSide(r, i, id),
      main: `<div class="result"><h2>${!left ? '熟練！' : wrongQ.length ? '讀完了，有題目待複習' : '小檢查全對！'}</h2>
        <p>${!left ? '這則知識點點亮了。' : wrongQ.length ? `答錯 ${wrongQ.length} 題，已加進複習，之後到「複習」再答一次就好。` : `這則還有 ${left} 題在複習清單，到「複習」答對就會點亮。`}</p>
        ${ready ? `<div class="unlock">「${esc(r.name)}　${esc(LN(i))}」的 ${r.layers[i].notes.length} 則都讀過了，可以挑戰試煉。</div>` : ''}</div>`,
      nav: `${ready ? '<button class="pbtn" id="r-trial">挑戰試煉</button>' : nx ? '<button class="pbtn" id="r-next">下一則</button>' : left ? '<button class="pbtn" id="r-rv">去複習</button>' : ''}
        ${wrongQ.length ? '<button class="pbtn sec" id="r-again">回去看這則</button>' : ''}<button class="pbtn sec" id="r-map">${BACK ? '回收藏冊' : '回地圖'}</button>` });
    $('#r-map').onclick = backTo;
    if ($('#r-trial')) $('#r-trial').onclick = () => trial(r, i);
    if ($('#r-next')) $('#r-next').onclick = () => lesson(r, i, nx);
    if ($('#r-again')) $('#r-again').onclick = () => lesson(r, i, id);
    if ($('#r-rv')) $('#r-rv').onclick = review;
  };
  const draw = () => {
    const c = cards[at], last = at === cards.length - 1; let qc = null;
    const outline = `<section><h3>這一則</h3><ul class="olist">${cards.map((x, j) => {
      const can = !x.chk || answered.has(j) || j <= at, cls = j === at ? 'cur' : j > at ? 'dim' : '';
      return `<li>${can && j !== at ? `<button data-j="${j}" class="${cls}">${esc(x.kind)}</button>` : `<span class="it ${cls}">${esc(x.kind)}</span>`}</li>`; }).join('')}</ul></section>`;
    page({ title: n.title, dots: cards.map((_, j) => `<i class="${j === at ? 'on' : j < at ? 'done' : ''}"></i>`).join(''),
      main: `<div style="display:flex;align-items:flex-start;gap:10px"><span class="kind ${c.pit ? 'pit' : ''} ${c.chk ? 'chk' : ''}">${esc(c.kind)}</span>${at === 0 ? modeBtn : ''}</div>${c.q ? qHtml(c.q) : c.blk || c.fn ? `<div id="lkb" class="lk-fit"${c.blk && GROW.has(c.blk.type) || c.fn ? ' data-grow="1"' : ''}></div>` : LK ? `<div class="lk-fit">${c.html}</div>` : c.html}`,
      nav: `<button class="pbtn sec" id="prev" ${at === 0 ? 'disabled' : ''}>上一張</button>
        <button class="pbtn" id="next" ${(c.q && !answered.has(at)) || (c.blk && GATED.has(c.blk.type) && !cleared.has(at)) ? 'disabled' : ''}>${last ? '完成' : c.q ? '下一題' : '下一張'}</button>`,
      side: outline + layerSide(r, i, id) });
    if ($('#lkmode')) $('#lkmode').onclick = () => lesson(r, i, id, !plain);
    if ($('#lkxp')) $('#lkxp').onclick = (e) => { const from = e.currentTarget; import('./explainer.js?v=142').then((m) => m.openExplainer(id, { from })).catch((err) => { console.error(err); alert('講解影片載入失敗，請檢查網路後再試一次。'); }); };
    if (c.blk) { const here = at; mount(c.blk, $('#lkb'), { region: r.id, uid: `${id}-${at}`, terms: boardTerms }, () => { cleared.add(here); if (at === here) $('#next').disabled = false; }); }
    if (c.fn) c.fn($('#lkb'));
    watchFit();
    $('#prev').onclick = () => { if (at > 0) { at--; draw(); } };
    $('#next').onclick = () => { if (qc && !qc.done()) return qc.confirm(); if (last) finish(); else { at++; draw(); } };
    document.querySelectorAll('.lside button[data-j]').forEach((b) => (b.onclick = () => { at = +b.dataset.j; draw(); }));
    if (c.q) {
      if (answered.has(at)) { $('#card').innerHTML = `<span class="kind chk">${esc(c.kind)}</span><p class="q">${esc(c.q.question)}</p><p>這題答過了。</p>`; }
      else qc = bindQ(c.q, (ok) => { answered.add(at); if (!ok) wrongQ.push(c.q); });
    }
    // 左右滑換卡（作答中的卡不能滑走）
    const card = $('#card'); let x0 = null;
    card.onpointerdown = (e) => { x0 = e.target.closest('input, button, .lk-tl, .lk-tblw') ? null : e.clientX; }; // 拉滑桿、捲時間軸、點按鈕不當成換卡
    card.onpointerup = (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) < 60 || (c.q && !answered.has(at)) || (c.blk && GATED.has(c.blk.type) && !cleared.has(at))) return;
      if (dx < 0 && !last) { at++; draw(); } else if (dx > 0 && at > 0) { at--; draw(); } };
  };
  draw();
}

// ---- 畫面：試煉 ----
function trial(r, i) {
  BACK = null; // 回看頁接去挑戰試煉／複習就不再回收藏冊
  const L = r.layers[i], N = 8, picks = [], owner = new Map(), res = [];
  const pools = shuffle(L.notes).map((id) => ({ id, qs: shuffle(POOL.get(id) || []) }));
  for (let round = 0; picks.length < N && pools.some((p) => p.qs.length); round++)
    for (const p of pools) { if (picks.length >= N) break; const q = p.qs.shift(); if (q && !owner.has(q.id) && !(q.dup !== undefined && picks.some((x) => x.dup === q.dup))) { owner.set(q.id, p.id); picks.push(q); } }
  let at = 0, right = 0; const missed = new Set(), wrongQ = [], need = () => Math.ceil(picks.length * W.meta.passRate);
  const title = `${r.name}　${L.name}試煉`;
  const draw = () => {
    const q = picks[at];
    page({ title, guard: '離開會放棄這次試煉，確定嗎？',
      dots: picks.map((_, j) => `<i class="${j === at ? 'on' : res[j] === true ? 'ok' : res[j] === false ? 'bad' : ''}"></i>`).join(''),
      main: `<span class="kind chk">試煉 ${at + 1}/${picks.length}</span>${qHtml(q)}`,
      nav: `<button class="pbtn" id="next" disabled>${at === picks.length - 1 ? '看結果' : '下一題'}</button>`,
      side: `<section><h3>試煉進度</h3><p style="margin:0 0 8px">答對 ${right} 題，要答對 ${need()} 題才通過（${Math.round(W.meta.passRate * 100)}%）。</p>
        <ul class="olist">${picks.map((_, j) => `<li><span class="it ${j === at ? 'cur' : j > at ? 'dim' : ''}">第 ${j + 1} 題　${res[j] === true ? '答對' : res[j] === false ? '答錯' : j === at ? '作答中' : ''}</span></li>`).join('')}</ul></section>` });
    const qc = bindQ(q, (ok) => { res[at] = ok; if (ok) right++; else { missed.add(owner.get(q.id)); wrongQ.push(q); } });
    watchFit();
    $('#next').onclick = () => { if (!qc.done()) return qc.confirm(); if (at < picks.length - 1) { at++; draw(); } else done(); };
  };
  const done = () => {
    const before = new Set(W.regions.filter(regionOpen).map((x) => x.id)), pass = right / picks.length >= W.meta.passRate;
    wrongQ.forEach((q) => rvAdd(ST, q.id, owner.get(q.id))); // 答錯的題進複習清單，不用整層重讀（v127）
    if (pass) ST.passed[key(r, i)] ||= Date.now();
    save();
    const opened = W.regions.filter((x) => regionOpen(x) && !before.has(x.id));
    const nextLayer = pass && i < 2 && unlocked(r, i + 1) ? `${r.name}　${LN(i + 1)}` : '';
    page({ title, side: layerSide(r, i, null),
      main: `<div class="result"><h2>${pass ? '試煉通過！' : '試煉未通過'}</h2>
        <div class="score" style="color:${pass ? 'var(--g)' : 'var(--r)'}">${right}/${picks.length}</div>
        <p>要答對 ${need()} 題（${Math.round(W.meta.passRate * 100)}%）。</p>
        ${nextLayer ? `<div class="unlock">開放了「${esc(nextLayer)}」</div>` : ''}
        ${opened.map((x) => `<div class="unlock">新區域開放：${esc(x.name)}（${esc(x.domain)}）</div>`).join('')}
        ${wrongQ.length ? `<p>答錯的 ${wrongQ.length} 題已加進複習${pass ? '' : '，先到「複習」把它們答對，再回來挑戰一次'}。題目出自：</p><ul>${[...missed].map((id) => `<li>${esc(KN.get(id).title)}</li>`).join('')}</ul>` : ''}</div>`,
      nav: `${wrongQ.length ? '<button class="pbtn" id="r-rv">去複習</button>' : ''}<button class="pbtn ${wrongQ.length ? 'sec' : ''}" id="r-map">回地圖</button>` });
    $('#r-map').onclick = showMap; if ($('#r-rv')) $('#r-rv').onclick = review;
    if (pass) celebrate();
  };
  if (!picks.length) { toast('這層沒有可用的試煉題'); return showMap(); }
  draw();
}

// ---- 畫面：複習（v127）：複習清單逐題作答，答對移出清單（bindQ 裡的 rvClear），答錯留著並看解析 ----
function review() {
  BACK = null;
  // 褪色的知識點（finH）各出 1 題接在後面：答對升一級，答錯轉待複習、題目進清單
  const list = [...rvPending(ST).sort((a, b) => a.t - b.t).map((v) => ({ ...v, Q: QID.get(v.q) })),
    ...fdList().map((n) => ({ n, fade: 1, Q: shuffle(POOL.get(n))[0] }))].filter((v) => v.Q);
  if (!list.length) { toast('目前沒有要複習的題目'); return showMap(); }
  let at = 0, right = 0; const res = [];
  const draw = () => {
    const v = list[at];
    page({ title: '複習',
      dots: list.map((_, j) => `<i class="${j === at ? 'on' : res[j] === true ? 'ok' : res[j] === false ? 'bad' : ''}"></i>`).join(''),
      main: `<div class="rv-head"><span class="kind chk">複習 ${at + 1}/${list.length}</span><span class="rv-from">${v.fade ? '褪色的知識點・' : ''}出自「${esc(KN.get(v.n)?.title || '')}」</span></div>${qHtml(v.Q)}`,
      nav: `<button class="pbtn" id="next" disabled>${at === list.length - 1 ? '看結果' : '下一題'}</button>`,
      side: `<section><h3>複習進度</h3><p style="margin:0 0 8px">答對就從清單拿掉；答錯的留著，下次再答。</p>
        <ul class="olist">${list.map((x, j) => `<li><span class="it ${j === at ? 'cur' : j > at ? 'dim' : ''}">第 ${j + 1} 題　${res[j] === true ? '答對' : res[j] === false ? '答錯' : j === at ? '作答中' : ''}</span></li>`).join('')}</ul></section>` });
    const qc = bindQ(v.Q, (ok) => { res[at] = ok; if (ok) right++; if (v.fade) { if (ok) fadeUp(ST, v.n); else rvAdd(ST, v.Q.id, v.n); save(); } });
    watchFit();
    $('#next').onclick = () => { if (!qc.done()) return qc.confirm(); if (at < list.length - 1) { at++; draw(); } else done(); };
  };
  const done = () => { const left = rvN();
    page({ title: '複習',
      main: `<div class="result"><h2>${left ? '這輪複習完了' : '複習清單清空了！'}</h2>
        <div class="score" style="color:${left ? 'var(--y)' : 'var(--g)'}">${right}/${list.length}</div>
        <p>${left ? `還有 ${left} 題沒答對，留在複習清單，下次再來。` : '這輪都答對了，相關的知識點重新點亮。'}</p></div>`,
      nav: `${left ? '<button class="pbtn" id="r-rv">再複習一次</button>' : ''}<button class="pbtn ${left ? 'sec' : ''}" id="r-map">回地圖</button>` });
    $('#r-map').onclick = showMap; if ($('#r-rv')) $('#r-rv').onclick = review;
  };
  draw();
}

// 題庫到了之後：建題目索引；清單裡已經不存在的題直接移出；舊版「未通過」轉來的待複習知識點補上該則的題
function afterPool() {
  QID = new Map([...POOL.values()].flat().map((q) => [q.id, q])); let ch = false;
  for (const v of rvPending(ST)) if (KN.has(v.n) && !QID.has(v.q)) ch = rvClear(ST, v.q) || ch;
  if (rvFill(ST, (n) => (KN.has(n) ? spreadDup(POOL.get(n) || []) : null))) ch = true;
  if (ch) save();
  const noQ = fadedIds(ST).some((id) => KN.has(id) && !POOL.get(id)?.length); // 沒題可出的褪色不算了，題數要重畫
  if ((ch || noQ) && $('#app').classList.contains('map-mode') && !WALK) showMap();
}

// ---- 啟動 ----
// 地圖只需要 world.json 與知識點；關卡與題庫在背景下載，進關卡時才等它（run）
// 每個資料檔失敗重試兩次（網路不穩、伺服器一次收太多請求時偶發 Failed to fetch）
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const get1 = (u) => fetch(u).then((x) => { if (!x.ok) throw new Error(u); return x.json(); });
const getJSON = (u) => get1(u).catch(() => wait(800).then(() => get1(u))).catch(() => wait(2000).then(() => get1(u)));
// 互動關卡資料（1MB 上下）背景載入；點進知識點時先等它，免得還沒到就被當成「沒有關卡」退回閱讀模式
let fetchPool, poolP = null, lsReady = null, lsDone = false;
const loadPool = () => (poolP ||= fetchPool().then(afterPool).catch((e) => { poolP = null; throw e; })); // 失敗就清掉，下次再要時重抓
const loadLS = (u) => (lsReady = getJSON(u).then((o) => { LS = new Map(Object.entries(o)); }, () => toast('互動版沒有載入成功，先看全文版')).then(() => { lsDone = true; }));
// 題庫（AI 國壓縮後約 1MB）與收藏冊頭像：第一次動滑鼠、觸控或按鍵才抓，不跟地圖搶網路，只看一眼就走的人也不用下載；有複習題的要先知道題數，馬上抓
const wake = () => { WAKE.forEach((t) => removeEventListener(t, wake, true)); loadPool().catch(() => {}); preNpc(); };
const WAKE = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel'];
function start() {
  if (!W.regions.some((r) => r.id === ST.cur)) ST.cur = CFG.start; // 所在的島這次沒載到
  if (rvN() || Object.values(ST.notes).some((v) => v.s === 'rv')) loadPool().catch(() => {});
  WAKE.forEach((t) => addEventListener(t, wake, { capture: true, passive: true })); showMap();
}
(async () => {
  try {
    const synced = Promise.race([pull(), new Promise((ok) => setTimeout(ok, 5000))]); // 雲端冷啟動慢：最多等 5 秒，逾時先用本機進度
    const files = CC === 'ai' ? [getJSON('world.json'), getJSON('knowledge.json'), getJSON('claude-notes.json').catch(() => null), getJSON('net-notes.json').catch(() => null)] : [getJSON(`${CC}-world.json`), getJSON(`${CC}-notes.json`)];
    let data; [{ makeMap, TW, TH, LAYOUT, route }, data] = await Promise.all([import(CFG.map), Promise.all(files), synced]);
    if (CC !== 'ai') { // 永續國、史國：知識點與題目都是獨立檔（<國>-world/notes/lessons/quiz.json）；題目的 note 可以是一個 id 或多個 id 的陣列
      const [w, notes] = data;
      W = w; KN = new Map(notes.map((n) => [n.id, n]));
      loadLS(`${CC}-lessons.json`);
      fetchPool = () => getJSON(`${CC}-quiz.json`).then((q) => { POOL = new Map(notes.map((n) => [n.id, []])); q.forEach((x) => [].concat(x.note).forEach((id) => POOL.get(id)?.push(x))); });
      return start();
    }
    const [w, k, cn, nn] = data;
    W = w; KN = new Map(k.notes.map((n) => [n.id, n]));
    loadLS('ai-lessons.json');
    // Claude 工坊島：知識點與題目放獨立檔，不混進 iPAS 題庫；題目直接用 note 欄位對到知識點
    if (cn) cn.forEach((n) => KN.set(n.id, n)); else W.regions = W.regions.filter((x) => x.id !== 'claude');
    if (nn) nn.forEach((n) => KN.set(n.id, n)); else W.regions = W.regions.filter((x) => x.id !== 'net'); // 協定燈塔島：同 claude 做法
    // 小檢查與試煉題優先用 world-pool.json（逐題人工判斷過「考的就是這則」的對應表），沒有才退回關鍵字自動配對
    fetchPool = () => Promise.all([getJSON('questions.json'), cn ? getJSON('claude-quiz.json') : [], getJSON('world-pool.json').catch(() => null), nn ? getJSON('net-quiz.json') : [], getJSON('world-dup.json').catch(() => [])]).then(([q, cq, wp, nq, dup]) => {
      const DG = new Map(dup.flatMap((g, i) => g.map((id) => [id, i]))); q.questions.forEach((x) => { if (DG.has(x.id)) x.dup = DG.get(x.id); });
      if (wp) { const QM = new Map(q.questions.map((x) => [x.id, x])); POOL = new Map(k.notes.map((n) => [n.id, (wp[n.id] || []).map((id) => QM.get(id)).filter(Boolean)])); }
      else POOL = buildPool(k.notes, q.questions);
      if (cn) { cn.forEach((n) => POOL.set(n.id, [])); cq.forEach((x) => POOL.get(x.note)?.push(x)); }
      if (nn) { nn.forEach((n) => POOL.set(n.id, [])); nq.forEach((x) => POOL.get(x.note)?.push(x)); }
    });
    start();
  } catch (e) { console.error(e); $('#view').innerHTML = '<p class="center" style="margin-top:40px">載入失敗，請檢查網路後重新整理。</p>'; }
})();
