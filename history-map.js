// 華夏史國的像素地圖：引擎照 earth-map.js（俯視 3/4 視角、HD-2D 光影），介面相同（makeMap / TW / TH / LAYOUT / route / at）。
// 8 區＝8 個時代，由北往南之字排列（先秦→清）；一條大河由北往南再向西出海，明的寶船海港在西南海灣。
// 8 區都開放學習；還沒通過開放條件的區蓋迷霧、名牌加鎖（world.js 依 history-world.json 判斷）。
// ponytail: 繪圖引擎與 earth-map.js／world-map.js 各一份；三國地形與聚落完全不同，等真的要改引擎再抽共用

import { lightPass } from './map-light.js';
export const TW = 48, TH = 72, T = 16; // 48×72 格，每格 16×16 像素 → 768×1152
const CLOUDSH = [[250, 280, 150, 90], [560, 520, 160, 95], [200, 860, 150, 85], [470, 1010, 120, 70]]; // 雲影（像素 x, y, rx, ry）
const W = TW * T, H = TH * T, K = T >> 1, AW = W >> 1, AH = H >> 1, N = AW * AH; // 美術點 2×2 像素，每格 8×8 個美術點
export const LAYOUT = { xianqin:{ sx:14, sy:12 }, qinhan:{ sx:34, sy:11 }, weijin:{ sx:12, sy:27 }, suitang:{ sx:32, sy:27 },
  song:{ sx:15, sy:42 }, yuan:{ sx:35, sy:42 }, ming:{ sx:9, sy:58 }, qing:{ sx:32, sy:58 } };
const ISLES = []; // 史國沒有演武島
const IDS = Object.keys(LAYOUT), MAIN = IDS.filter((k) => !ISLES.includes(k));
const ROADS = [['xianqin','qinhan'],['xianqin','weijin'],['qinhan','suitang'],['weijin','suitang'],['weijin','song'],['suitang','yuan'],['song','yuan'],['song','ming'],['yuan','qing'],['ming','qing']];
// 大陸：幾個橢圓疊起來（格座標 cx, cy, rx, ry）
const BLOBS = [[24, 35, 20, 30], [23, 11, 18, 8], [24, 60, 17, 8], [12, 40, 9, 13], [37, 38, 9, 13]];
// 大河：由北往南穿過大陸中央，在宋與明之間轉向西出海（格座標折線）
const RIVER = [[24, 1], [23.5, 7], [22, 14], [23, 20], [22.5, 30], [24, 36], [23, 44], [20.5, 49.5], [16.5, 51.5], [12.5, 51.2], [8, 49.5], [5, 49], [-1, 49.5]];
const BAYC = [4.6, 59]; // 寶船海港的海灣中心 // 揭露海港的海灣中心
const standX = (id) => (id === 'ming' ? 62 : -40); // 勇者站的位置（相對區域中心）：寶船左邊是海，站右邊的岸上
const ax0 = (id) => LAYOUT[id].sx * T + 8, ay0 = (id) => LAYOUT[id].sy * T + 8; // 區域中心（像素）

const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, s = (t) => t * t * (3 - 2 * t);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf); };
const fbm = (x, y) => vn(x / 9, y / 9) * 0.6 + vn(x / 4, y / 4) * 0.3 + vn(x / 2, y / 2) * 0.1;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16); // 4×4 Bayer 抖色門檻
const segD = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 美術點解析度的方框模糊（水平、垂直各一次，滑動總和），分區色帶過渡與迷霧羽化共用
function boxBlur(A, r) { const tmp = new Float32Array(N), out = new Float32Array(N), s = 1 / (2 * r + 1);
  for (let y = 0; y < AH; y++) { const o = y * AW; let acc = 0; for (let x = -r; x <= r; x++) acc += A[o + Math.max(0, Math.min(AW - 1, x))];
    for (let x = 0; x < AW; x++) { tmp[o + x] = acc * s; acc += A[o + Math.min(AW - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; } }
  for (let x = 0; x < AW; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += tmp[Math.max(0, Math.min(AH - 1, y)) * AW + x];
    for (let y = 0; y < AH; y++) { out[y * AW + x] = acc * s; acc += tmp[Math.min(AH - 1, y + r + 1) * AW + x] - tmp[Math.max(0, y - r) * AW + x]; } }
  return out; }

// ---- 地形格（美術點 384×576）----
const REG = new Int8Array(N).fill(-1); // 區域索引，-1＝海
const WAT = new Uint8Array(N);         // 1＝河、2＝潟湖
const HG = new Float32Array(N), FN = new Float32Array(N), V = new Float32Array(N);
const DO = new Uint8Array(N).fill(99), DL = new Uint8Array(N).fill(99), DW = new Uint8Array(N).fill(99); // 海→陸地、陸地→海水、潟湖→岸邊的距離（美術點）
const DOF = new Float32Array(N); // 海→陸地的歐氏距離（倒角距離），海水色帶用它，等深線是圓弧不是菱形階梯
const OCC = new Uint8Array(N); // 已被道路、建物、水佔用（樹不長在上面）
(() => {
  // 低頻雜訊先在每 2 個美術點的節點上算，再雙線性內插（省掉四分之三的雜訊運算）
  const NW = (AW >> 1) + 1, NH = (AH >> 1) + 1, HC = new Float32Array(NW * NH), LC = new Float32Array(NW * NH);
  for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) { const tx = x * 2 / K, ty = y * 2 / K;
    HC[y * NW + x] = fbm(tx * 1.6 + 7, ty * 1.6 - 3); LC[y * NW + x] = (fbm(tx, ty) - 0.5) * 0.5 + (vn(tx * 1.4, ty * 1.4) - 0.5) * 0.1; }
  const lerp2 = (A, ax, ay) => { const x = (ax + 0.5) / 2, y = (ay + 0.5) / 2, x0 = Math.min(NW - 2, x | 0), y0 = Math.min(NH - 2, y | 0), fx = x - x0, fy = y - y0, j = y0 * NW + x0;
    return (A[j] * (1 - fx) + A[j + 1] * fx) * (1 - fy) + (A[j + NW] * (1 - fx) + A[j + NW + 1] * fx) * fy; };
  const BR = new Int8Array((AW >> 1) * (AH >> 1)).fill(-2);
  for (let ay = 0; ay < AH; ay++) for (let ax = 0; ax < AW; ax++) {
    const i = ay * AW + ax, tx = (ax + 0.5) / K, ty = (ay + 0.5) / K;
    FN[i] = vn(ax / 4, ay / 4); HG[i] = lerp2(HC, ax, ay);
    let land = -1; for (let q = 0; q < BLOBS.length; q++) { const B = BLOBS[q], u = (tx - B[0]) / B[2], v = (ty - B[1]) / B[3], e = 1 - Math.sqrt(u * u + v * v); if (e > land) land = e; }
    land += lerp2(LC, ax, ay);
    if (land > 0.07) { const bi = (ay >> 1) * (AW >> 1) + (ax >> 1); // 分區每 2×2 個美術點算一次就夠細
      if (BR[bi] === -2) { const bx = ((ax >> 1) * 2 + 1) / K, by = ((ay >> 1) * 2 + 1) / K; let best = 1e9; MAIN.forEach((rid, j) => { const L = LAYOUT[rid];
        const dd = Math.hypot(bx - L.sx, (by - L.sy) * 0.95) + (vn(bx / 5 + j * 13, by / 5 - j * 7) - 0.5) * 7 + (vn(bx * 0.7 + j * 5, by * 0.7) - 0.5) * 1.6;
        if (dd < best) { best = dd; BR[bi] = IDS.indexOf(rid); } }); }
      REG[i] = BR[bi]; }
    ISLES.forEach((k, j) => { const L = LAYOUT[k]; if (Math.abs(tx - L.sx) < 9 && Math.abs(ty - L.sy) < 7 && Math.hypot((tx - L.sx) / 6.6, (ty - L.sy) / 4.7) + (fbm(tx + 50 + j * 30, ty) - 0.5) * 0.5 + (vn(tx * 1.5, ty * 1.5) - 0.5) * 0.08 < 1) REG[i] = IDS.indexOf(k); });
    if (REG[i] < 0) continue;
    // 揭露海港的海灣、碳匯濕地的水塘
    if (IDS[REG[i]] === 'ming' && Math.hypot(tx - BAYC[0], ty - BAYC[1]) < 3.8 + (vn(tx, ty) - 0.5) * 1.2) WAT[i] = 2;
    let rd = 9; if (tx < 26 && ty < 54) for (let s = 1; s < RIVER.length; s++) rd = Math.min(rd, segD(tx, ty, RIVER[s - 1], RIVER[s]));
    if (rd < 0.42 + (vn(tx * 2, ty * 2) - 0.5) * 0.12 && WAT[i] === 0) WAT[i] = 1;
  }
  const bfs = (D, src, pass) => { let q = []; for (let i = 0; i < N; i++) if (src(i)) { D[i] = 0; q.push(i); }
    for (let d = 1; d < 30 && q.length; d++) { const nq = []; for (const i of q) { const x = i % AW;
      for (const j of [x > 0 ? i - 1 : -1, x < AW - 1 ? i + 1 : -1, i - AW, i + AW]) if (j >= 0 && j < N && D[j] === 99 && pass(j)) { D[j] = d; nq.push(j); } } q = nq; } };
  bfs(DO, (i) => REG[i] >= 0 && WAT[i] !== 2, (i) => REG[i] < 0 || WAT[i] === 2); // 潟湖／海灣算海水，跟外海接成同一片色帶
  for (let i = 0; i < N; i++) DOF[i] = REG[i] >= 0 && WAT[i] !== 2 ? 0 : 1e4;
  for (let pass = 0; pass < 2; pass++) { const sg = pass ? -1 : 1;
    for (let k = 0; k < N; k++) { const i = pass ? N - 1 - k : k; if (!DOF[i]) continue; const x = i % AW, y = (i / AW) | 0; let v = DOF[i];
      const xb = x - sg, yb = y - sg; if (xb >= 0 && xb < AW) v = Math.min(v, DOF[i - sg] + 1);
      if (yb >= 0 && yb < AH) { const j = i - sg * AW; v = Math.min(v, DOF[j] + 1); if (x > 0) v = Math.min(v, DOF[j - 1] + 1.4142); if (x < AW - 1) v = Math.min(v, DOF[j + 1] + 1.4142); }
      DOF[i] = v; } }
  bfs(DL, (i) => REG[i] < 0 || WAT[i] === 2, (i) => REG[i] >= 0 && WAT[i] !== 2);
  bfs(DW, (i) => REG[i] >= 0 && WAT[i] !== 2, (i) => WAT[i] === 2);
  for (let i = AW + 1; i < N - AW - 1; i++) { const r = REG[i]; if (r < 0) continue;
    const mt = IDS[r] === 'qinhan', rel = (HG[i - AW - 1] - HG[i + AW + 1]) * (mt ? 13 : 9);
    V[i] = 0.5 + rel + (FN[i] - 0.5) * 0.55 + (mt ? (HG[i] - 0.5) * 0.6 : 0);
    if (WAT[i]) OCC[i] = 1; }
})();
export function at(x, y) { if (x < 0 || y < 0 || x >= TW || y >= TH) return null; const r = REG[(y * K + 4) * AW + x * K + 4]; return r < 0 ? null : IDS[r]; }
const cellAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : (y >> 1) * AW + (x >> 1);

// ---- 色盤：五階色帶，暗部偏藍紫、亮部偏黃 ----
const R = {
  grass:['#1d4636','#2c653d','#438543','#6aa84c','#a3c765'], meadow:['#28583a','#3a7a42','#58a048','#86c055','#c2db73'],
  wood:['#12282c','#193a31','#225038','#33683f','#4c8447'], vale:['#2a5c44','#41854a','#62a552','#93c262','#cbdc85'],
  moor:['#30384a','#46535c','#5d6d62','#7b8a6a','#a2ab84'], rock:['#2f2a46','#48415e','#655d7c','#8b839e','#b8b1c2'],
  snow:['#8494ba','#a8b9d8','#cddbec','#e9f1f9','#ffffff'], gold:['#40603a','#5f8042','#88a24e','#b7c264','#e2da8a'],
  loess:['#5a4a2e','#7e6a40','#a48c56','#c4ae74','#e2d09a'],
  high:['#46583a','#66783e','#8c9a4c','#b4b862','#dcd486'], ind:['#2c3a40','#3e5250','#566c5c','#768a66','#9aa682'], wet:['#1a3638','#264e46','#3a6a52','#58865c','#86a46e'],
  alp:['#28424a','#3a5c52','#52785a','#749466','#a2b482'], sand:['#a0805a','#c4a472','#dbc28a','#eed9a4','#faeec6'], isle:['#245a3e','#357a44','#4f9a4a','#7cba56','#b4d672'],
};
const TER = { xianqin:'loess', qinhan:'high', weijin:'wood', suitang:'meadow', song:'vale', yuan:'grass', ming:'isle', qing:'meadow' };
const OCN = ['#8ee0d0', '#5cc4c8', '#41a6c2', '#328bb3', '#2a72a0', '#225b8c', '#1b4878', '#163a64', '#122d52', '#0f2343'];
const RIV = ['#235a86', '#2e71a0', '#4791b8', '#7cc0d4', '#c2eaea'];
const S = { // 建物與物件色帶（暗→亮）
  st:['#2e2a44','#4e4864','#7c7690','#aaa4b8','#d8d2dc'], ws:['#3e3434','#6e5e54','#9c8872','#c6b294','#e8dcc0'],
  wd:['#2a1a16','#462c20','#6a442e','#92603e','#b88454'], pl:['#5e504e','#9c8c80','#d2c4ae','#ece2cc','#fffaf0'],
  rr:['#4e1e26','#82302e','#ae4638','#d4684a','#eea070'], rb:['#1c2650','#2a4076','#3a5a9e','#5880c2','#98bee6'],
  rt:['#1a3c3c','#285a56','#387a70','#58a088','#98d0ae'], ro:['#523020','#844822','#b4662a','#da8a3a','#f2be6e'],
  rp:['#2e2050','#463478','#62509e','#8a74c2','#c0aae6'], cr:['#1e3a6a','#2e64a6','#4aa0d4','#8ee0ee','#e8ffff'],
  lf:['#10261e','#1c4030','#2c6038','#4a8a44','#86b85a'], pine:['#0e2424','#16382e','#215036','#336a3e','#5a8c4c'],
  hay:['#6a4a1c','#9a7028','#c89a3a','#e6c25a','#f8e69a'], cor:['#6a2a22','#a8462e','#d97757','#ee9a78','#f8c8a8'],
};
const SH = 'rgba(14,18,44,.34)', WIN = '#ffd88a', WIN2 = '#ffefb8', BLK = '#1a1626', RED = '#c8463c', GOLD = '#f0c44e', WH = '#f6f1e6', FOAM = '#e8f8f2';

// ---- 繪圖小工具（g＝目前的 2D context）----
let g = null;
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const px = (x, y, c) => rect(x, y, 1, 1, c);
const ell = (cx, cy, rx, ry, c) => { g.fillStyle = c; cx = Math.round(cx); cy = Math.round(cy); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
const line = (x0, y0, x1, y1, c) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = c;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let n = 0; n < 2000; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
const shadow = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, SH);
// 有明暗的球（樹冠、灌木）：左上亮、右下暗、底緣描邊，葉片用低頻雜訊分成一叢叢
function blob(cx, cy, r, P, seed = 0) {
  cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + 0.3) continue;
    const l = (x + y * 1.2) / (r * 1.6) + (vn((cx + x + seed) / 2.2, (cy + y) / 2.2) - 0.5) * 0.7 + (BAY[((cy + y) & 3) * 4 + ((cx + x) & 3)] - 0.5) * 0.28; // 抖色讓明暗交界柔和
    const k = d > r - 1.1 && l > 0.15 ? 0 : l > 0.45 ? 1 : l > -0.05 ? 2 : l > -0.5 ? 3 : 4;
    g.fillStyle = P[k]; g.fillRect(cx + x, cy + y, 1, 1); }
}
// 圓柱（塔、筒倉）：依水平位置上色，左亮右暗
function cyl(x, y, w, h, P) { const L = Math.round(x - w / 2); for (let i = 0; i < w; i++) { const t = i / (w - 1 || 1); rect(L + i, y - h, 1, h, P[t < 0.18 ? 3 : t < 0.55 ? 2 : t < 0.85 ? 1 : 0]); } }
// 房屋：x 置中、y 是地面線；牆高 h、屋頂色帶 roof、牆面色帶 wall
function house(x, y, w = 20, h = 9, roof = S.rr, wall = S.pl, o = {}) {
  const L = Math.round(x - w / 2), rh = o.rh || Math.round(w * 0.45), top = y - h - rh;
  shadow(x + 6, y + 1, w / 2 + 5, 3); rect(L + w, top + 4, 4, y - top - 3, SH);
  rect(L, y - h, w, h, wall[2]); rect(L + w - 3, y - h, 3, h, wall[1]); rect(L, y - 1, w, 1, wall[0]); rect(L, y - h, w, 1, wall[0]);
  // 美術升級第 2 階段：屋簷下陰影帶、木骨柱、牆腳石台、窗框＋窗台、門前台階、屋瓦接縫、屋脊壓條（同 world-map.js）
  rect(L, y - h + 1, w, 1, wall[1]); rect(L, y - 3, w - 3, 1, wall[1]); rect(L, y - 2, w - 3, 1, S.st[2]);
  for (let i = L + 1; i < L + w - 3; i += 7) rect(i, y - h + 2, 1, h - 4, wall[1]);
  for (let wx = L + 3; wx < L + w - 5; wx += 6) if (Math.abs(wx + 1 - x) > 3) { rect(wx - 1, y - h + 2, 5, 5, wall[0]); rect(wx, y - h + 3, 3, 3, o.dark ? '#2a3046' : WIN); px(wx, y - h + 3, o.dark ? '#4a5876' : WIN2); px(wx + 1, y - h + 4, o.dark ? '#2a3046' : '#f0b860'); rect(wx - 1, y - h + 7, 5, 1, wall[3]); }
  rect(x - 1, y - 6, 3, 6, S.wd[1]); px(x, y - 6, S.wd[3]); px(x + 1, y - 3, GOLD); rect(x - 2, y, 5, 1, S.st[2]);
  for (let j = 0; j < rh; j++) { const ins = Math.max(0, 2 - j), ww = w + 4 - ins * 2, xl = L - 2 + ins;
    rect(xl, top + j, ww, 1, j === 0 ? roof[4] : j === rh - 1 ? roof[0] : j % 3 === 0 ? roof[1] : roof[2]);
    if (j > 0 && j < rh - 1) { rect(xl, top + j, 3, 1, roof[3]); rect(xl + ww - 3, top + j, 3, 1, roof[1]);
      if (j % 3) for (let i = xl + 4 + (j % 2) * 2; i < xl + ww - 4; i += 4) px(i, top + j, roof[1]); } }
  rect(L - 2, top, w + 4, 1, roof[4]); for (let i = L; i < L + w; i += 5) px(i, top - 1, roof[3]);
  if (o.chim) { rect(L + w - 6, top - 3, 3, 6, S.st[2]); rect(L + w - 4, top - 3, 1, 6, S.st[1]); }
  return top;
}
function flag(x, y, f, c, len = 12) { line(x, y, x, y - len, S.wd[1]); const w = f % 2;
  rect(x + 1, y - len, 7, 4, c); px(x + 8, y - len + 1 + w, c); px(x + 8, y - len + 2 + w, c); rect(x + 1, y - len + 3, 7, 1, 'rgba(0,0,0,.25)'); }
function smoke(x, y, f, n = 3) { for (let k = 0; k < n; k++) { const s = (f + k * 2) % 6; ell(x + (s >> 1) + Math.round(Math.sin(f + k) * 1), y - s * 3, 2 + (s >> 2), 1 + (s >> 2), `rgba(236,240,240,${0.8 - s * 0.12})`); } }
function tree(x, y, s = 1, P = S.lf, seed = 0) { const r = Math.round(6 * s);
  shadow(x + 4, y + 1, r + 2, Math.max(2, r >> 1)); rect(x - 1, y - 5, 3, 6, S.wd[2]); px(x + 1, y - 5, S.wd[1]); px(x - 1, y - 4, S.wd[3]);
  blob(x - r * 0.55, y - r * 0.9, Math.round(r * 0.62), P, seed + 3); blob(x + r * 0.55, y - r * 0.85, Math.round(r * 0.62), P, seed + 5); blob(x, y - r * 1.35, r, P, seed); }
function pine(x, y, s = 1) { const h = Math.round(16 * s);
  shadow(x + 3, y + 1, 5 * s, 2); rect(x - 1, y - 3, 2, 4, S.wd[1]);
  for (let j = 0; j < h; j++) { const t = j / h, ww = Math.round(1 + t * 6 * s - ((j % 5) === 0 ? 1 : 0));
    for (let i = -ww; i <= ww; i++) px(x + i, y - 3 - h + j, S.pine[i < -ww * 0.3 ? 3 : i > ww * 0.4 ? 1 : 2]); px(x - ww, y - 3 - h + j, S.pine[4]); } }
function palm(x, y) { shadow(x + 4, y + 1, 6, 2); for (let j = 0; j < 14; j++) rect(x + Math.round(Math.sin(j / 5) * 2), y - j, 2, 1, j % 3 ? S.wd[3] : S.wd[2]);
  const tx = x + 2, ty = y - 15; for (const [dx, dy] of [[-8, 3], [8, 3], [-6, -3], [6, -4], [0, -6], [-9, 0], [9, 1]]) { line(tx, ty, tx + dx, ty + dy, S.lf[3]); line(tx, ty + 1, tx + dx, ty + dy + 1, S.lf[1]); } ell(tx, ty, 2, 1, S.lf[2]); }
function bush(x, y, s = 1, P = S.lf) { shadow(x + 2, y + 1, 4 * s, 1); blob(x, y - Math.round(2 * s), Math.round(3.5 * s), P, x); }
function rock(x, y, s = 1) { shadow(x + 2, y + 1, 4 * s, 1); ell(x, y - 2 * s, Math.round(4 * s), Math.round(3 * s), R.rock[2]); ell(x - 1, y - 3 * s, Math.round(2 * s), Math.round(1.5 * s), R.rock[3]); px(x - 2, y - 4 * s, R.rock[4]); rect(x - 3 * s, y, 7 * s, 1, R.rock[0]); }
function flowers(x, y, c) { for (let k = 0; k < 5; k++) { const a = hash(x + k, y), b = hash(y, x + k); px(x + Math.round(a * 8 - 4), y + Math.round(b * 4 - 2), k % 2 ? c : WH); } }
function barrel(x, y) { cyl(x, y, 6, 7, S.wd); rect(x - 3, y - 6, 6, 1, S.st[2]); rect(x - 3, y - 2, 6, 1, S.st[2]); ell(x, y - 7, 2, 1, S.wd[4]); }
function sign(x, y, c = S.wd[3]) { rect(x, y - 9, 1, 9, S.wd[1]); rect(x - 4, y - 12, 10, 5, c); rect(x - 4, y - 8, 10, 1, S.wd[1]); }
function boat(x, y, f, c = WH) { const b = f % 2; ell(x, y + 2, 9, 1, 'rgba(232,248,242,.55)');
  for (let j = 0; j < 4; j++) rect(x - 8 + j, y - 3 + j + b, 17 - j * 2, 1, j === 0 ? S.wd[4] : S.wd[2]);
  line(x, y - 3 + b, x, y - 17 + b, S.wd[1]); for (let j = 0; j < 11; j++) rect(x + 1, y - 16 + j + b, Math.round(j * 0.7) + 1, 1, j < 6 ? c : '#d6d0c4'); }
// ---- 史國專用物件：中式屋頂民房、城牆段、牌坊、竹子 ----
const TILE = ['#1e2430', '#2e3646', '#465266', '#6a7890', '#9aa8bc'], CINN = ['#4a1c1c', '#7a2a24', '#a8382c', '#cc5a3e', '#e88a62'];
function chouse(x, y, w = 22, h = 9, roof = TILE, wall = S.pl) { // 翹角屋簷的民房：屋頂兩端往上翹
  const top = house(x, y, w, h, roof, wall, { rh: Math.round(w * 0.3) }), L = Math.round(x - w / 2);
  px(L - 3, top - 1, roof[3]); px(L - 4, top - 2, roof[4]); px(L + w + 2, top - 1, roof[3]); px(L + w + 3, top - 2, roof[4]); return top; }
function wallSeg(x, y, len, dir = 1) { // 長城一段：磚牆＋垛口，沿 x 往右、每段略升降
  for (let i = 0; i < len; i++) { const X = x + i, Y = y - Math.round(Math.sin(i / 14) * 4 * dir); rect(X, Y - 9, 1, 9, i % 6 < 1 ? S.st[1] : S.st[2]); px(X, Y - 9, S.st[3]); if (i % 4 < 2) rect(X, Y - 11, 1, 2, S.st[2]); rect(X, Y, 1, 1, S.st[0]); } }
function paifang(x, y) { shadow(x + 4, y + 1, 14, 2); for (const dx of [-11, 10]) { rect(x + dx, y - 20, 3, 20, CINN[2]); rect(x + dx + 2, y - 20, 1, 20, CINN[1]); }
  rect(x - 15, y - 24, 31, 4, TILE[2]); rect(x - 15, y - 24, 31, 1, TILE[4]); px(x - 16, y - 25, TILE[4]); px(x + 16, y - 25, TILE[4]); rect(x - 9, y - 19, 19, 3, CINN[3]); rect(x - 4, y - 19, 9, 3, GOLD); }
function bamboo(x, y, s = 1) { const h = Math.round(22 * s); shadow(x + 3, y + 1, 5, 1);
  for (const [dx, hh] of [[-2, h], [1, h - 4], [3, h - 8]]) { for (let j = 0; j < hh; j++) px(x + dx, y - j, j % 6 === 0 ? '#2e5a30' : '#5a9a48'); for (let j = 6; j < hh; j += 6) { line(x + dx, y - j, x + dx + 4, y - j - 2, '#3e7a3a'); line(x + dx, y - j - 1, x + dx - 3, y - j - 3, '#4a8a40'); } } }
function yurt(x, y, c = WH) { shadow(x + 5, y + 1, 11, 2); for (let j = 0; j < 8; j++) rect(x - 9, y - 8 + j, 18, 1, j % 3 ? c : '#c8bca4'); for (let j = 0; j < 6; j++) rect(x - 9 + j * 1.5, y - 14 + j, 18 - j * 3, 1, j ? '#d8ccb4' : '#a08a6a'); rect(x - 2, y - 6, 4, 6, '#8a3a2a'); }

// ---- 各區聚落：static 進靜態層（依 y 排序）、anim 每幀畫 ----
const P0 = (id) => [ax0(id), ay0(id)];
const SET = {}, TOPY = {};
const put = (id, y, d, fp) => { SET[id].st.push({ y, d }); if (fp) occ(...fp); };
// 主地標圖：assets/map/lm-<區>.webp（CF FLUX 生成、像素化），圖底部中央對齊 (x, y)；載不到就回 false
const LMI = {};
await Promise.all(IDS.map((id) => new Promise((ok) => { const im = new Image(); im.onload = () => { LMI[id] = im; ok(); }; im.onerror = ok; im.src = new URL(`assets/map/lm-${id}.webp`, import.meta.url).href; })));
function landmark(id, x, y) { const im = LMI[id]; TOPY[id] = y - (im ? im.height : 60) + 6; if (!im) return false; const L = Math.round(x - im.width / 2), top = y - im.height;
  put(id, y, () => g.drawImage(im, L, top), [L + 8, top + Math.round(im.height * 0.35), L + im.width - 8, y]); LMR.push([im, L, top]); return true; }
const LMR = []; let LMK = null;
function lmMask() { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); LMR.forEach(([im, L, T]) => x.drawImage(im, L, T));
  const d = x.getImageData(0, 0, W, H).data, m = new Uint8Array(N); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) if (d[(y * W + X) * 4 + 3] > 20) m[(y >> 1) * AW + (X >> 1)] = 1; return m; }
function occ(x0, y0, x1, y1) { for (let y = Math.max(0, y0 >> 1); y <= Math.min(AH - 1, y1 >> 1); y++) for (let x = Math.max(0, x0 >> 1); x <= Math.min(AW - 1, x1 >> 1); x++) OCC[y * AW + x] = 1; }
IDS.forEach((id) => (SET[id] = { st: [], anim: [] }));
// 每區：地標圖＋周邊幾間民房（dx, dy, 寬, 屋頂色）＋小物。ponytail: 聚落配置是手排的固定表，改地標尺寸要回來對位置
const HOUSES = {
  xianqin: [[-74, -18, 20, S.wd], [-66, 26, 18, S.wd], [70, 24, 20, S.wd]],
  qinhan: [[-70, 30, 20, TILE], [72, 30, 20, TILE]],
  weijin: [[-72, 22, 20, TILE], [68, 30, 18, S.wd]],
  suitang: [[-80, -20, 22, CINN], [-74, 30, 20, TILE], [78, -18, 22, CINN], [74, 32, 20, TILE]],
  song: [[-76, -16, 20, TILE], [-70, 30, 20, TILE], [74, 28, 20, S.wd]],
  yuan: [],
  ming: [[86, -22, 20, TILE], [98, 38, 20, TILE]],
  qing: [[-80, 26, 22, S.ro], [80, 26, 22, S.ro]],
};
(() => {
  for (const id of IDS) { const [x, y] = P0(id);
    landmark(id, x, y + 14);
    HOUSES[id].forEach(([dx, dy, w, rf], k) => put(id, y + dy, () => chouse(x + dx, y + dy, w, 9, rf, k % 2 ? S.pl : S.ws), [x + dx - w / 2 - 2, y + dy - 22, x + dx + w / 2 + 2, y + dy])); }
  { const [x, y] = P0('xianqin'); // 青銅古原：祭祀小旗、陶罐
    [[-40, 40], [44, 44]].forEach(([dx, dy], k) => { put('xianqin', y + dy, () => rect(x + dx, y + dy - 12, 1, 12, S.wd[1])); SET.xianqin.anim.push((f) => flag(x + dx, y + dy - 2, f + k, RED, 10)); });
    [[-24, 46], [-18, 48], [30, 40]].forEach(([dx, dy]) => put('xianqin', y + dy, () => barrel(x + dx, y + dy))); }
  { const [x, y] = P0('qinhan'); // 長城關城：城牆往兩側延伸、烽火台冒煙
    put('qinhan', y - 30, () => { wallSeg(x - 150, y - 30, 70, 1); wallSeg(x + 80, y - 34, 70, -1); }, [x - 150, y - 46, x - 80, y - 28]); occ(x + 80, y - 50, x + 150, y - 28);
    SET.qinhan.anim.push((f) => { smoke(x - 150, y - 44, f); flag(x + 150, y - 44, f, RED, 10); }); }
  { const [x, y] = P0('weijin'); // 竹林石窟：竹叢圍著
    [[-52, -24], [-40, 44], [40, 46], [54, -26], [-90, 0], [94, 4]].forEach(([dx, dy]) => put('weijin', y + dy, () => bamboo(x + dx, y + dy, 1.1))); }
  { const [x, y] = P0('suitang'); put('suitang', y + 46, () => paifang(x, y + 46), [x - 16, y + 26, x + 16, y + 46]); }
  { const [x, y] = P0('song'); SET.song.anim.push((f) => smoke(x - 82, y - 40, f)); put('song', y + 44, () => sign(x + 30, y + 44, CINN[3])); }
  { const [x, y] = P0('yuan'); [[-70, -10], [-60, 30], [64, -6], [72, 34], [0, 52]].forEach(([dx, dy], k) => put('yuan', y + dy, () => yurt(x + dx, y + dy, k % 2 ? WH : '#ece0c8'), [x + dx - 10, y + dy - 14, x + dx + 10, y + dy]));
    SET.yuan.anim.push((f) => { flag(x - 40, y + 20, f, '#3a6ac8', 14); flag(x + 40, y + 24, f + 1, GOLD, 14); }); }
  { const [x, y] = P0('ming'); SET.ming.anim.push((f) => { boat(BAYC[0] * T - 46, BAYC[1] * T + 4, f, '#e8d8b8'); boat(BAYC[0] * T - 24, BAYC[1] * T + 38, f + 1, '#d8c8a8'); }); }
  { const [x, y] = P0('qing'); put('qing', y + 48, () => paifang(x, y + 48), [x - 16, y + 28, x + 16, y + 48]); }
})();

// 每格歸哪一區：地形分區＋各聚落建物的剪影（高塔超出地形邊界也算該區；迷霧與點擊都用它）。剪影在 buildStatic 補上
const OWN = Int8Array.from(REG);

// ---- 道路：區域中心之間的彎曲土路，過河與過水塘處架木橋 ----
const ROADPTS = [];
for (const [a, b] of ROADS) { const A = [ax0(a), ay0(a)], B = [ax0(b), ay0(b)], dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), bend = (hash(A[0], B[1]) - 0.5) * 0.5;
  const cx = (A[0] + B[0]) / 2 - dy * bend, cy = (A[1] + B[1]) / 2 + dx * bend;
  for (let t = 0; t <= 1; t += 1 / len) { const u = 1 - t, x = u * u * A[0] + 2 * u * t * cx + t * t * B[0], y = u * u * A[1] + 2 * u * t * cy + t * t * B[1]; const i = cellAt(x | 0, y | 0);
    if (i < 0 || REG[i] < 0 || WAT[i] === 2) continue; ROADPTS.push([x, y, WAT[i] === 1 || WAT[i] === 3]); } }
for (const [x, y] of ROADPTS) occ(x - 4, y - 4, x + 4, y + 4);
// 勇者找路用的 4×4 像素格：RD＝土路、BLD＝聚落建物（buildStatic 畫剪影時填）
const GW = W >> 2, GH = H >> 2, RD = new Uint8Array(GW * GH), BLD = new Uint8Array(GW * GH);
for (const [x, y] of ROADPTS) RD[(y >> 2) * GW + (x >> 2)] = 1;

// ---- 樹與小物：在格點上撒，依區域決定種類與密度 ----
const DECOR = [];
for (let gy = 4; gy < H; gy += 9) for (let gx = 4; gx < W; gx += 10) {
  const x = gx + Math.round((hash(gx, gy) - 0.5) * 8), y = gy + Math.round((hash(gy, gx) - 0.5) * 6), i = cellAt(x, y); if (i < 0) continue;
  const r = REG[i]; if (r < 0 || OCC[i] || DL[i] < 3) continue; const id = IDS[r], h = hash(x * 3, y * 7), d = fbm(x / 10, y / 10);
  if (OCC[i + 2] || OCC[i - 2] || (i > AW * 3 && OCC[i - AW * 3])) continue;
  let fn = null;
  if (id === 'weijin') { if (d > 0.4 || h > 0.75) fn = h > 0.6 ? () => bamboo(x, y, 0.8 + h * 0.4) : () => tree(x, y, 0.9, S.lf, x); }
  else if (id === 'qinhan') { if (h > 0.93) fn = () => rock(x, y); else if (d > 0.55 && h > 0.5) fn = () => pine(x, y, 0.9); else if (h > 0.86) fn = () => bush(x, y, 0.9); }
  else if (id === 'xianqin') { if (h > 0.94) fn = () => rock(x, y, 0.8); else if (d > 0.62 && h > 0.5) fn = () => tree(x, y, 0.8, S.lf, x); else if (h > 0.88) fn = () => bush(x, y, 0.8, S.lf); }
  else if (id === 'yuan') { if (h > 0.9) fn = () => flowers(x, y, '#f8e070'); else if (h > 0.86) fn = () => rock(x, y, 0.7); }
  else if (id === 'ming') { if (h > 0.8) fn = () => (DL[i] < 6 ? palm(x, y) : tree(x, y, 0.85, S.lf, x)); }
  else { if (d > 0.58 && h > 0.45) fn = () => tree(x, y, 0.85, S.lf, x); else if (h > 0.9) fn = () => flowers(x, y, id === 'song' ? '#f0c0e0' : '#f07070'); else if (h > 0.85) fn = () => bush(x, y); }
  if (fn) DECOR.push({ y, d: fn, id });
}

// ---- 靜態層（整張只畫一次）----
let STATIC = null, FOGN = null;
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return 0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
function paintTerrain(ctx) {
  const img = ctx.createImageData(W, H), buf = new Uint32Array(img.data.buffer);
  const RP = {}; for (const k in R) RP[k] = R[k].map(rgb); const OC = OCN.map(rgb), RV = RIV.map(rgb), PD = ['#1a3c44', '#24545a', '#2e6a6a', '#5a9a8a', '#a8d8c0'].map(rgb), FM = rgb(FOAM), CL = ['#2a1e30', '#4a3438', '#6e5244', '#8a6c52'].map(rgb);
  // 潟湖／海灣的淺水上限用模糊遮罩算，跟外海之間是漸層不是一圈硬邊
  const LM = new Float32Array(N); for (let i = 0; i < N; i++) LM[i] = WAT[i] === 2 ? 1 : 0; const LG = boxBlur(boxBlur(LM, 4), 4);
  const terr = IDS.map((id) => RP[TER[id]]), RT = new Float32Array(128 * 128).map((_, k) => hash(k & 127, k >> 7)); // 逐像素小雜點用查表
  // 各區權重：每區的遮罩模糊兩次（約 ±10 美術點），交界處兩區色帶漸層過渡
  const LANDR = [], RW = IDS.map((_, q) => { const M = new Float32Array(N); let any = 0; for (let i = 0; i < N; i++) if (REG[i] === q) { M[i] = 1; any = 1; } if (any) LANDR.push(q); return any ? boxBlur(boxBlur(M, 5), 5) : M; });
  for (let py = 0; py < H; py++) for (let pX = 0; pX < W; pX++) {
    const i = (py >> 1) * AW + (pX >> 1), b = BAY[(py & 3) * 4 + (pX & 3)], r = REG[i]; let c;
    if (r < 0) { const d = DO[i], up1 = i >= AW && REG[i - AW] >= 0 && !WAT[i - AW], up2 = i >= 2 * AW && REG[i - 2 * AW] >= 0 && !WAT[i - 2 * AW];
      if (up1) c = CL[(py & 1) ? 2 : 3 - (hash(pX >> 1, py >> 2) > 0.6 ? 1 : 0)];
      else if (up2 && REG[i - AW] < 0) c = CL[(py & 1) ? 0 : 1];
      else if (d === 1 && FN[i] > 0.32) c = FM;
      else { const t = (DOF[i] - 1.2) * 0.44 + (HG[i] - 0.5) * 1.3 + (FN[i] - 0.5) * 0.5 + b * 0.9; c = OC[Math.max(0, Math.min(Math.floor(9 - LG[i] * 4 + b), Math.floor(t)))]; } }
    else if (WAT[i]) { const sh = i >= AW && REG[i - AW] >= 0 && !WAT[i - AW], rim = i + AW < N && !WAT[i + AW];
      if (WAT[i] === 2) { if (DW[i] === 1 && FN[i] > 0.3) c = FM; else { const t = (DOF[i] - 1.2) * 0.44 + (HG[i] - 0.5) * 1.3 + (FN[i] - 0.5) * 0.5 + b * 0.9 + (sh ? 0.8 : 0); c = OC[Math.max(0, Math.min(Math.floor(9 - LG[i] * 4 + b), Math.floor(t)))]; } }
      else if (WAT[i] === 3) { const t = 1.6 + (FN[i] - 0.5) * 1.4 + b - (sh ? 1.3 : 0) + (rim ? 1.5 : 0); c = PD[Math.max(0, Math.min(4, Math.floor(t)))]; }
      else { const t = 1.4 + (FN[i] - 0.5) * 1.6 + b - (sh ? 1.2 : 0) + (rim ? 1.4 : 0); c = RV[Math.max(0, Math.min(4, Math.floor(t)))]; } }
    else { const n = RT[(py & 127) * 128 + ((pX + (py >> 7) * 37) & 127)]; // 草葉（美術升級第 2 階段）：亮點下面一格壓暗
      const b1 = RT[((py * 5 + pX * 3) & 127) * 128 + ((pX + (py >> 3) * 11) & 127)] > 0.962, b0 = RT[(((py - 1) * 5 + pX * 3) & 127) * 128 + ((pX + ((py - 1) >> 3) * 11) & 127)] > 0.962;
      const v = V[i] + (n > 0.985 ? 0.35 : n < 0.012 ? -0.35 : 0) + (b1 ? 0.22 : b0 ? -0.24 : 0);
      const wbank = (i + AW < N && WAT[i + AW] === 1) ? -0.5 : 0, lv = Math.max(0, Math.min(4, Math.floor(v * 5 + b - 0.5 + wbank)));
      if (DL[i] === 1 || (DL[i] === 2 && b > 0.55)) c = RP.sand[lv];
      else if (RW[r][i] >= 0.995) c = terr[r][lv];
      else { // 分區交界：鄰近各區色帶依模糊後的權重混色，不再硬切
        let sr = 0, sg = 0, sb = 0, sw = 0; for (const q of LANDR) { const w = RW[q][i]; if (w < 0.004) continue; const col = terr[q][lv];
          sr += w * (col & 255); sg += w * ((col >>> 8) & 255); sb += w * ((col >>> 16) & 255); sw += w; }
        c = sw ? (0xff000000 | (Math.round(sb / sw) << 16) | (Math.round(sg / sw) << 8) | Math.round(sr / sw)) : terr[r][lv]; } }
    buf[py * W + pX] = c;
  }
  ctx.putImageData(img, 0, 0);
}
// 過河處的木拱橋：BRIDGES 是道路連續過水的一段，兩頭各多搭 9 像素到岸上。先畫水面影子，再畫橋面木板、兩側紅欄杆
const BRIDGES = ROADPTS.reduce((o, q, k) => { if (q[2]) { if (k && ROADPTS[k - 1][2]) o[o.length - 1].push(q); else o.push([q]); } return o; }, []);
function bridge(run) {
  const [ax, ay] = run[0], [bx, by] = run[run.length - 1], L0 = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L0, uy = (by - ay) / L0, L = L0 + 18, flat = Math.abs(ux) > 0.7;
  const at2 = (s, w) => [ax + ux * (s - 9) - uy * w, ay + uy * (s - 9) + ux * w], hump = (s) => Math.sin(s / L * Math.PI) * (flat ? 5 : 2);
  for (let s = 0; s <= L; s += 0.5) for (let w = -6; w <= 6; w += 0.5) { const [x, y] = at2(s, w), X = Math.round(x) + 2, Y = Math.round(y) + 5, i = cellAt(X, Y); if (i >= 0 && WAT[i]) px(X, Y, '#1f4f78'); }
  const rail = (w) => { for (let s = 0; s <= L; s += 0.5) { const [x, y] = at2(s, w), X = Math.round(x), Y = Math.round(y - hump(s)), post = s % 8 < 1.5 || s > L - 1.5;
    if (flat) { rect(X, Y - 5, 1, 1, '#e0604a'); rect(X, Y - 4, 1, 1, '#a8322a'); if (post) rect(X, Y - 6, 1, 7, '#7c2420'); else px(X, Y - 1, '#a8322a'); }
    else { rect(X - 1, Y - 3, 2, 2, post ? '#e0604a' : '#a8322a'); if (post) rect(X - 1, Y - 4, 2, 5, '#7c2420'); } } };
  if (flat) rail(-6);
  for (let s = 0; s <= L; s += 0.5) for (let w = -6; w <= 6; w += 0.5) { const [x, y] = at2(s, w), k = s % 4;
    px(Math.round(x), Math.round(y - hump(s)), Math.abs(w) > 5.4 ? S.wd[1] : k < 1 ? S.wd[2] : k < 2 ? S.wd[4] : S.wd[3]); }
  if (flat) { for (let s = 0; s <= L; s += 0.5) { const [x, y] = at2(s, 6); rect(Math.round(x), Math.round(y - hump(s)) + 1, 1, 2, S.wd[0]); } } else rail(-6);
  rail(6);
}
function buildStatic() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d');
  paintTerrain(g);
  for (const [x, y] of ROADPTS) { g.fillStyle = '#7a5a3e'; g.fillRect(Math.round(x) - 4, Math.round(y) - 3, 9, 7); }
  for (const [x, y] of ROADPTS) { const X = Math.round(x), Y = Math.round(y); rect(X - 3, Y - 2, 7, 5, '#c9a36c'); if (hash(X, Y) > 0.8) px(X + 1, Y, '#e6cc94'); if (hash(Y, X) > 0.85) px(X - 1, Y + 1, '#9c7a52'); }
  BRIDGES.forEach(bridge);
  const items = [...DECOR, ...IDS.flatMap((id) => SET[id].st)].sort((a, b) => a.y - b.y);
  // 物件畫在獨立圖層，光影（投影、環境光遮蔽、輪廓光、雲影）由 map-light.js 算好再疊回地面（美術升級第 2 階段）
  const ob = document.createElement('canvas'); ob.width = W; ob.height = H; const g0 = g; g = ob.getContext('2d', { willReadFrequently: true });
  for (const o of items) o.d();
  g = g0; lightPass(g, ob, W, H, CLOUDSH);
  // 雲：海面上幾朵，底下有影子
  for (const [x, y, s] of [[40, 130, 1], [740, 236, 0.8], [24, 720, 0.85], [736, 650, 0.7]]) {
    ell(x + 16, y + 30, 34 * s, 8 * s, 'rgba(8,20,48,.25)');
    for (const [dx, dy, r] of [[-22, 2, 12], [0, -6, 16], [22, 0, 13], [8, 6, 12], [-10, 6, 11]]) blob(x + dx * s, y + dy * s, Math.round(r * s), ['#b8c4dc', '#d4dcec', '#e8eef6', '#f6f8fc', '#ffffff'], x); }
  STATIC = cv;
  // 聚落剪影：每區的建物單獨畫在遮罩上，有畫到的美術點歸該區
  const mk = document.createElement('canvas'); mk.width = W; mk.height = H; g = mk.getContext('2d', { willReadFrequently: true });
  IDS.forEach((id, r) => { g.clearRect(0, 0, W, H); SET[id].st.forEach((o) => o.d()); SET[id].anim.forEach((a) => a(0));
    const X0 = Math.max(0, ax0(id) - 160), Y0 = Math.max(0, ay0(id) - 130), w = Math.min(W, ax0(id) + 160) - X0, h = Math.min(H, ay0(id) + 100) - Y0, d = g.getImageData(X0, Y0, w, h).data;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 90 || d[((y + 1) * w + x + 1) * 4 + 3] > 90) { const i = cellAt(X0 + x, Y0 + y); if (i >= 0) { OWN[i] = r; BLD[((Y0 + y) >> 2) * GW + ((X0 + x) >> 2)] = 1; } } });
  // 迷霧雜訊：一次算好
  FOGN = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i % AW, y = (i / AW) | 0; FOGN[i] = fbm(x / 1.6 + 300, y / 1.6); }
  LMK = lmMask();
}

// ---- 勇者與驚嘆號 ----
function hero(x, y, bob) { y -= bob; shadow(x + 1, y + 1, 7, 2);
  rect(x - 4, y - 6, 3, 6, S.wd[1]); rect(x + 1, y - 6, 3, 6, S.wd[1]); rect(x - 5, y - 16, 11, 10, '#3b8a5c'); rect(x - 5, y - 16, 3, 10, '#5aae78'); rect(x + 3, y - 16, 3, 10, '#2a6a44');
  rect(x - 5, y - 8, 11, 2, S.wd[2]); px(x, y - 8, GOLD); rect(x - 7, y - 15, 2, 7, '#f3c9a0'); rect(x + 6, y - 15, 2, 7, '#e0b088');
  rect(x - 5, y - 27, 11, 11, '#f3c9a0'); rect(x + 3, y - 27, 3, 11, '#e0b088'); rect(x - 6, y - 29, 13, 5, S.wd[2]); rect(x - 6, y - 26, 2, 6, S.wd[2]); px(x - 2, y - 22, BLK); px(x + 2, y - 22, BLK); px(x - 2, y - 23, BLK); px(x + 2, y - 23, BLK);
  rect(x + 8, y - 22, 1, 14, '#d8dce8'); rect(x + 7, y - 9, 3, 1, GOLD); }
function mark(x, y) { rect(x - 5, y - 20, 11, 21, BLK); rect(x - 4, y - 19, 9, 12, GOLD); rect(x - 4, y - 5, 9, 4, GOLD); rect(x - 2, y - 17, 4, 8, '#fff3b0'); rect(x - 2, y - 4, 4, 2, '#fff3b0'); }

// ---- 勇者換區路線（finJ）：在 4×4 像素格上找最便宜的路（Dial 演算法）：土路 1、草地 8、海 9（畫成坐船）、河湖 20（盡量走橋）、
// 建物腳下和名牌會蓋到勇者的地方 +60、沒開放的區 +6。起訖都是勇者平常站的位置（區域中心 standX,+22），
// 不再從區中心出發穿過城塞屋頂、也不會一路被名牌蓋住（finH3 待人工）。avoid＝名牌在地圖上的範圍 [x0,y0,x1,y1]（像素，world.js 依螢幕量）。
// 回傳勇者腳下的點 [x, y, 在海上]，約 1 像素一點；在海上那段由 draw 畫成小船
export function route(a, b, can = () => true, avoid = []) {
  if (!LAYOUT[a] || !LAYOUT[b] || a === b) return [];
  const n = GW * GH, C = new Uint16Array(n), p0 = [ax0(a) + standX(a), ay0(a) + 22], p1 = [ax0(b) + standX(b), ay0(b) + 22];
  // 手機名牌大、整段路都被壓住：避開會繞一大圈，改成不避名牌、土路只比草地便宜一點，走最短的路
  const big = avoid.some((t) => t[2] - t[0] > 140), road = big ? 6 : 1; if (big) avoid = [];
  for (let j = 0; j < n; j++) { const x = (j % GW) * 4 + 2, y = ((j / GW) | 0) * 4 + 2, i = cellAt(x, y), r = REG[i], sea = r < 0 || WAT[i] === 2, riv = !sea && (WAT[i] || (!RD[j] && [[-4, -4], [4, -4], [-4, 4], [4, 4]].some(([u, v]) => WAT[cellAt(x + u, y + v)] === 1))); // 貼著河岸的格子也算河
    if (riv) { C[j] = RD[j] ? road : 2000; continue; } // 過河只走橋：橋面不受名牌、未開放區加成，其餘河水貴到不會選
    C[j] = (RD[j] ? road : sea ? 9 : 8) + (BLD[j] ? 60 : avoid.some(([x0, y0, x1, y1]) => x > x0 - 9 && x < x1 + 7 && y > y0 && y < y1 + 29) ? 60 : 0)
      + (!sea && IDS[r] !== a && IDS[r] !== b && !can(IDS[r]) ? 6 : 0); }
  const s = (p0[1] >> 2) * GW + (p0[0] >> 2), e = (p1[1] >> 2) * GW + (p1[0] >> 2), D = new Int32Array(n).fill(2e9), P = new Int32Array(n).fill(-1), Q = [[s]]; D[s] = 0;
  done: for (let d = 0; d < Q.length; d++) for (const j of Q[d] || []) { if (D[j] !== d) continue; if (j === e) break done;
    const x = j % GW, y = (j / GW) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, k = Y * GW + X; if ((!dx && !dy) || X < 0 || Y < 0 || X >= GW || Y >= GH) continue;
      const nd = d + C[k] * (dx && dy ? 14 : 10); if (nd < D[k]) { D[k] = nd; P[k] = j; (Q[nd] ||= []).push(k); } } }
  const c = []; for (let j = e; j >= 0; j = P[j]) c.unshift([(j % GW) * 4 + 2, ((j / GW) | 0) * 4 + 2]); c[0] = p0; c[c.length - 1] = p1;
  // 格子路線鋸齒：前後各 2 格平均一次；再補成約 1 像素一點。海上的點放三份：船慢一點，看得出在坐船
  const wet = (q) => { const i = cellAt(q[0], q[1]); return i >= 0 && WAT[i] && WAT[i] !== 2; }; // 橋上和橋頭不平均，免得切過橋角踩到水
  const sm = c.map((q, k) => { if (!k || k === c.length - 1 || c.slice(Math.max(0, k - 2), k + 3).some(wet)) return q; const w = c.slice(Math.max(0, k - 2), k + 3); return [w.reduce((t, v) => t + v[0], 0) / w.length, w.reduce((t, v) => t + v[1], 0) / w.length]; });
  const out = [];
  for (let k = 1; k < sm.length; k++) { const [x0, y0] = sm[k - 1], [x1, y1] = sm[k], L = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let t = 0; t < L; t++) { const x = x0 + (x1 - x0) * t / L, y = y0 + (y1 - y0) * t / L, i = cellAt(x | 0, y | 0), sea = i < 0 || REG[i] < 0 || WAT[i] === 2 || (WAT[i] === 1 && x < 140); /* 出海口那段也是坐船 */ for (let m = sea ? 3 : 1; m--;) out.push([x, y, sea]); } }
  out.push([...p1, false]); return out;
}

export function makeMap(canvas) {
  // 地圖本體永遠畫在 768×1152 的離屏畫布（src）；顯示用的 canvas 依實際裝置像素重設大小再貼上去：
  // 整數倍直接最近鄰放大；非整數倍先最近鄰放大到上一個整數倍、再平滑縮到螢幕大小（sharp-bilinear），
  // 像素大小一致、線條不會斷，也不會整張糊掉。縮小（例如 1366 寬）一律平滑縮小，細線不會被抽掉。
  canvas.width = W; canvas.height = H;
  if (!STATIC) buildStatic();
  const src = document.createElement('canvas'); src.width = W; src.height = H;
  const ctx = src.getContext('2d'), out = canvas.getContext('2d'), base = document.createElement('canvas'); base.width = W; base.height = H;
  let key = '', up = null;
  function present() {
    const dw = canvas.width, dh = canvas.height, n = Math.round(dw / W);
    if (n >= 1 && dw === W * n && dh === H * n) { out.imageSmoothingEnabled = false; out.drawImage(src, 0, 0, dw, dh); return; }
    const k = Math.max(1, Math.ceil(dw / W - 0.001)); let s = src;
    if (k > 1) { if (!up || up.width !== W * k) { up = document.createElement('canvas'); up.width = W * k; up.height = H * k; }
      const ug = up.getContext('2d'); ug.imageSmoothingEnabled = false; ug.drawImage(src, 0, 0, W * k, H * k); s = up; }
    out.imageSmoothingEnabled = true; out.imageSmoothingQuality = 'high'; out.drawImage(s, 0, 0, dw, dh);
  }
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(([e]) => { if (!canvas.isConnected) { ro.disconnect(); return; }
      // 裝置像素尺寸：devicePixelContentBoxSize 最準（分數縮放也對得上），但有些環境回報的是 CSS 像素，跟 dpr 換算差太多就改用換算值
      const d = e.devicePixelContentBoxSize?.[0], cw = Math.round(e.contentRect.width * devicePixelRatio), ch = Math.round(e.contentRect.height * devicePixelRatio);
      const ok = d && Math.abs(d.inlineSize - cw) <= 2 && Math.abs(d.blockSize - ch) <= 2, dw = ok ? d.inlineSize : cw, dh = ok ? d.blockSize : ch;
      if (!dw || !dh) return; if (canvas.width !== dw || canvas.height !== dh) { canvas.width = dw; canvas.height = dh; } present(); });
    try { ro.observe(canvas, { box: 'device-pixel-content-box' }); } catch { ro.observe(canvas); }
  }
  function buildBase(open) {
    g = base.getContext('2d'); g.drawImage(STATIC, 0, 0);
    for (const id of IDS) if (!open[id]) SET[id].anim.forEach((a) => a(0)); // 未開放區的動畫物件停在第 0 幀，壓在迷霧底下
    // 迷霧：未開放區（含整個聚落範圍）蓋上暗藍與霧絲。遮罩先模糊成濃度場，邊緣是羽化漸層（約 20 像素）而不是一格一格的硬邊；
    // 濃度與霧絲都逐像素雙線性內插，沒有抖色雜點
    const closed = IDS.map((id) => !open[id]), M = new Float32Array(N), FOGC = [30, 36, 62], MISTC = [205, 216, 232]; let any = 0;
    for (let i = 0; i < N; i++) { const r = OWN[i]; if (r >= 0 && closed[r]) { M[i] = 1; any = 1; } }
    if (!any) return;
    const A = boxBlur(boxBlur(M, 5), 5), img = g.getImageData(0, 0, W, H), d = img.data;
    for (let py = 0; py < H; py++) { const fy = Math.max(0, Math.min(AH - 1.001, (py - 0.5) / 2)), y0 = fy | 0, ty = fy - y0;
      for (let pX = 0; pX < W; pX++) { const fx = Math.max(0, Math.min(AW - 1.001, (pX - 0.5) / 2)), x0 = fx | 0, tx = fx - x0, j = y0 * AW + x0;
        const a00 = A[j], a10 = A[j + 1], a01 = A[j + AW], a11 = A[j + AW + 1]; if (a00 + a10 + a01 + a11 < 0.02) continue;
        const raw = (a00 * (1 - tx) + a10 * tx) * (1 - ty) + (a01 * (1 - tx) + a11 * tx) * ty, a = sstep(0.1, 0.78, raw); if (a <= 0) continue;
        const f = (FOGN[j] * (1 - tx) + FOGN[j + 1] * tx) * (1 - ty) + (FOGN[j + AW] * (1 - tx) + FOGN[j + AW + 1] * tx) * ty, w = sstep(0.52, 0.8, f) * 0.26 * a;
        const p = (py * W + pX) * 4, L = d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11, ds = 0.45 * a, dk = 0.6 * a;
        for (let c = 0; c < 3; c++) { let v = d[p + c] + (L - d[p + c]) * ds; v = v * (1 - dk) + FOGC[c] * dk; d[p + c] = v * (1 - w) + MISTC[c] * w; } } }
    g.putImageData(img, 0, 0);
  }
  return {
    draw({ open, marks, hero: heroId, frame, walk }) { // walk＝換區走路中的位置 { x, y, sea, step }
      const k = JSON.stringify(open); if (k !== key) { key = k; buildBase(open); }
      g = ctx; ctx.drawImage(base, 0, 0);
      for (const id of IDS) if (open[id]) SET[id].anim.forEach((a) => a(frame));
      const bob = frame % 2;
      for (const id of marks) if (LAYOUT[id]) mark(ax0(id) + 26, TOPY[id] - 4 - bob);
      if (walk) { const X = Math.round(walk.x), Y = Math.round(walk.y); if (walk.sea) { boat(X + 2, Y + 2, walk.step); hero(X - 4, Y - 2, 0); } else hero(X, Y, walk.step % 2 * 2); }
      else { const hid = LAYOUT[heroId] ? heroId : 'xianqin'; hero(ax0(hid) + standX(hid), ay0(hid) + 22, bob); }
      present();
    },
    regionAt(clientX, clientY) { const b = canvas.getBoundingClientRect(); const i = cellAt(Math.floor((clientX - b.left) / b.width * W), Math.floor((clientY - b.top) / b.height * H)); return i < 0 || OWN[i] < 0 ? null : IDS[OWN[i]]; },
    tagPos(id) { return { left: ax0(id) / W * 100, top: (ay0(id) + 28) / H * 100 }; },
  };
}
