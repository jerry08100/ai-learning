// 地圖光影（美術升級第 2 階段，2026-12-04）：world-map.js、earth-map.js 共用，靜態層只算一次。
// 物件（建物、樹、山、小物）先畫在獨立圖層 ob，這裡依物件剪影：
//   地面：往右下拉長的柔和投影（太陽在左上，跟小劇場場景同光向）＋貼地的環境光遮蔽；
//   物件：左上緣暖色輪廓光、右下緣壓暗一點，再疊回地面；
//   最後整張疊幾團飄過的雲影（大範圍明暗層次）。
// 判定（區域、點擊、迷霧）不看這一層，只改顏色。
const blur = (A, w, h, r) => { // 方框模糊（水平、垂直各一次，滑動總和）
  const t = new Float32Array(A.length), o = new Float32Array(A.length), s = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) { const b = y * w; let a = 0; for (let x = -r; x <= r; x++) a += A[b + Math.max(0, Math.min(w - 1, x))];
    for (let x = 0; x < w; x++) { t[b + x] = a * s; a += A[b + Math.min(w - 1, x + r + 1)] - A[b + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let a = 0; for (let y = -r; y <= r; y++) a += t[Math.max(0, Math.min(h - 1, y)) * w + x];
    for (let y = 0; y < h; y++) { o[y * w + x] = a * s; a += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  return o; };

// clouds：[x, y, rx, ry] 雲影位置（像素）
export function lightPass(ctx, ob, W, H, clouds = []) {
  const AW = W >> 1, AH = H >> 1, N = AW * AH;
  const og = ob.getContext('2d', { willReadFrequently: true }), od = og.getImageData(0, 0, W, H), o = od.data;
  // 剪影（2×2 像素一格；半透明的橢圓影子不算）
  const M = new Float32Array(N);
  for (let i = 0; i < N; i++) M[i] = o[(((i / AW) | 0) * 2 * W + (i % AW) * 2) * 4 + 3] > 200 ? 1 : 0;
  // 投影：往左上找 7 格內最近的物件，越近越濃
  const S = new Float32Array(N);
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    if (M[y * AW + x]) continue;
    for (let k = 1; k <= 7; k++) { const sx = x - k, sy = y - Math.round(k * 0.55); if (sx < 0 || sy < 0) break; if (M[sy * AW + sx]) { S[y * AW + x] = 1 - (k - 1) / 8; break; } } }
  const SB = blur(blur(S, AW, AH, 1), AW, AH, 1), AO = blur(blur(M, AW, AH, 2), AW, AH, 2);
  const img = ctx.getImageData(0, 0, W, H), d = img.data;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = (py >> 1) * AW + (px >> 1), s = Math.min(0.55, SB[i] * 0.38 + AO[i] * 0.2); if (s < 0.01) continue;
    const p = (py * W + px) * 4; d[p] = d[p] * (1 - s) + 24 * s; d[p + 1] = d[p + 1] * (1 - s) + 28 * s; d[p + 2] = d[p + 2] * (1 - s) + 64 * s; }
  ctx.putImageData(img, 0, 0);
  // 物件輪廓光：左上 2 像素外是空的＝受光邊（暖亮）；右下 2 像素外是空的＝背光邊（壓暗偏藍）
  const A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : o[(y * W + x) * 4 + 3]);
  const lit = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = o[(y * W + x) * 4 + 3]; if (a < 200) continue;
    lit[y * W + x] = A(x - 2, y - 2) < 60 || A(x - 1, y - 2) < 60 ? 1 : A(x + 2, y + 2) < 60 ? 2 : 0; }
  for (let q = 0; q < W * H; q++) { const p = q * 4;
    if (lit[q] === 1) { o[p] += (255 - o[p]) * 0.3; o[p + 1] += (236 - o[p + 1]) * 0.26; o[p + 2] += (190 - o[p + 2]) * 0.16; }
    else if (lit[q] === 2) { o[p] *= 0.84; o[p + 1] *= 0.85; o[p + 2] = o[p + 2] * 0.9 + 6; } }
  og.putImageData(od, 0, 0);
  ctx.drawImage(ob, 0, 0);
  // 雲影：大片柔和的暗斑，地圖有一塊亮一塊暗的層次
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  for (const [x, y, rx, ry] of clouds) { ctx.setTransform(1, 0, 0, ry / rx, 0, y - y * ry / rx);
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(120,130,175,.55)'); gr.addColorStop(0.55, 'rgba(160,170,205,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2); }
  ctx.restore();
}
