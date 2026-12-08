// 世界地圖（首頁）：兩座島＝地球永續國（左／上）與 AI 智能國（右／下）。
// 島是 HD 像素插畫（assets/home/isle-*.webp，06_設計稿/美術升級樣張/process_home.py 產生），橫式、直式都用同一張圖、不旋轉，只換擺放位置。
// 畫布＝設計座標 ×K（1 像素一格）；海、浪花、雲是程式畫，每幀只疊雲、風機葉片、城市燈火閃爍、浪花。光影由 fx.js 疊上。
import { mountFx } from './fx.js';

const $ = (s) => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const K = 2, DW = 520, DH = 270; // 設計座標（橫式）；島圖約 216×210 設計單位

// ---- 雜訊 ----
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (t) => t * t * (3 - 2 * t);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); };
const fb = (u, v) => vn(u / 48, v / 48) * .5 + vn(u / 24, v / 24) * .25 + vn(u / 12, v / 12) * .15 + vn(u / 6, v / 6) * .1;
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const WATER = ['#0b1430', '#0e1b3a', '#122546', '#163256', '#1b4266', '#225677', '#2c6c88', '#3c86a0'].map(hx), FOAM = hx('#cfe9e4');
const CLOUD = ['#8e9cb8', '#b9c6d8', '#dfe6ee', '#f4f6f2'].map(hx);
const pick = (ramp, t) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(t * ramp.length)))];

// 島中心（設計座標）：橫式左右、直式上下
const POS = { land: { earth: [132, 136], ai: [388, 136] }, port: { earth: [135, 138], ai: [135, 382] } };
// 風機：島圖上的草地位置（圖像素，塔腳）；避開房子、樹、太陽能板（process_home.py 改圖要重看）
const TURB_AT = [[372, 142], [396, 170], [349, 176]];
const IMG = {};
await Promise.all(['earth', 'ai'].map((id) => new Promise((ok) => { const im = new Image(); im.onload = () => { IMG[id] = im; ok(); }; im.onerror = ok;
  im.src = new URL(`assets/home/isle-${id}.webp`, import.meta.url).href; })));
export let CENTER = POS.land;

export function build(portrait) {
  const P = portrait ? POS.port : POS.land; CENTER = P;
  const W = (portrait ? DH : DW) * K, H = (portrait ? DW : DH) * K;
  const toS = (u, v) => [u * K, v * K]; // 設計 → 畫布
  const cv = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // 島放置：圖中心對齊島中心
  const ISL = ['earth', 'ai'].map((id, i) => { const im = IMG[id], [x, y] = toS(...P[id]); return { id, side: i + 1, im, x: Math.round(x - (im?.width || 0) / 2), y: Math.round(y - (im?.height || 0) / 2) }; });
  const land = cv(), lg = land.getContext('2d'); ISL.forEach((s) => s.im && lg.drawImage(s.im, s.x, s.y));
  const LD = lg.getImageData(0, 0, W, H).data;
  const mask = new Uint8Array(W * H); // 0 海、1 永續國、2 AI 國
  ISL.forEach((s) => { if (!s.im) return; for (let y = Math.max(0, s.y); y < Math.min(H, s.y + s.im.height); y++) for (let x = Math.max(0, s.x); x < Math.min(W, s.x + s.im.width); x++) if (LD[(y * W + x) * 4 + 3] > 0) mask[y * W + x] = s.side; });
  // 淺水：陸地遮罩模糊後當「離岸遠近」，海色分成幾圈色帶（像素畫的等深線）
  // ponytail: 模糊用「縮小再平滑放大」，不用 ctx.filter（舊 Safari 不支援，會變成沒模糊）
  const blurA = (f) => { const sm = cv(Math.ceil(W / f), Math.ceil(H / f)), sg = sm.getContext('2d'), b = cv(), bg2 = b.getContext('2d');
    sg.imageSmoothingQuality = bg2.imageSmoothingQuality = 'high'; sg.drawImage(land, 0, 0, sm.width, sm.height); bg2.drawImage(sm, 0, 0, W, H); return bg2.getImageData(0, 0, W, H).data; };
  const sil = (c) => { const o = cv(c.width, c.height), og = o.getContext('2d'); og.drawImage(c, 0, 0); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#060a1c'; og.fillRect(0, 0, o.width, o.height); return o; };
  const ND = blurA(16 * K), N2 = blurA(3 * K);
  const base = cv(), bg = base.getContext('2d'), img = bg.createImageData(W, H), D = img.data, FOAMS = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, u = x / K, v = y / K, s = ND[i * 4 + 3] / 255, s2 = N2[i * 4 + 3] / 255;
    let c = pick(WATER, .18 + s * 1.05 + (vn(u / 7, v / 4) - .5) * .16 + (fb(u * 1.5, v * 1.5) - .5) * .12);
    if (s2 > .14 && s2 < .32) { c = c.map((ch, j) => ch * .5 + FOAM[j] * .5); FOAMS.push([x, y]); } // 拍岸浪花：貼海岸一條連續淡浪線（不用隨機白點，放大看像破圖）
    else if (s > .3 && s < .34 && hash(x >> 2, y >> 1) > .55) c = c.map((ch, j) => ch * .5 + FOAM[j] * .5); // 外圈一道淡浪線
    D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = 255;
  }
  bg.putImageData(img, 0, 0);
  // 島影：往右下偏一點的深色，島像浮在淺水上而不是貼紙
  bg.globalAlpha = .4; bg.drawImage(sil(land), 3 * K, 4 * K); bg.globalAlpha = 1;
  bg.drawImage(land, 0, 0);
  // 風機塔（靜態），葉片每幀轉
  const TURB = [], e = ISL[0];
  if (e.im) for (const [tx, ty] of TURB_AT) { const x = e.x + tx, y = e.y + ty;
    bg.fillStyle = 'rgba(10,20,30,.35)'; bg.fillRect(x + 1, y, 6, 2);
    for (let j = 0; j < 26; j++) { bg.fillStyle = '#eef3f2'; bg.fillRect(x, y - j, 1, 1); bg.fillStyle = '#a9b6c4'; bg.fillRect(x + 1, y - j, 1, 1); }
    TURB.push([x, y - 26, tx * .7]); }
  // 城市燈火：AI 島圖上本來就亮的窗、路燈像素，原地輪流暗一下（不會跟建築錯位）
  const WIN = [], a = ISL[1]; let SPIRE = null;
  if (a.im) { const t = cv(a.im.width, a.im.height), tg = t.getContext('2d'); tg.drawImage(a.im, 0, 0); const d = tg.getImageData(0, 0, t.width, t.height).data;
    for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) { const k = (y * t.width + x) * 4;
      if (!SPIRE && d[k + 3]) SPIRE = [a.x + x, a.y + y]; // 最高點＝尖塔頂
      if (d[k + 3] && Math.max(d[k], d[k + 1], d[k + 2]) > 200 && hash(x, y) > .55) WIN.push([a.x + x, a.y + y, `rgb(${d[k] * .45 | 0},${d[k + 1] * .45 | 0},${d[k + 2] * .45 | 0})`]); } }
  // 雲：幾朵手擺的積雲（畫面比例位置、設計單位大小），每朵幾個圓團疊成、平底、左上亮右下暗；雲圖比畫面寬一倍（左右兩半相同），每幀往右平移
  const CW = W * 2, cloud = cv(CW, H);
  { const cg = cloud.getContext('2d'), ci = cg.createImageData(CW, H), cd = ci.data;
    const CL = [[.5, .13, 30], [.46, .84, 26], [.17, .9, 24], [.84, .11, 22], [.3, .36, 15], [.74, .6, 17], [.9, .78, 20]];
    CL.forEach(([fx, fy, sz], n) => { const cx = fx * W / K, cy = fy * H / K, puffs = [0, 1, 2, 3, 4].map((i) => [cx + (i - 2) * sz * .42 + (hash(n, i) - .5) * sz * .2, cy - (i === 2 ? sz * .22 : i % 2 ? sz * .1 : 0) + (hash(i, n) - .5) * sz * .12, sz * (.32 + hash(n * 3, i) * .2) * (i === 0 || i === 4 ? .75 : 1)]);
      for (let y = Math.max(0, Math.floor((cy - sz) * K)); y < Math.min(H, (cy + sz * .4) * K); y++) for (let x = Math.max(0, Math.floor((cx - sz * 1.6) * K)); x < Math.min(W, (cx + sz * 1.6) * K); x++) {
        const u = x / K, v = y / K; if (v > cy + sz * .22) continue; // 平底
        const d = Math.max(...puffs.map(([pu, pv, r]) => 1 - Math.hypot(u - pu, (v - pv) * 1.25) / r)) + (vn(u / 2.5, v / 2.5) - .5) * .18; if (d <= 0) continue;
        const col = pick(CLOUD, .95 - (v - (cy - sz * .55)) / (sz * .8) * .75 - (u - cx) / sz * .12 + d * .35);
        for (const xx of [x, x + W]) { const i = (y * CW + xx) * 4; cd[i] = col[0]; cd[i + 1] = col[1]; cd[i + 2] = col[2]; cd[i + 3] = 230; } } });
    cg.putImageData(ci, 0, 0); }
  const cloudSh = sil(cloud);
  // 國境光暈：各國陸地邊緣一圈，滑過時亮起
  const glow = [1, 2].map((s) => { const c = cv(), g = c.getContext('2d'), id = g.createImageData(W, H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (mask[k] !== s) continue;
      if (mask[k - 1] !== s || mask[k + 1] !== s || mask[k - W] !== s || mask[k + W] !== s) { const i = k * 4; id.data[i] = 255; id.data[i + 1] = 222; id.data[i + 2] = 150; id.data[i + 3] = 255; } }
    g.putImageData(id, 0, 0); return c; });
  const isle = Object.fromEntries(ISL.map((s) => [s.id, s.im ? [s.x, s.y, s.im.width, s.im.height] : [0, 0, 0, 0]]));
  return { W, H, base, cloud, cloudSh, glow, mask, WIN, TURB, SPIRE, FOAMS, toS, isle };
}

// ---- 頁面 ----
const COUNTRY = [
  { id: 'earth', side: 1, name: '地球永續國', en: 'TERRA', href: 'earth.html', key: 'earth-world', world: 'earth-world.json' },
  { id: 'ai', side: 2, name: 'AI 智能國', en: 'NOVA', href: 'ai.html', key: 'ipas-world', world: 'world.json' },
];
const progress = async (c) => { // 熟練幾則／全部幾則；還沒去過就回 null
  let st = null; try { st = JSON.parse(localStorage.getItem(c.key)); } catch {}
  try { const w = await (await fetch(c.world)).json(), all = w.regions.flatMap((r) => r.layers.flatMap((l) => l.notes));
    return { ok: all.filter((id) => st?.notes?.[id]?.s === 'ok').length, all: all.length, seen: !!st }; } catch { return null; }
};

let M = null, frame = 0, timer = 0, FX = null, portrait = null, up = null;
const cv = $('#cv'), wrap = $('#mapwrap'), out = cv.getContext('2d'), src = document.createElement('canvas'), g = src.getContext('2d');
function draw() {
  g.drawImage(M.base, 0, 0);
  // 拍岸浪花：一部分輪流退下去（畫回海色）
  g.fillStyle = 'rgba(34,86,119,.55)'; for (const [x, y] of M.FOAMS) if (((hash(x >> 3, y >> 3) * 12 | 0) + frame) % 12 < 3) g.fillRect(x, y, 1, 1); // 一小段一小段退下去
  // 城市燈火：少數輪流暗一下
  for (const [x, y, dim] of M.WIN) if (hash(x * 7 + (frame >> 1), y) < .07) { g.fillStyle = dim; g.fillRect(x, y, 1, 1); }
  if (M.SPIRE) { const [x, y] = M.SPIRE, p = (Math.sin(frame / 3) + 1) / 2; g.fillStyle = `rgba(126,240,220,${.35 + p * .5})`; g.fillRect(x - 2, y - 3, 5, 5); g.fillStyle = '#e8fff8'; g.fillRect(x - 1, y - 2, 3, 3); }
  // 風機葉片
  g.fillStyle = '#eef3f2';
  for (const [x, y, a0] of M.TURB) { const a = a0 + frame * 0.35; for (let b = 0; b < 3; b++) { const t = a + b * 2.094; for (let r = 1; r < 13; r++) g.fillRect(Math.round(x + Math.cos(t) * r), Math.round(y + Math.sin(t) * r), 1, 1); } }
  g.fillStyle = '#5a6478'; for (const [x, y] of M.TURB) g.fillRect(x - 1, y - 1, 2, 2);
  // 雲影＋雲
  const off = Math.round(frame * 0.6 * K) % M.W;
  g.globalAlpha = .24; g.drawImage(M.cloudSh, -off + 6 * K, 5 * K); g.globalAlpha = 1;
  g.drawImage(M.cloud, -off, 0);
  present(); FX.update();
}
// 呈現：整數倍直接最近鄰放大；非整數倍先最近鄰放大到上一個整數倍、再平滑縮到螢幕大小（sharp-bilinear，同 world-map.js）
function present() {
  const dw = cv.width, dh = cv.height, k = Math.max(1, Math.ceil(dw / M.W - .001));
  if (dw === M.W * k && dh === M.H * k) { out.imageSmoothingEnabled = false; out.drawImage(src, 0, 0, dw, dh); return; }
  let s = src; if (k > 1) { if (!up || up.width !== M.W * k || up.height !== M.H * k) { up = document.createElement('canvas'); up.width = M.W * k; up.height = M.H * k; }
    const ug = up.getContext('2d'); ug.imageSmoothingEnabled = false; ug.drawImage(src, 0, 0, up.width, up.height); s = up; }
  out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'high'; out.drawImage(s, 0, 0, dw, dh);
}
function layout() {
  const pt = innerWidth < innerHeight * 0.9;
  if (pt !== portrait) { portrait = pt; M = build(pt); src.width = M.W; src.height = M.H;
    wrap.querySelectorAll('.fx').forEach((e) => e.remove()); FX?.stop(); FX = mountFx(wrap, src, { motes: 30 });
    for (const c of COUNTRY) { const gl = $(`#glow-${c.id}`); gl.width = M.W; gl.height = M.H; gl.getContext('2d').drawImage(M.glow[c.side - 1], 0, 0); }
    placeTags(); }
  // 整張地圖放進視窗（多出來的邊是同色深海）
  const s = Math.min(innerWidth / M.W, innerHeight / M.H), w = Math.ceil(M.W * s), h = Math.ceil(M.H * s);
  wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
  const dpr = devicePixelRatio || 1; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  draw();
}
function placeTags() { // 名牌放在島的下緣
  for (const c of COUNTRY) { const b = $(`#tag-${c.id}`), [x, y, w, h] = M.isle[c.id], sy = y + h * (portrait ? .93 : .9);
    b.style.left = ((x + w / 2) / M.W * 100) + '%'; b.style.top = (Math.min(sy, M.H - 24 * K) / M.H * 100) + '%'; }
}
function hover(id) { for (const c of COUNTRY) { $(`#glow-${c.id}`).classList.toggle('on', c.id === id); $(`#tag-${c.id}`).classList.toggle('on', c.id === id); } }
function enter(c) {
  if (RM) { location.href = c.href; return; }
  const [x, y] = M.toS(...CENTER[c.id]);
  wrap.style.transformOrigin = `${x / M.W * 100}% ${y / M.H * 100}%`; document.body.classList.add('going');
  setTimeout(() => { location.href = c.href; }, 650);
}
const sideAt = (e) => { const b = cv.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * M.W), y = Math.floor((e.clientY - b.top) / b.height * M.H);
  const s = M.mask[y * M.W + x]; return COUNTRY.find((c) => c.side === s); };
cv.onmousemove = (e) => { const c = sideAt(e); hover(c?.id); cv.style.cursor = c ? 'pointer' : 'default'; };
cv.onmouseleave = () => hover(null);
cv.onclick = (e) => { const c = sideAt(e); if (c) enter(c); };
for (const c of COUNTRY) { const b = $(`#tag-${c.id}`); b.onclick = () => enter(c); b.onmouseenter = b.onfocus = () => hover(c.id); b.onmouseleave = b.onblur = () => hover(null);
  progress(c).then((p) => { b.querySelector('.pg').textContent = !p ? c.en : p.seen ? `${c.en}・熟練 ${p.ok} / ${p.all}` : `${c.en}・${p.all} 則知識點`; }); }
addEventListener('pageshow', (e) => { if (e.persisted) document.body.classList.remove('going'); }); // 按返回鍵回來時把推鏡狀態還原
layout(); addEventListener('resize', layout);
if (!RM) timer = setInterval(() => { frame++; draw(); }, 125);
