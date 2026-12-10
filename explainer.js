// 講解影片播放框架（網頁自動播放＋配音＋字幕，不出 MP4）。11 支共用。
// 用法：const { openExplainer } = await import('./explainer.js?v=…'); openExplainer('net-01', { from: 按鈕 });
// 每支片三個檔（都在 explain/ 下）：
//   <id>_旁白稿.json  唯一來源（幕、句、who、術語說明）→ py -I tools/explain-voice.py explain/<id>_旁白稿.json
//   <id>_旁白.js      上面那支腳本產生（每句 mp3 路徑＋秒數），別手改
//   <id>.js           畫面：export default (k) => ({ 幕id: { board?, build(c), cues:[第1句動作, …], ask?(c) } })，k＝本檔的工具箱
//                     背景牆上的白板預設不顯示（scene-<region>-wall.webp）；主要內容畫在白板範圍（x 442～812、y 165～412）的幕才寫 board: 1
// 新增一支：寫旁白稿 → 跑配音腳本 → 照 net-01.js 寫畫面 → world.js 的 XP 集合加上該知識點 id（互動課第一張卡就會出現「▶ 講解影片」）
// 教法與防破圖規則：影音App運作原理/教學影片做法_給學習世界地圖.md
const HERE = new URL('.', import.meta.url), VER = new URL(import.meta.url).search;
const XDIR = new URL('explain/', HERE);
export const W = 1280, H = 720;
const EASE = 'cubic-bezier(.2,.8,.2,1)';

/* ---------- 像素插圖：字元格 → SVG 整數格（crispEdges），整支片同一套色盤、同一條 k 描邊 ---------- */
export const PAL = { k: '#0e1022', n: '#141a33', s: '#272c48', d: '#4c5272', g: '#9aa3b8', w: '#f1ead8', b: '#3b5dc9', l: '#6fb3e8', c: '#8fe3da',
  y: '#e8c877', u: '#a27a32', o: '#e39a62', r: '#c8564b', G: '#5fbf72', L: '#a7d98a', Y: '#e8c877' };
export const SPR = {
  pc: ['.kkkkkkkkkkkkkk.', 'kddddddddddddddk', 'kdnnnnnnnnnnnndk', 'kdnllllllllllndk', 'kdnlcclllllllndk', 'kdnllllllllllndk', 'kdnlwwwwwwlllndk',
    'kdnllllllllllndk', 'kdnnnnnnnnnnnndk', 'kddddddddddddddk', '.kkkkkkkkkkkkkk.', '......kddk......', '....kkddddkk....', '....kkkkkkkk....'],
  server: ['kkkkkkkkkkkk', 'kddddddddddk', 'kdGddggggddk', 'kddddddddddk', 'kkkkkkkkkkkk', 'kddddddddddk', 'kdYddggggddk', 'kddddddddddk',
    'kkkkkkkkkkkk', 'kddddddddddk', 'kdGddggggddk', 'kddddddddddk', 'kkkkkkkkkkkk', '.kk......kk.'],
  env: ['kkkkkkkkkkkkkk', 'kwkwwwwwwwwkwk', 'kwwkwwwwwwkwwk', 'kwwwkwwwwkwwwk', 'kwwwwkwwkwwwwk', 'kwwwwwkkwwwwwk', 'kwwwwwwwwwwwwk',
    'kwwwwwwwwwwrrk', 'kwwwwwwwwwwrrk', 'kkkkkkkkkkkkkk'],
  book: ['.kkkkkkkkkk.', 'kkrrrrrrrrrk', 'kwkrrrrrrrrk', 'kwkrwwwwwwrk', 'kwkrwkkkkwrk', 'kwkrwwwwwwrk', 'kwkrrrrrrrrk', 'kwkrrrrrrrrk',
    'kwkrryyyyrrk', 'kwkrrrrrrrrk', 'kwkrrrrrrrrk', 'kwkrrrrrrrrk', 'kwkkkkkkkkkk', '.kkkkkkkkkk.'],
  house: ['......kk......', '.....krrk.....', '....krrrrk....', '...krrrrrrk...', '..krrrrrrrrk..', '.krrrrrrrrrrk.', 'kkkkkkkkkkkkkk',
    '.kwwwwwwwwwwk.', '.kwllwwwwoowk.', '.kwllwwwwoowk.', '.kwwwwwwwoowk.', '.kwwwwwwwoowk.', '.kkkkkkkkkkkk.'],
  lock: ['..kkkkkk..', '.kgkkkkgk.', '.kgk..kgk.', '.kgk..kgk.', 'kkkkkkkkkk', 'kyyyyyyyyk', 'kyyykkyyyk', 'kyyykkyyyk', 'kyyyyyyyyk', 'kuuuuuuuuk', 'kkkkkkkkkk'],
  key: ['.kkkk.......', 'kyyyykkkkkkk', 'kykkyyyyyyyk', 'kyyyykkykkyk', '.kkkk..kk.k.'],
  cert: ['kkkkkkkkkkkkkk', 'kwwwwwwwwwwwwk', 'kwddddddddwwwk', 'kwwwwwwwwwwwwk', 'kwddddddwwwwwk', 'kwwwwwwwwwwwwk', 'kwddddwwwwwwwk',
    'kwwwwwwwwrrrwk', 'kwwwwwwwwryrwk', 'kwwwwwwwwrrrwk', 'kwwwwwwwwrwrwk', 'kkkkkkkkkkkkkk'],
  doc: ['kkkkkkk...', 'kwwwwwkk..', 'kwwwwwkwk.', 'kwwwwwkkkk', 'kwwwwwwwwk', 'kwPPPPPPwk', 'kwwwwwwwwk', 'kwPPPPwwwk', 'kwwwwwwwwk', 'kwPPPPPwwk', 'kwwwwwwwwk', 'kkkkkkkkkk'],
  phone: ['.kkkkkk.', 'kddddddk', 'kdlllldk', 'kdlcclldk'.slice(0, 8), 'kdlllldk', 'kdlllldk', 'kdlllldk', 'kdlllldk', 'kdlllldk', 'kddddddk', 'kddwwddk', 'kddddddk', '.kkkkkk.'],
  packet: ['kkkkkkkk', 'kPPPPPPk', 'kPwwwwPk', 'kPPPPPPk', 'kPwwPPPk', 'kkkkkkkk'],
  router: ['.k........k.', '.k........k.', 'kkkkkkkkkkkk', 'kbbbbbbbbbbk', 'kbGbGbYbbbbk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk', '.k........k.'],
  check: ['.......kk', '......kGk', '.....kGk.', 'kk..kGk..', 'kGkkGk...', '.kGGk....', '..kk.....'],
  cross: ['kk...kk', 'krk.krk', '.krkrk.', '..krk..', '.krkrk.', 'krk.krk', 'kk...kk'],
  photo: ['kkkkkkkkkkkk', 'kllllllllllk', 'kllllllwwllk', 'kllllllwwllk', 'kllLlllllllk', 'klLLLllulllk', 'kLLLLLuuullk', 'kuuuuuuuuuuk', 'kuuuuuuuuuuk', 'kkkkkkkkkkkk'],
  cloud: ['......kkkk......', '....kkwwwwkk....', '...kwwwwwwwwkkk.', '.kkwwwwwwwwwwwwk', 'kwwwwwwwwwwwwwwk', 'kwwwwwwwwwwwwwwk', 'kggwwwwwwwwwwggk', '.kkkkkkkkkkkkkk.'],
  video: ['kkkkkkkkkk....', 'kddddddddk..kk', 'kdrdddddddkkdk', 'kddddddddddddk', 'kddddddddddddk', 'kdddddddddkkdk', 'kddddddddk..kk', 'kkkkkkkkkk....'],
  game: ['..kkkkkkkkkk..', '.kddddddddddk.', 'kddwdddddddrdk', 'kdwwwdddddrdrk', 'kddwdddddddrdk', 'kddddkkkkddddk', '.kddk....kddk.', '..kk......kk..'],
  hourglass: ['kkkkkkkk', 'kyyyyyyk', '.kyyyyk.', '..kyyk..', '..kwwk..', '.kwyywk.', 'kyyyyyyk', 'kkkkkkkk'],
};
// 控制列小圖示（像素格、跟著字色）：符號字元在 Windows 會變彩色 emoji，不用
const ICO = { play: ['k......', 'kkk....', 'kkkkk..', 'kkkkkkk', 'kkkkk..', 'kkk....', 'k......'], pause: ['kk.kk', 'kk.kk', 'kk.kk', 'kk.kk', 'kk.kk', 'kk.kk', 'kk.kk'],
  prev: ['k....k', 'k...kk', 'k..kkk', 'k.kkkk', 'k..kkk', 'k...kk', 'k....k'], next: ['k....k', 'kk...k', 'kkk..k', 'kkkk.k', 'kkk..k', 'kk...k', 'k....k'] };
const ico = (n) => { const r = ICO[n]; let o = ''; r.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'k') o += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  return `<svg class="xp-ico" width="${r[0].length * 2}" height="14" viewBox="0 0 ${r[0].length} 7" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${o}</svg>`; };
export function px(name, s = 6, P = PAL.c) {
  const rows = SPR[name], w = Math.max(...rows.map((r) => r.length)); let o = '';
  rows.forEach((row, y) => { for (let x = 0; x < row.length;) { const ch = row[x]; if (!PAL[ch] && ch !== 'P') { x++; continue; }
    let e = x; while (row[e + 1] === ch) e++;
    o += `<rect x="${x}" y="${y}" width="${e - x + 1}" height="1" fill="${ch === 'P' ? P : PAL[ch]}"${ch === 'G' || ch === 'Y' ? ' class="xp-led"' : ''}/>`; x = e + 1; } });
  return `<svg class="px" width="${w * s}" height="${rows.length * s}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${o}</svg>`;
}

/* ---------- 音效：Web Audio 即時合成（啵、咻、叮、咚），音量低 ---------- */
// 原圖朝左的講師立繪翻成朝右（講師站左邊）；ponytail: 跟 stage.js 的 FLIP 同一份清單，新增講師兩邊都要加
const FLIP = new Set(['capital', 'claude', 'disclose', 'forest', 'net', 'plain']);
// 影片聲音偏好（首頁「設定」與播放器按鈕共用，存在這台裝置）
const AK = 'ipas-xp-audio', AP = (() => { try { return { voice: false, sfx: false, ...JSON.parse(localStorage.getItem(AK)) }; } catch { return { voice: false, sfx: false }; } })();
const saveAP = () => { try { localStorage.setItem(AK, JSON.stringify(AP)); } catch {} };
const SFX = { ctx: null, on: AP.sfx, live: () => false,
  init() { try { this.ctx ||= new AudioContext(); this.ctx.resume?.(); } catch { } },
  tone(f1, f2, dur, type = 'sine', vol = .03) {
    if (!this.on || !this.ctx || !this.live()) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  pop() { this.tone(560, 900, .09, 'sine', .028); },
  ding() { this.tone(1320, 1300, .35, 'triangle', .03); this.tone(1980, 1960, .25, 'sine', .015); },
  thud() { this.tone(170, 60, .22, 'triangle', .08); },
  whoosh() {
    if (!this.on || !this.ctx || !this.live()) return;
    const c = this.ctx, t = c.currentTime, n = c.createBuffer(1, c.sampleRate * .3 | 0, c.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = n; f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(2200, t + .26); g.gain.value = .03; s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
};

/* ---------- 字幕：超過 30 字從最靠近中間的標點斷（斷完還太長再斷），術語不斷行 ---------- */
const LEN = (t) => t.replace(/[〔〕]/g, '').length;
export function wrapSub(t) {
  if (LEN(t) <= 30) return t;
  const mid = LEN(t) / 2; let best = null, n = 0;
  for (let i = 0; i < t.length - 1; i++) { if ('〔〕'.includes(t[i])) continue; n++;
    if ('，、；：。？！'.includes(t[i]) && !'」』'.includes(t[i + 1]) && (!best || Math.abs(n - mid) < Math.abs(best[1] - mid))) best = [i, n]; }
  return best ? wrapSub(t.slice(0, best[0] + 1)) + '\n' + wrapSub(t.slice(best[0] + 1)) : t;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 每一個 Latin 詞（www.example.com、203.0.113.10、GET /news）也不准拆
// 先包英數詞、再把〔〕換成 <em>：順序反過來會把 <em> 標籤裡的 em 也包進去（2026-12-07 自查：字幕露出「<em>」）
export const subHTML = (t) => wrapSub(t).split('\n').map((s) => `<span class="xp-ln">${esc(s).replace(/(?<![&\w])[A-Za-z0-9][\w.\-/:]*(?: \/[\w.]+| OK)?/g, (m) => `<b class="nw">${m}</b>`).replace(/〔(.+?)〕/g, '<em>$1</em>')}</span>`).join('');

let CUR = null; // 同一時間只開一支
export async function openExplainer(id, { from } = {}) {
  if (CUR) return;
  CUR = 1;
  try {
    if (!document.querySelector('link[data-xp]')) await new Promise((res) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('explainer.css' + VER, HERE); l.dataset.xp = 1; l.onload = l.onerror = res; document.head.append(l); });
    const [{ default: N }, { default: make }] = await Promise.all([import(new URL(`${id}_旁白.js${VER}`, XDIR)), import(new URL(`${id}.js${VER}`, XDIR))]);
    CUR = player(N, make, from);
  } catch (e) { CUR = null; throw e; }
}

function player(N, make, from) {
  const layer = document.createElement('div');
  layer.className = 'xp-layer'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-label', '講解影片：' + N.title);
  const total = N.scenes.reduce((s, sc) => s + sc.lines.reduce((a, l) => a + l.d + .25, .75), 0);
  const ART = new URL('assets/stage/', HERE);
  layer.innerHTML = `<div class="xp-box">
    <div class="xp-top"><b class="xp-ttl">講解影片｜${esc(N.title)}</b><button class="pbtn-s xp-x" data-k="close" aria-label="關閉講解影片">關閉</button></div>
    <div class="xp-stagebox">
      <div class="xp-screen">
        <div class="xp-V"><div class="xp-bg" style="background-image:url('${ART}scene-${N.region}-wall.webp')"></div><div class="xp-bg xp-wb" style="background-image:url('${ART}scene-${N.region}.webp')"></div><div class="xp-cam"></div>
          <div class="xp-hosts">${['npc', 'me'].map((w) => `<div class="xp-host ${w}${w === 'npc' && FLIP.has(N.region) ? ' flip' : ''}" data-who="${w}"><img src="${ART}${w === 'npc' ? 'npc-' + N.region : 'me'}.webp" alt="" width="104" height="113"><span>${esc(N[w])}</span></div>`).join('')}</div>
          <div class="xp-ov"></div></div>
        <div class="xp-start"><p class="xp-kicker">協定燈塔島・講解影片</p><h2>${esc(N.title)}</h2><p>約 ${Math.max(1, Math.round(total / 60))} 分鐘・${N.scenes.length} 幕・中文配音＋字幕</p><button class="pbtn" data-k="go">${ico('play')} 開始播放</button></div>
      </div>
      <div class="xp-sub" aria-live="polite"></div>
    </div>
    <div class="xp-bar">
      <button class="pbtn-s" data-k="pp" aria-label="播放">${ico('play')}</button>
      <button class="pbtn-s" data-k="prev" aria-label="上一幕">${ico('prev')}<span class="xp-w"> 上一幕</span></button>
      <button class="pbtn-s" data-k="next" aria-label="下一幕"><span class="xp-w">下一幕 </span>${ico('next')}</button>
      <button class="pbtn-s" data-k="spd" aria-label="播放速度">1×</button>
      <button class="pbtn-s" data-k="snd" aria-pressed="${SFX.on}">音效 ${SFX.on ? '開' : '關'}</button>
      <button class="pbtn-s" data-k="voc" aria-pressed="${AP.voice}">配音 ${AP.voice ? '開' : '關'}</button>
      <div class="xp-chap">${N.scenes.map((s, i) => `<button title="${i + 1}. ${esc(s.title)}" aria-label="跳到第 ${i + 1} 幕：${esc(s.title)}"></button>`).join('')}</div>
      <span class="xp-now"></span>
    </div></div>`;
  document.body.append(layer);
  const q = (s) => layer.querySelector(s), B = (k) => q(`[data-k="${k}"]`);
  const V = q('.xp-V'), CAM = q('.xp-cam'), OV = q('.xp-ov'), SUB = q('.xp-sub'), box = q('.xp-box'), scr = q('.xp-screen');
  const prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  let si = 0, token = 0, playing = false, audio = null, speed = 1, voice = AP.voice, termEl = null, camAt = 'none', ended = false;
  SFX.live = () => playing;

  /* 工具箱（畫面檔拿去用） */
  const A = (e, kf, o) => { const a = e.animate(kf, { duration: 500, easing: EASE, fill: 'both', ...o }); a.playbackRate = speed; if (!playing) a.pause(); return a; };
  const wait = (ms) => { const a = CAM.animate({ opacity: [1, 1] }, { duration: Math.max(0, ms) }); a.playbackRate = speed; if (!playing) a.pause(); return a.finished.then(() => true, () => false); };
  const later = (ms, fn) => wait(ms).then((ok) => ok && fn());
  // el：座標是中心點、畫布座標（1280×720）；cls 含 amb＝背景裝飾，不算進重疊檢查
  function el(html, x, y, cls = '', layerEl = CAM) { const d = document.createElement('div'); d.className = 'o ' + cls; d.innerHTML = html; d.style.left = x + 'px'; d.style.top = y + 'px'; layerEl.append(d); return d; }
  function pop(e, delay = 0) { A(e, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { delay }); later(delay, () => SFX.pop()); return e; }
  const hide = (e) => { A(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 }); return e; };
  const out = (e, delay = 0) => A(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { delay, duration: 350 });
  function move(e, x, y, dur = 800, delay = 0) { const a = A(e, [{ left: e.style.left, top: e.style.top }, { left: x + 'px', top: y + 'px' }], { duration: dur, delay, easing: 'cubic-bezier(.45,0,.2,1)' }); e.style.left = x + 'px'; e.style.top = y + 'px'; return a.finished.then(() => true, () => false); }
  function pos(e) { const r = e.getBoundingClientRect(), f = CAM.getBoundingClientRect(), s = f.width / W; return [(r.left + r.width / 2 - f.left) / s, (r.top + r.height / 2 - f.top) / s]; }
  // 從 a 飛到 b，到了就消失再呼叫 done（飛行中的東西不算進重疊檢查）
  function fly(a, b, html, cls = '', dur = 800, delay = 0, done) {
    const [x1, y1] = Array.isArray(a) ? a : pos(a), [x2, y2] = Array.isArray(b) ? b : pos(b), f = el(html, x1, y1, 'fly ' + cls);
    A(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay }); later(delay, () => SFX.whoosh());
    return move(f, x2, y2, dur, delay + 120).then((ok) => { if (!ok || !f.isConnected) return false; f.remove(); done && done(); return true; });
  }
  function term(name) { const d = N.terms?.[name]; if (!d) return; termEl && termEl.remove();
    termEl = el(`<div class="xp-term"><b>${esc(name)}</b><span>${esc(d)}</span></div>`, W / 2, 70, '', OV);
    A(termEl, [{ transform: 'translateY(-90px)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 550 }); SFX.ding(); }
  function stamp(html, x, y, delay = 0, good = false) { const s = el(`<div class="xp-stamp${good ? ' good' : ''}">${html}</div>`, x, y);
    A(s, [{ transform: 'scale(2)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .75 }, { transform: 'scale(1)', opacity: 1 }], { delay, duration: 420 }); later(delay + 300, () => SFX.thud()); return s; }
  // 鏡頭：把 (x, y) 拉到畫面中央、放大 z 倍；z=1 拉回
  function cam(x, y, z, dur = 900) { const to = z === 1 ? 'translate(0px, 0px) scale(1)' : `translate(${W / 2 - x * z}px, ${H / 2 - y * z}px) scale(${z})`;
    A(CAM, [{ transform: camAt === 'none' ? 'translate(0px, 0px) scale(1)' : camAt }, { transform: to }], { duration: dur, easing: 'cubic-bezier(.45,0,.2,1)' }); camAt = z === 1 ? 'none' : to; }
  // 連線：量 a 右緣到 b 左緣，兩邊各留 16px，不寫死寬度
  function link(a, b, y, cls = '') { const ax = parseFloat(a.style.left) + a.offsetWidth / 2, bx = parseFloat(b.style.left) - b.offsetWidth / 2, w = Math.max(40, bx - ax - 32);
    const p = el(`<div class="xp-link ${cls}" style="width:${w}px"></div>`, (ax + bx) / 2, y); p.x1 = ax + 16; p.x2 = bx - 16; p.cx = (ax + bx) / 2; p.cy = y; return p; }
  // 線上一直流動的小封包（背景裝飾）：dir 1 往右、-1 往左
  function stream(p, html, dir = 1, n = 3, dur = 2400) { return Array.from({ length: n }, (_, i) => { const e = el(html, dir > 0 ? p.x1 : p.x2, p.cy, 'amb');
    A(e, [{ left: (dir > 0 ? p.x1 : p.x2) + 'px', opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .88 }, { left: (dir > 0 ? p.x2 : p.x1) + 'px', opacity: 0 }], { duration: dur, delay: i * dur / n, iterations: Infinity, easing: 'linear', fill: 'none' }); return e; }); }
  const fig = (sprite, label = '', cls = '') => `<div class="xp-fig ${cls}">${sprite}${label ? `<span class="xp-lab">${label}</span>` : ''}</div>`;
  const tag = (t, cls = '') => `<div class="xp-tag ${cls}">${t}</div>`;
  const bub = (t, cls = '') => `<div class="xp-bub ${cls}">${t}</div>`;
  const kit = { W, H, V, CAM, OV, A, wait, later, el, pop, hide, out, move, pos, fly, term, stamp, cam, link, stream, px, fig, tag, bub, esc, SFX, PAL };
  const S = make(kit);

  /* 播放引擎 */
  function hostOn(who) { layer.querySelectorAll('.xp-host').forEach((h) => h.classList.toggle('on', h.dataset.who === who)); }
  function say(line) {
    return new Promise((res) => {
      const who = line.who || 'npc'; // 講者小頭像：手機橫拿主持人藏起來時才顯示（CSS），看得出誰在講
      SUB.innerHTML = `<i class="xp-face${who === 'npc' && FLIP.has(N.region) ? ' flip' : ''}" title="${esc(N[who])}"><img src="${ART}${who === 'npc' ? 'npc-' + N.region : 'me'}.webp" alt="${esc(N[who])}"></i><span class="xp-st">${subHTML(line.t)}</span>`; hostOn(who);
      // 術語出場：唸到那個詞的時候，名詞卡滑下＋叮（字幕裡同時換色）
      const plain = line.t.replace(/[〔〕]/g, ''); let m; const re = /〔(.+?)〕/g;
      while ((m = re.exec(line.t))) { const at = plain.indexOf(m[1]), nm = m[1]; later(Math.max(0, line.d * 1000 * at / plain.length - 200), () => term(nm)); }
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      const byClock = () => wait(line.d * 1000).then(fin);
      audio = new Audio(new URL(line.a, XDIR)); audio.playbackRate = speed; audio.muted = !voice;
      audio.onended = fin; audio.onerror = byClock;
      if (playing) audio.play().catch(byClock);
    });
  }
  function stopAudio() { if (audio) { audio.onended = audio.onerror = null; audio.pause(); audio = null; } }
  const anims = () => [...CAM.getAnimations({ subtree: true }), ...OV.getAnimations({ subtree: true }), ...q('.xp-hosts').getAnimations({ subtree: true })];
  async function scene(i) {
    const t = ++token, sc = N.scenes[i], def = S[sc.id] || { cues: [] }, c = {};
    stopAudio(); anims().forEach((a) => a.cancel()); CAM.innerHTML = ''; OV.innerHTML = ''; termEl = null; camAt = 'none'; SUB.innerHTML = ''; ended = false;
    si = i; ui(); V.classList.toggle('wb', !!def.board); def.build && def.build(c);
    setPlaying(true);
    A(CAM, [{ opacity: 0, translate: '0 28px' }, { opacity: 1, translate: '0 0' }], { duration: 400, fill: 'none' });
    if (!(await wait(150)) || t !== token) return;
    for (let k = 0; k < sc.lines.length; k++) {
      if (t !== token) return;
      def.cues[k] && def.cues[k](c);
      await say(sc.lines[k]);
      if (t !== token || !(await wait(250)) || t !== token) return;
    }
    if (def.ask) { const r = await def.ask(c); if (t !== token) return; await say(sc.answers[r]); if (t !== token) return; }
    if (!(await wait(600)) || t !== token) return;
    if (i < N.scenes.length - 1) { A(CAM, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }); if (!(await wait(300)) || t !== token) return; scene(i + 1); }
    else { setPlaying(false); ended = true; B('pp').textContent = '重看'; B('pp').setAttribute('aria-label', '從頭重看'); hostOn(''); }
  }
  function setPlaying(on) {
    playing = on; B('pp').innerHTML = ico(on ? 'pause' : 'play'); B('pp').setAttribute('aria-label', on ? '暫停' : '播放');
    for (const a of V.getAnimations({ subtree: true })) { if (on) { if (a.playState === 'paused') a.play(); } else if (a.playState === 'running') a.pause(); }
    if (audio) on ? audio.play().catch(() => {}) : audio.pause();
  }
  function ui() {
    [...q('.xp-chap').children].forEach((b, k) => { b.className = k < si ? 'done' : k === si ? 'cur' : ''; b.toggleAttribute('aria-current', k === si); });
    q('.xp-now').innerHTML = `${si + 1}／${N.scenes.length}・<b>${esc(N.scenes[si].title)}</b>`;
    B('prev').disabled = si === 0; B('next').disabled = si === N.scenes.length - 1;
  }

  /* 控制 */
  const begin = (i) => { SFX.init(); q('.xp-start')?.remove(); scene(i); };
  const act = {
    go: () => begin(0),
    pp: () => { if (q('.xp-start')) return begin(0); if (ended) return scene(0); setPlaying(!playing); },
    prev: () => si > 0 && begin(si - 1),
    next: () => si < N.scenes.length - 1 && begin(si + 1),
    spd: () => { speed = { 1: 1.25, 1.25: 1.5, 1.5: 1 }[speed]; B('spd').textContent = speed + '×'; V.getAnimations({ subtree: true }).forEach((a) => (a.playbackRate = speed)); if (audio) audio.playbackRate = speed; },
    snd: () => { SFX.on = AP.sfx = !SFX.on; saveAP(); B('snd').textContent = SFX.on ? '音效 開' : '音效 關'; B('snd').setAttribute('aria-pressed', SFX.on); },
    voc: () => { voice = AP.voice = !voice; saveAP(); B('voc').textContent = voice ? '配音 開' : '配音 關'; B('voc').setAttribute('aria-pressed', voice); if (audio) audio.muted = !voice; },
    close,
  };
  layer.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && act[b.dataset.k]) act[b.dataset.k](); });
  q('.xp-chap').onclick = (e) => { const b = e.target.closest('button'); if (b) begin([...q('.xp-chap').children].indexOf(b)); };
  const key = (e) => { // 影片開著時鍵盤只給影片（課程卡的對話也聽空白鍵／Enter）
    if (e.key !== 'Tab') e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === ' ' && !e.target.closest?.('.xp-opt, [data-k="close"]')) { e.preventDefault(); act.pp(); } // 焦點在控制列按鈕上也照樣暫停，不觸發那顆鈕
    else if (e.key === 'ArrowRight' && !q('.xp-start')) { e.preventDefault(); act.next(); }
    else if (e.key === 'ArrowLeft' && !q('.xp-start')) { e.preventDefault(); act.prev(); }
  };
  addEventListener('keydown', key, true);
  // 版面：畫布 1280×720 等比縮放到放得下的最大 16:9（扣掉標題列、控制列；手機直拿時字幕在畫面下方，也要扣）
  const fit = () => {
    const vw = document.documentElement.clientWidth, vh = innerHeight, below = getComputedStyle(SUB).position !== 'absolute';
    for (let pass = 0; pass < 2; pass++) {
      const chrome = q('.xp-top').offsetHeight + q('.xp-bar').offsetHeight + (below ? SUB.offsetHeight : 0) + 28;
      box.style.width = Math.max(240, Math.floor(Math.min(vw - 16, (vh - chrome) * 16 / 9, 1760))) + 'px';
    }
    V.style.transform = `scale(${scr.clientWidth / W})`;
  };
  const ro = new ResizeObserver(fit); ro.observe(layer); fit(); ui(); B('go').focus();
  function close() {
    token++; stopAudio(); V.getAnimations({ subtree: true }).forEach((a) => a.cancel()); ro.disconnect();
    removeEventListener('keydown', key, true); layer.remove(); document.documentElement.style.overflow = prevOverflow; CUR = null; from?.focus?.();
  }
  // 給量測腳本用（Playwright）：void __xp.scene(n)
  window.__xp = { scene: (i) => begin(i), get si() { return si; }, get playing() { return playing; }, get ended() { return ended; }, N, V, CAM, OV, SUB, setSpeed: (s) => { while (speed !== s) act.spd(); }, close };
  return true;
}
