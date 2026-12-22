// 對話小劇場（2026-12-03 美術全面換，照美術升級樣張第 2 版）：
// 每區一張現代、跟主題直接相關的場景（assets/stage/scene-<區>.webp，480×270 像素格存 2 倍），講師與見習生大張半身立繪（npc-<區>.webp、me.webp），
// 場景中間的白板由程式畫：每句台詞第三格的畫面指令畫成白板示意（道具圖示、流程箭頭、看板數字、長條圖、天平、✔✘？）；
// 有手做示意的課（board-demos.js，以第一句台詞對應）改畫那一課專屬的動畫。素材由 06_設計稿/美術升級樣張/process3.py 產生。
//
// 台詞格式 ["npc"|"me", "台詞", "畫面指令"]，第三格可省略（沿用上一句的畫面）。畫面指令是空白分隔的 token：
//   🏭  🌳☀️         一個或一串 emoji：道具排一排，依序彈出
//   🏭>💨>🌍         用 > 串起來：流程，道具之間畫箭頭、小點沿箭頭流動
//   n=1,270 公噸     白板上的大字；開頭是數字會從 0 數上去
//   bar=1000,270     長條圖（最多 5 根，依序長出來）；道具數＝長條數時道具放在長條頂端
//   tilt=-1|0|1      天平：-1 左重、0 平衡、1 右重
//   up=💨  down=💧   從中間往上飄／往下掉的道具
//   ok  no  ?        白板右上角打 ✔／✘／？
//   t=TLS_交握        指定白板標題（底線代表空白）；不給就自動挑這句的重點詞。整格只有 t= 時沿用上一句的畫面、只換標題
//   clear            清空白板
import { DEMOS } from './board-demos.js';
const T = 16;
/* <sprites> 道具圖示表 assets/pixel/props.png（16×16 一格、每列 16 格），由 06_設計稿/舞台美術/build_stage.py 產生，別手改 */
const PROPS = {'🎯': 0, '🌳': 1, '🌲': 2, '🧪': 3, '🐄': 4, '🪨': 5, '🔑': 6, '🍄': 7, '🌻': 8, '🌽': 9, '🥕': 10, '🐔': 11, '🐑': 12, '🧱': 13, '🪓': 14, '⛏️': 15, '🔨': 16, '🏹': 17, '🗝️': 18, '💣': 19, '🍅': 20, '🌾': 21, '🪵': 22, '🗡️': 23, '⚔️': 24, '💀': 25, '🪧': 26, '🍯': 27, '🛢': 28, '🌱': 29, '🪙': 30, '📜': 31, '🏭': 32, '💰': 33, '❓': 34, '⚡': 35, '☀️': 36, '🌍': 37, '🌐': 38, '🏛️': 39, '🏦': 40, '🌬️': 41, '💨': 42, '📈': 43, '📉': 44, '📊': 45, '🛡️': 46, '📰': 47, '💸': 48, '🚢': 49, '⚖️': 50, '📦': 51, '📅': 52, '🌊': 53, '⛽': 54, '🛢️': 55, '🕐': 56, '✅': 57, '❌': 58, '✖️': 59, '➕': 60, '📋': 61, '🌡️': 62, '🧺': 63, '🤝': 64, '👷': 65, '🏢': 66, '🌙': 67, '☢️': 68, '🔥': 69, '🏠': 70, '🔬': 71, '🔋': 72, '🚩': 73, '⚠️': 74, '🔄': 75, '🔁': 76, '🤖': 77, '🔍': 78, '🔎': 79, '📝': 80, '🔧': 81, '📏': 82, '🔢': 83, '🧠': 84, '📄': 85, '🏷️': 86, '🧩': 87, '💬': 88, '🔒': 89, '📚': 90, '✂️': 91, '📍': 92, '🔌': 93, '⏳': 94, '🔗': 95, '🖼️': 96, '👀': 97, '👤': 98, '👥': 99, '📷': 100, '🧮': 101, '✍️': 102, '🔤': 103, '⏱️': 104, '🗑️': 105, '💻': 106, '🖥️': 107, '🧾': 108, '🛒': 109, '💧': 110, '📐': 111, '🎲': 112, '🚀': 113, '💳': 114, '🕳️': 115, '➡️': 116, '🗺️': 117, '⚙️': 118, '📖': 119, '🔲': 120, '🔀': 121, '💾': 122, '🗂️': 123, '❄️': 124, '📥': 125, '🚪': 126, '🏆': 127, '🔐': 128, '📘': 129, '🧊': 130, '🍵': 131, '🎭': 132, '🚫': 133, '🆚': 134, '🧭': 135, '➗': 136, '⏰': 137, '🐢': 138, '☁️': 139, '📱': 140, '🐱': 141, '🌀': 142, '📁': 143, '💡': 144, '📣': 145, '🏗️': 146, '🗄️': 147, '📡': 148, '🛠️': 149, '➖': 150, '🏥': 151, '🧹': 152, '🗜️': 153, '🙈': 154, '🎓': 155, '🎫': 156, '🏅': 157, '📑': 158, '🌏': 159, '🔮': 160, '🪟': 161, '🧑': 162, '🧑‍💼': 163, '🆕': 164, '🔓': 165, '🎨': 166, '📤': 167, '🔔': 168, '🎬': 169, '🌫️': 170, '+': 171, '🌿': 172};
/* </sprites> */
// 各區場景裡白板的中心 x（480×270 格；白板一律 160×99、上緣 y=59，蓋在原圖白板上）
const BOARD_X = { plain: 265, forest: 245, valley: 240, fort: 239, mount: 242, sea: 242, capital: 241, claude: 258, net: 238,
  climate: 244, disclose: 243, inventory: 241, footprint: 264, energy: 219, renew: 241, carbon: 244,
  xianqin: 250, qinhan: 243, weijin: 241, suitang: 244, song: 241, yuan: 246, ming: 233, qing: 242 };
const FLIP = new Set(['capital', 'claude', 'disclose', 'forest', 'net', 'plain', 'qinhan', 'xianqin', 'suitang', 'song', 'yuan', 'ming']); // 原圖朝左的講師立繪，翻成朝右（講師站左邊）
const ART = new URL('./assets/stage/', import.meta.url), PIX = new URL('./assets/pixel/', import.meta.url);
const BW = 160, BH = 99, SW = 480, SH = 270;
const INK = '#26305a', BLU = '#3d5a99', TEAL = '#14837f', RED = '#c0392b', AMB = '#d98a1a', GRY = '#9aa3bd', LG = '#d3d9e8', GRN = '#3f8f5c';
let SHEET = null;
const ok = (i) => i && i.complete && i.naturalWidth > 0;
const EMO = new Map();
// 像素小國旗：Windows 沒有國旗 emoji，28×18 的簡化旗樣縮成 14×9 插在旗桿上
const FLAGS = {
  TW: ['#d6303d', (f) => { f('#2a4fa8', 0, 0, 14, 9); f('#fff', 5, 3, 4, 3); f('#fff', 6, 2, 2, 5); }],
  JP: ['#f6f2ea', (f, c) => { c('#d6303d', 14, 9, 5); }],
  DE: ['#111', (f) => { f('#d6303d', 0, 6, 28, 6); f('#f2c22e', 0, 12, 28, 6); }],
  BR: ['#2f9a4a', (f, c) => { f('#f2c22e', 8, 4, 12, 2); f('#f2c22e', 4, 6, 20, 6); f('#f2c22e', 8, 12, 12, 2); c('#2a4fa8', 14, 9, 4); }],
  AU: ['#1d3a8a', (f) => { f('#fff', 0, 4, 14, 2); f('#fff', 6, 0, 2, 10); f('#d6303d', 0, 4, 14, 2); f('#fff', 8, 12, 2, 2); f('#fff', 20, 6, 2, 2); f('#fff', 22, 12, 2, 2); }],
  TR: ['#d6303d', (f, c) => { c('#fff', 11, 9, 5); c('#d6303d', 13, 9, 4); f('#fff', 18, 8, 2, 2); }],
  AE: ['#fff', (f) => { f('#2f9a4a', 6, 0, 22, 6); f('#111', 6, 12, 22, 6); f('#d6303d', 0, 0, 6, 18); }],
  AZ: ['#2a4fa8', (f) => { f('#d6303d', 0, 6, 28, 6); f('#2f9a4a', 0, 12, 28, 6); f('#fff', 12, 8, 4, 2); }],
  EG: ['#d6303d', (f) => { f('#f6f2ea', 0, 6, 28, 6); f('#111', 0, 12, 28, 6); f('#c9a85c', 12, 8, 4, 2); }],
  EU: ['#2a4fa8', (f) => { for (let i = 0; i < 8; i++) f('#f2c22e', 14 + Math.round(6 * Math.sin(i * Math.PI / 4)) - 1, 9 - Math.round(6 * Math.cos(i * Math.PI / 4)) - 1, 2, 2); }],
  GB: ['#1d3a8a', (f) => { f('#fff', 0, 6, 28, 6); f('#fff', 10, 0, 8, 18); f('#d6303d', 0, 8, 28, 2); f('#d6303d', 12, 0, 4, 18); }],
  CN: ['#d6303d', (f) => { f('#f2c22e', 4, 4, 4, 4); f('#f2c22e', 10, 2, 2, 2); f('#f2c22e', 12, 6, 2, 2); }],
  ES: ['#c0392b', (f) => { f('#f2c22e', 0, 4, 28, 10); }],
  US: ['#f6f2ea', (f) => { for (let i = 0; i < 18; i += 4) f('#d6303d', 0, i, 28, 2); f('#1d3a8a', 0, 0, 12, 10); }],
};
function flag(x, code) {
  const F = FLAGS[code], o = document.createElement('canvas'); o.width = 28; o.height = 18; const y = o.getContext('2d');
  y.fillStyle = F ? F[0] : '#ebeff8'; y.fillRect(0, 0, 28, 18);
  if (F) F[1]((col, a, b, w, hh) => { y.fillStyle = col; y.fillRect(a, b, w, hh); }, (col, cx, cy, rr) => { y.fillStyle = col; y.beginPath(); y.arc(cx, cy, rr, 0, 7); y.fill(); });
  x.fillStyle = INK; x.fillRect(1, 1, 3, 15); x.fillRect(3, 2, 13, 11);
  x.imageSmoothingEnabled = false; x.drawImage(o, 0, 0, 28, 18, 3, 3, 12, 9);
  if (!F) { x.fillStyle = INK; x.font = '9px monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(code, 9, 8); crisp(x, 16, 16); }
}
function crisp(x, w, h) { // emoji 半透明邊切成全有或全無，放大後才不會糊
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] >= 110 ? 255 : 0;
  x.putImageData(d, 0, 0);
}
function emoji(e) { // 圖示表沒有的道具：emoji 畫成 16×16 小圖
  if (EMO.has(e)) return EMO.get(e);
  const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d');
  const cp = [...e].map((ch) => ch.codePointAt(0));
  if (cp.length === 2 && cp.every((v) => v >= 0x1F1E6 && v <= 0x1F1FF)) flag(x, cp.map((v) => String.fromCharCode(v - 0x1F1E6 + 65)).join(''));
  else { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '14px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.fillText(e, 8, 9); crisp(x, T, T); }
  EMO.set(e, c); return c;
}
const splitEmoji = (s) => [...new Intl.Segmenter('zh', { granularity: 'grapheme' }).segment(s)].map((g) => g.segment).filter((g) => g.trim());
function parse(fx) {
  const S = { items: [], flow: false, n: null, bar: null, tilt: null, up: null, down: null, mark: null, t: null };
  for (const t of String(fx || '').split(/\s+/).filter(Boolean)) {
    const m = /^(n|bar|tilt|up|down|t)=(.*)$/.exec(t);
    if (m) { const [, k, v] = m; S[k] = k === 'bar' ? v.split(',').map(Number).filter(Number.isFinite).slice(0, 5) : k === 'tilt' ? Math.sign(+v || 0) : v; }
    else if (t === 'ok' || t === 'no' || t === '?') S.mark = t;
    else if (t === 'clear') Object.assign(S, { items: [] });
    else if (t.includes('>')) { S.flow = true; S.items.push(...t.split('>').filter(Boolean).map((x) => splitEmoji(x)[0])); }
    else S.items.push(...splitEmoji(t));
  }
  if (S.n) S.n = S.n.replace(/_/g, ' '); // n=、t= 用底線代表空白
  if (S.t) S.t = S.t.replace(/_/g, ' ');
  return S;
}
export const FX_RE = /^(n|bar|tilt|up|down|t)=|^(ok|no|\?|clear)$/;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
// 白板標題的重點詞：這句台詞提到的本課名詞（照出現順序，放得下幾個放幾個）→「」裡的短詞 → 上一句的標題 → 這段 goal 的第一個短句
// 名詞「人工智慧（AI）」拆成「人工智慧」「AI」各自比對；長詞優先，已被長詞蓋住的位置不再算短詞
// 寬度以中文字計（英數、空白算半格）：標題最多 HEAD_MAX 格，超過就整個詞不放，不切半個詞（驗收第 1 輪：「負責任 AI 六原則出自 M」）
export const headWidth = (s) => [...String(s)].reduce((w, c) => w + (/[\x20-\x7e]/.test(c) ? 0.55 : 1), 0);
export const HEAD_MAX = 13;
const fits = (s) => s && headWidth(s) <= HEAD_MAX;
function termFinder(terms) {
  const T = [...new Set((terms || []).flatMap((t) => String(t).split(/[（）()／/、]/)).map((s) => s.trim()).filter((s) => s.length >= 2 && s.length <= 14))].sort((a, b) => b.length - a.length);
  return (text) => {
    const lo = String(text).toLowerCase(), hit = [];
    for (const t of T) { const k = lo.indexOf(t.toLowerCase()); if (k < 0 || hit.some(([a, b]) => k < b && k + t.length > a) || hit.some(([, , s]) => s.toLowerCase() === t.toLowerCase())) continue; hit.push([k, k + t.length, t]); }
    let out = '';
    for (const [, , t] of hit.sort((a, b) => a[0] - b[0]).slice(0, 3)) { const n = out ? out + '・' + t : t; if (fits(n)) out = n; else if (out) break; }
    if (out) return out;
    const q = /「([^」]{2,12})」/.exec(text); return q && fits(q[1]) ? q[1] : '';
  };
}
const goalHead = (g) => { const s = String(g || '').replace(/^(解說|說明|講解|介紹|釐清|帶出|點出|講清楚|讓學員(知道|理解)?)\s*/, '').split(/[，。；：:、（]/)[0].trim(); return fits(s) ? s : ''; };
// 整段台詞每句的白板狀態（畫面指令沿用上一句）與標題；stage 與 tools/scan-board-heads.mjs 共用
export function boardPlan(lines, goal = '', terms = []) {
  const find = termFinder(terms); let sc = parse(''), last = '';
  return lines.map(([, text, fx]) => {
    if (fx != null && fx !== '') { const p = parse(fx); sc = /^\s*(t=\S+\s*)+$/.test(fx) ? { ...sc, t: p.t } : p; }
    const kw = (fits(sc.t) && sc.t) || find(text) || last || goalHead(goal); last = kw;
    return { sc, head: !sc.n && !sc.bar && sc.tilt == null && sc.items.length <= 2 ? kw : '' };
  });
}

// 線上 v124（e275d3e）對話卡的字級：卡片內容區放「標題＋整數倍放大的 16:6 舞台＋對話框（名字一行、最長一句、提示列）」，
// world.js fitCard 二分找放得下的最大卡片字級（18px～上限），對話框字＝它的 1.111 倍。這裡用隱形的 v124 樣式對話框照算一次。
// 40＝v124 卡片上下內距、16 與 0.97 同 fitCard；寬度扣回 v124 左右內距 20px，換行跟線上版一樣
function v124Font(box, card, title, name, longest) {
  const cs = getComputedStyle(card), dpr = devicePixelRatio || 1, ih = innerHeight;
  const avail = (card.clientHeight - 40 - card.firstElementChild.offsetHeight - 16) * 0.97, bw0 = box.clientWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) - 40;
  const sh = title ? Math.min(ih - 525, ih * 0.38) : Math.min(ih - 480, ih * 0.4), top = Math.round(Math.min(64, 40 * Math.max(1, Math.min(innerWidth / 1500, ih / 800))));
  const p = document.createElement('div'); p.setAttribute('aria-hidden', 'true');
  p.style.cssText = `position:absolute;left:0;top:0;width:${bw0}px;visibility:hidden;pointer-events:none`;
  p.innerHTML = (title ? `<h3 class="lk-h">${title}</h3>` : '') + `<div class="lk-bub"><div class="who">${esc(name)}</div><div class="lk-tw"><div class="lk-ghost">${longest}</div></div><div class="lk-foot"><span class="nx">▼ 點畫面任何地方、按空白鍵或 → 繼續</span></div></div>`;
  box.append(p);
  const ok = (F) => { p.style.fontSize = F + 'px'; const sw = Math.min(bw0, 44 * F, Math.max(360, sh * 2.667)); let k = Math.max(1, Math.floor((sw - 4) * dpr / 160)); if ((k + 1) * 160 <= (sw - 4) * dpr * 1.04) k++;
    return p.offsetHeight + k * 60 / dpr + 4 + 12 <= avail; };
  let lo = 18, hi = top; for (let k = 0; k < 8; k++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
  p.remove(); return Math.floor(lo);
}

// region：區域 id；lines：這段 talk 的台詞（找手做示意用）
export function makeStage(region, { lines = [], goal = '', terms = [] } = {}) {
  const PLAN = boardPlan(lines, goal, terms);
  const npcName = BOARD_X[region] ? region : 'mount', bx = BOARD_X[npcName];
  const el = document.createElement('div'); el.className = 'lk-stage';
  el.innerHTML = `<div class="st-view"><div class="st-pic" aria-hidden="true" style="--bc:${(bx / SW).toFixed(4)}">
    <div class="st-world"><div class="st-scene" style="transform-origin:${(bx / SW * 100).toFixed(2)}% 40%">
      <img class="st-bg" src="${new URL(`scene-${npcName}.webp`, ART).href}" alt="">
      <div class="st-board" style="left:${((bx - BW / 2) / SW * 100).toFixed(3)}%"><canvas width="${BW}" height="${BH}"></canvas><div class="st-lbl"></div></div>
    </div><canvas class="st-fx" width="${SW}" height="${SH}"></canvas></div>
    <div class="st-pt npc${FLIP.has(npcName) ? ' flip' : ''}"><img src="${new URL(`npc-${npcName}.webp`, ART).href}" alt=""></div>
    <div class="st-pt me"><img src="${new URL('me.webp', ART).href}" alt=""></div></div></div>`;
  const $ = (s) => el.querySelector(s), world = $('.st-world'), scene = $('.st-scene'), fxc = $('.st-fx'), lbl = $('.st-lbl'), ptN = $('.st-pt.npc'), ptM = $('.st-pt.me');
  const bd = $('.st-board canvas').getContext('2d'), fx = fxc.getContext('2d'); bd.imageSmoothingEnabled = false;
  if (!SHEET) { SHEET = new Image(); SHEET.src = new URL('props.png', PIX).href; }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 白板畫筆（160×99 像素格）----
  const R = (x, y, w, h, c) => { bd.fillStyle = c; bd.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const F = (x, y, w, h, c, t = 1) => { R(x, y, w, t, c); R(x, y + h - t, w, t, c); R(x, y, t, h, c); R(x + w - t, y, t, h, c); };
  function Ln(x0, y0, x1, y1, c, dash = 0) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0; bd.fillStyle = c;
    for (;;) { if (!dash || (n++ % (dash * 2)) < dash) bd.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  function Arrow(x0, y0, x1, y1, c) { Ln(x0, y0, x1, y1, c); const a = Math.atan2(y1 - y0, x1 - x0);
    for (const d of [2.5, -2.5]) Ln(x1, y1, x1 - 4 * Math.cos(a + d / 3.2), y1 - 4 * Math.sin(a + d / 3.2), c); }
  function Circ(cx, cy, r, c, fill) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (fill ? d <= r + 0.3 : Math.abs(d - r) < 0.6) R(cx + x, cy + y, 1, 1, c); } }
  const K = { R, F, Ln, Arrow, Circ, INK, BLU, TEAL, RED, AMB, GRY, LG };
  const icon = (e, x, y, s = 1) => { const n = PROPS[e]; x = Math.round(x); y = Math.round(y);
    if (n != null && ok(SHEET)) bd.drawImage(SHEET, (n % 16) * T, (n >> 4) * T, T, T, x, y, T * s, T * s); else bd.drawImage(emoji(e), x, y, T * s, T * s); };
  const demos = lines.length && DEMOS[lines[0][1]]?.(K);

  // ---- 通用示意：照畫面指令畫 ----
  let sc = parse(''), nEl = null, head = ''; const P = [];
  const chart = () => sc.bar && sc.bar.length > 1 && sc.bar.length === sc.items.length;
  function items(k) {
    const n = sc.items.length; if (!n || chart()) return;
    const side = sc.bar || sc.tilt != null, span = side ? 74 : 148, cx = side ? 42 : 80, cy = sc.n ? 64 : head ? 64 : 54;
    const s = n * 32 + (n - 1) * (sc.flow ? 12 : 6) <= span ? 2 : 1, sz = T * s;
    const rows = n * sz + (n - 1) * 4 > span ? 2 : 1, per = Math.ceil(n / rows);
    const gap = Math.max(2, Math.min(sc.flow ? 14 : 6, Math.floor((span - per * sz) / Math.max(1, per - 1))));
    sc.items.forEach((e, i) => {
      const r = Math.floor(i / per), j = i - r * per, cnt = Math.min(per, n - r * per), x0 = cx - (cnt * sz + (cnt - 1) * gap) / 2;
      const a = ease((k - 0.25 - i * 0.14) / 0.32); if (a <= 0) return;
      const x = x0 + j * (sz + gap), y = cy - (rows * sz + (rows - 1) * 4) / 2 + r * (sz + 4) + (1 - a) * 6;
      bd.globalAlpha = a < 0.5 ? 0.5 : 1; icon(e, x, y, s); bd.globalAlpha = 1;
      if (sc.flow && j < cnt - 1 && a >= 1 && gap >= 6) { const ax = x + sz + 1, ay = Math.round(y + sz / 2); Arrow(ax, ay, ax + gap - 3, ay, AMB); R(ax + Math.floor((k * 6) % (gap - 3)), ay - 1, 2, 3, AMB); }
    });
  }
  const COLS = [TEAL, AMB, BLU, RED, GRN];
  function bars(k) {
    const v = sc.bar; if (!v || !v.length) return; const ch = chart(), mx = Math.max(...v.map(Math.abs), 1e-9);
    const bw = ch ? 14 : 10, gap = ch ? 12 : 5, total = v.length * bw + (v.length - 1) * gap, x0 = Math.round((sc.items.length && !ch ? 120 : 80) - total / 2), base = 90, hmax = (ch ? 34 : 44) - (sc.n ? 10 : 0);
    R(x0 - 4, base, total + 8, 1, INK);
    v.forEach((val, i) => {
      const hgt = Math.max(1, Math.round(ease((k - 0.3 - i * 0.15) / 0.5) * hmax * Math.abs(val) / mx)), x = x0 + i * (bw + gap), top = base - hgt;
      R(x, top, bw, hgt, COLS[i % 5]); F(x, top, bw, hgt, INK); R(x + 1, top + 1, 2, Math.max(0, hgt - 2), 'rgba(255,255,255,.45)');
      if (ch) icon(sc.items[i], x + bw / 2 - 8, top - T - 2);
    });
  }
  function balance(k) {
    if (sc.tilt == null) return; const sl = ease(k / 0.6) * sc.tilt * 0.2, cx = sc.items.length ? 118 : 80, cy = 62;
    R(cx - 1, cy, 3, 28, INK); R(cx - 9, 89, 19, 2, INK);
    for (let dx = -30; dx <= 30; dx++) R(cx + dx, cy + Math.round(dx * sl), 1, 2, INK);
    for (const s of [-1, 1]) {
      const px = cx + s * 28, py = cy + Math.round(s * 28 * sl);
      Ln(px, py + 2, px - 7, py + 10, GRY); Ln(px, py + 2, px + 7, py + 10, GRY);
      R(px - 9, py + 10, 19, 3, s < 0 ? AMB : TEAL); F(px - 9, py + 10, 19, 3, INK);
    }
  }
  function particles() {
    for (const [key, dir] of [['up', -1], ['down', 1]]) if (sc[key] && Math.random() < 0.05) P.push({ e: splitEmoji(sc[key])[0] || '•', x: 60 + Math.random() * 40, y: dir < 0 ? 80 : 16, v: dir * (0.2 + Math.random() * 0.25), life: 1 });
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.y += p.v; p.life -= 0.012; if (p.life <= 0) { P.splice(i, 1); continue; } bd.globalAlpha = p.life > 0.35 ? 1 : 0.5; icon(p.e, p.x, p.y); }
    bd.globalAlpha = 1;
  }
  function mark(k) { // 右上角大大的 ✔／✘（？用文字）
    const a = ease((k - 0.5) / 0.3); if (!sc.mark || sc.mark === '?' || a <= 0) return; const [x, y] = markXY(), s = Math.round(9 * a);
    if (sc.mark === 'ok') for (let w = 0; w < 3; w++) { Ln(x - s, y + w, x - s / 3, y + s * 0.7 + w, GRN); Ln(x - s / 3, y + s * 0.7 + w, x + s, y - s * 0.7 + w, GRN); }
    else for (let w = 0; w < 3; w++) { Ln(x - s + w, y - s, x + s + w, y + s, RED); Ln(x + s + w, y - s, x - s + w, y + s, RED); }
  }
  function nLabel(k) { // 看板數字從 0 數上去
    if (!nEl) return; const m = /^([\d,.]+)(.*)$/.exec(sc.n); if (!m) return;
    const num = +m[1].replace(/,/g, ''), dec = (m[1].split('.')[1] || '').length;
    // 原文沒寫逗號的 4～5 位整數（年份、編號、ISO 14067 這類標準號）不加千分位；原文有逗號或 6 位以上才分位
    const group = m[1].includes(',') || m[1].split('.')[0].length > 5;
    nEl.textContent = (num * ease(k / 0.9)).toLocaleString('zh-TW', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: group }) + m[2];
  }
  const label = (x, y, s, c = '', d = 0) => `<span class="${c}" style="left:${(x / BW * 100).toFixed(2)}%;top:${(y / BH * 100).toFixed(2)}%;animation-delay:${d}s">${esc(s)}</span>`;
  let demo = null, t0 = 0, cur = 0;
  // 指令單薄（只有 0～2 個道具或只有 ✔✘？，沒有數字、長條、天平）時，白板上方寫這句的重點詞當標題，看畫面就知道在講什麼
  const markXY = () => (!head ? [138, 22] : sc.items.length ? [138, 64] : [80, 64]);
  // 白板字一律收在白板框內：量到超出左右邊就往內推，比白板還寬就等比縮小（驗收第 1 輪：CNN 動畫字出框）
  function keepIn() {
    const B = lbl.getBoundingClientRect(); if (!B.width) return; const pad = B.width * 0.02;
    for (const sp of lbl.children) {
      let r = sp.getBoundingClientRect(); if (r.width > B.width - 2 * pad) { sp.style.fontSize = parseFloat(getComputedStyle(sp).fontSize) * (B.width - 2 * pad) / r.width + 'px'; r = sp.getBoundingClientRect(); }
      const dx = r.left < B.left + pad ? B.left + pad - r.left : r.right > B.right - pad ? B.right - pad - r.right : 0;
      if (dx) sp.style.left = `calc(${sp.style.left} + ${dx.toFixed(1)}px)`;
    }
  }
  function setBoard(i) {
    cur = i; demo = demos && demos[i]; t0 = performance.now();
    if (demo) { lbl.innerHTML = demo.labels.map((a) => label(...a)).join(''); lbl.className = 'st-lbl demo'; nEl = null; keepIn(); return; }
    const p = PLAN[i] || PLAN[PLAN.length - 1] || { sc: parse(''), head: '' };
    if (p.sc !== sc) { sc = p.sc; P.length = 0; }
    const hasN = !!sc.n, side = sc.items.length || sc.bar || sc.tilt != null;
    head = p.head;
    const [mx, my] = markXY();
    lbl.className = 'st-lbl';
    lbl.innerHTML = (head ? label(80, 20, head, headWidth(head) > 9.5 ? 'k long' : 'k', 0) : '') + (hasN ? label(80, side ? 20 : 50, sc.n, 'n', 0.2) : '') + (sc.mark === '?' ? label(mx, my + 2, '？', 'qm', 0.5) : '');
    nEl = hasN ? lbl.querySelector('.n') : null; nLabel(9); keepIn(); nLabel(still ? 9 : 0); // 用最終數字量寬度，再從 0 數上去
  }
  function drawBoard(now) {
    const k = still ? 30 : (now - t0) / 1000;
    bd.clearRect(0, 0, BW, BH);
    bd.save(); bd.beginPath(); bd.rect(0, 0, BW * Math.min(1, k / 0.35), BH); bd.clip(); // 換句時由左往右畫上
    if (demo) demo.draw(k); else { balance(k); bars(k); items(k); particles(); mark(k); nLabel(k); }
    bd.restore();
  }

  // ---- 光影：窗光、太陽暈、光塵（與背景同一像素格 480×270）；滑鼠移動有一點視差 ----
  const rnd = (a, b) => a + Math.random() * (b - a);
  const motes = Array.from({ length: 36 }, () => ({ x: rnd(0, 300), y: rnd(20, SH), v: rnd(0.03, 0.1), ph: rnd(0, 6.28), s: Math.random() < 0.2 ? 2 : 1 }));
  let px = 0, py = 0, tx = 0, ty = 0;
  const pic = $('.st-pic');
  pic.addEventListener('pointermove', (e) => { const r = pic.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; });
  pic.addEventListener('pointerleave', () => { tx = ty = 0; });
  function light(s) {
    fx.clearRect(0, 0, SW, SH); fx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) {
      const x0 = -30 + k * 34, a = 0.05 + 0.03 * Math.sin(s * 0.45 + k * 1.9), w = 14 + (k % 2) * 12;
      const g = fx.createLinearGradient(x0, 0, x0 + 230, SH); g.addColorStop(0, `rgba(255,214,150,${a * 1.7})`); g.addColorStop(0.75, `rgba(255,214,150,${a * 0.45})`); g.addColorStop(1, 'rgba(255,214,150,0)');
      fx.fillStyle = g; fx.beginPath(); fx.moveTo(x0, 0); fx.lineTo(x0 + w, 0); fx.lineTo(x0 + w + 260, SH); fx.lineTo(x0 + 220, SH); fx.fill();
    }
    const sun = fx.createRadialGradient(20, 40, 0, 20, 40, 200); sun.addColorStop(0, 'rgba(255,210,140,.25)'); sun.addColorStop(1, 'rgba(255,210,140,0)'); fx.fillStyle = sun; fx.fillRect(0, 0, SW, SH);
    motes.forEach((m) => {
      if (!still) { m.y -= m.v; m.x += Math.sin(s * 0.6 + m.ph) * 0.08; if (m.y < 10) { m.y = SH; m.x = rnd(0, 300); } }
      fx.fillStyle = `rgba(255,228,180,${0.3 + 0.45 * Math.max(0, Math.sin(s * 1.6 + m.ph))})`; fx.fillRect(Math.round(m.x), Math.round(m.y), m.s, m.s);
    });
    fx.globalCompositeOperation = 'source-over';
    const v = fx.createRadialGradient(SW / 2, SH * 0.42, SH * 0.38, SW / 2, SH * 0.5, SW * 0.62); v.addColorStop(0, 'rgba(8,10,24,0)'); v.addColorStop(1, 'rgba(8,10,24,.4)'); fx.fillStyle = v; fx.fillRect(0, 0, SW, SH);
  }
  let raf = 0, stopped = false;
  function frame(now) {
    if (stopped) return;
    if (!el.isConnected && t0 && now - t0 > 1000) { stopped = true; return; }
    const s = now / 1000, ax = tx + (still ? 0 : Math.sin(s * 0.13) * 0.15), ay = ty + (still ? 0 : Math.sin(s * 0.09) * 0.1);
    px += (ax - px) * 0.04; py += (ay - py) * 0.04;
    scene.style.transform = `scale(var(--zoom, 1.2)) translate(${(-px * 1.1).toFixed(3)}%, ${(-py * 0.7).toFixed(3)}%)`;
    ptN.style.translate = ptM.style.translate = `${(-px * 1.6).toFixed(3)}% 0`;
    drawBoard(now); light(s);
    raf = still ? 0 : requestAnimationFrame(frame);
  }
  if (still) SHEET.addEventListener('load', () => frame(performance.now()), { once: true });
  let lastFit = null; // 立繪還沒載入時寬度是 0，手機白板放大量不到立繪：載入後照上次的參數再 fit 一次
  el.querySelectorAll('.st-pt img').forEach((im) => im.addEventListener('load', () => lastFit && api.fit(...lastFit), { once: true }));
  const api = {
    el,
    host: $('.st-view'), // 對話框放這裡：電腦版疊在場景下方、手機版接在場景下面
    say(who, i) { // 換一句台詞：誰在講（亮起來）、白板換成這句的示意（事先排好的 PLAN[i]）
      ptN.classList.toggle('on', who !== 'me'); ptM.classList.toggle('on', who === 'me');
      setBoard(i);
      if (still) frame(performance.now()); else if (!raf) raf = requestAnimationFrame(frame);
    },
    // 電腦版（驗收第 2 輪：對話框疊在場景上會蓋到人物的臉）：對話框放在場景下方，不疊在場景上（同線上 v124 的排法）。
    // 字級照 v124 對話卡的算法（v124Font），保證不小於線上版；場景高度＝卡片可用高度 − 對話框高度，寬度在 3.2～4.2 倍高之間（白板夠大、兩個人物離白板夠遠）。
    // 量對話框高度時先放一顆「重看」鈕，最後一句多出按鈕時場景不會跳。
    fit(row, names = [], longest = '') {
      lastFit = [row, names, longest]; row.style.fontSize = ''; const pic = $('.st-pic'), box = el.parentElement, card = el.closest('#card');
      pic.style.removeProperty('--ph'); pic.style.removeProperty('--pw'); pic.style.removeProperty('--zoom'); scene.style.transformOrigin = `${(bx / SW * 100).toFixed(2)}% 40%`;
      if (matchMedia('(min-width:900px)').matches && row.isConnected && box && card && el.clientHeight) {
        row.style.fontSize = v124Font(box, card, box.querySelector(':scope > .lk-h')?.innerHTML, names[0] || '', longest) * 1.111 + 'px';
        const foot = row.querySelector('.lk-foot'), probe = foot && !foot.querySelector('.lk-replay') ? foot.appendChild(Object.assign(document.createElement('button'), { className: 'lk-replay', textContent: '↻ 重看' })) : null;
        const W0 = el.clientWidth, H = Math.max(100, Math.min(el.clientHeight - row.offsetHeight - 8, W0 / 2.4));
        pic.style.setProperty('--ph', Math.floor(H) + 'px'); pic.style.setProperty('--pw', Math.floor(Math.min(W0, 4.2 * H, Math.max(3.2 * H, 840))) + 'px');
        probe?.remove();
      } else if (row.isConnected && card && el.clientHeight) {
        // 手機（驗收第 3 輪：390 最後一句重看鈕被底部上一張／下一張蓋住、頁面要捲）：先擺出「（對話結束）＋重看」的樣子量整頁，超出視窗多少，場景就矮多少；字級不動
        const foot = row.querySelector('.lk-foot'), nx = foot?.querySelector('.nx'), t0 = nx?.textContent, probe = foot && !foot.querySelector('.lk-replay') ? foot.appendChild(Object.assign(document.createElement('button'), { className: 'lk-replay', textContent: '↻ 重看' })) : null;
        if (probe && nx) nx.textContent = '（對話結束）';
        // 場景太高時白板（放大 1.45 倍）會比場景寬、左右被切（414×896）：高度不超過寬 ×1.12
        const H0 = pic.offsetHeight, over = document.documentElement.scrollHeight - innerHeight, H = Math.min(H0 - Math.max(0, over), pic.clientWidth * 1.12);
        if (H < H0) pic.style.setProperty('--ph', Math.floor(Math.max(140, H)) + 'px');
        if (probe) { probe.remove(); if (nx) nx.textContent = t0; }
        // 白板放大（任務F：場景被壓矮時白板跟著縮，375×667 白板字只剩 7px）：縮放倍數照場景高度加大，白板寬不碰到兩側立繪露出的部分；
        // 縮放中心的 y 讓白板上緣固定在場景頂下方約 4%（world 上移 6% 後的 10%），放到最大 2.49 倍時下緣在場景 95%
        const P = pic.getBoundingClientRect(), side = Math.max(...[ptN, ptM].map((p) => { const r = p.querySelector('img').getBoundingClientRect(); return Math.max(0, Math.min(r.right, P.right) - Math.max(r.left, P.left)); }));
        const z = Math.max(1.45, Math.min(2.49, (P.width - 2 * side - 8) / (P.height * 16 / 9 * BW / SW)));
        pic.style.setProperty('--zoom', z.toFixed(3)); scene.style.transformOrigin = `${(bx / SW * 100).toFixed(2)}% ${((10 - 21.85 * z) / (1 - z)).toFixed(2)}%`;
      }
      setBoard(cur); // 尺寸變了，白板字重新量、收進框內
    },
    stop() { stopped = true; cancelAnimationFrame(raf); },
  };
  return api;
}
