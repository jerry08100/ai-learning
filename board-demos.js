// 小劇場白板的手做示意（美術升級第 2 版樣張搬過來）：key 是那段 talk 的第一句台詞，值是 (K) => 每句一組 { labels, draw(t) }。
// 台詞改了就對不上、自動退回 stage.js 的通用示意（照畫面指令畫），不會畫錯課。
// 白板是 160×99 像素格；labels＝[x, y, 文字, 樣式(h 標題／s 小字／t 青／r 紅／a 琥珀), 延遲秒]，draw(t)＝這句開始後 t 秒的畫面。
export const DEMOS = {
  // ai-lessons.json → k-cnn-rnn-transformer 第一段 talk（7 句）
  '工廠的瑕疵檢測要用哪種網路？': (K) => {
    const { R, F, Ln, Arrow, Circ, INK, BLU, TEAL, RED, AMB, GRY, LG } = K;
    const LSHAPE = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 6], [2, 6], [3, 6], [4, 6]];
    const Shape = (x, y, c, rot = 0, s = 1) => LSHAPE.forEach(([a, b]) => { let p = a, q = b; for (let k = 0; k < rot; k++) [p, q] = [6 - q, p]; R(x + p * s, y + q * s, s, s, c); });
    // 8×8 影像（中間一塊零件）× 3×3 拉普拉斯核 → 6×6 特徵圖（亮的地方就是邊緣）
    const IMG = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => (r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 1 : 0)));
    const FMAP = Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => { let s = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += IMG[r + i][c + j] * (i === 1 && j === 1 ? 8 : -1); return Math.min(1, Math.abs(s) / 5); }));
    const heat = (v) => (v <= 0 ? '#e6eaf3' : v < 0.5 ? '#f0c36a' : v < 0.9 ? '#e08a2a' : RED);
    return [
      { labels: [[80, 7, '輸入是影像，該用哪種網路？', 'h'], [38, 88, '相機拍下產品', 's', 0.2], [56, 40, '刮痕？', 'r', 0.4], [125, 27, 'CNN？', '', 0.6], [125, 49, 'RNN？', '', 0.75], [125, 71, 'Transformer？', '', 0.9]],
        draw(t) {
          R(14, 16, 14, 9, INK); Circ(21, 20, 2, LG, true); R(17, 14, 5, 2, INK);
          for (let k = 0; k < 6; k++) Ln(18, 26, 12 + k * 6, 44, TEAL, 1);
          R(10, 46, 46, 22, GRY); F(10, 46, 46, 22, INK); R(14, 50, 38, 2, '#b8bfd3');
          if (t % 1.2 < 0.8) { Ln(30, 54, 42, 62, RED); Ln(31, 54, 43, 62, RED); }
          Ln(6, 71, 66, 71, INK); for (let x = 6 + (t * 10) % 8; x < 66; x += 8) Circ(Math.round(x), 74, 1, INK);
          Arrow(68, 49, 90, 49, AMB);
          const hi = Math.floor(t / 0.7) % 3;
          [20, 42, 64].forEach((y, k) => { if (k === hi) R(96, y, 58, 15, 'rgba(20,131,127,.18)'); F(96, y, 58, 15, k === hi ? TEAL : INK); });
        } },
      { labels: [[80, 7, '卷積：3×3 卷積核在圖上滑動', 'h'], [32, 78, '輸入影像', '', 0.2], [80, 37, '3×3 卷積核', 't', 0.4], [80, 57, '每次只看一小塊', 's', 0.5], [124, 71, '特徵圖', 'a', 0.7], [124, 81, '邊緣亮起來', 'a', 0.8], [80, 92, '同一個核掃過整張圖', 's', 0.9]],
        draw(t) {
          const k = Math.min(35, Math.floor((t % 13) / 0.32)), kr = Math.floor(k / 6), kc = k % 6;
          IMG.forEach((row, r) => row.forEach((v, c) => R(8 + c * 6, 22 + r * 6, 5, 5, v ? BLU : LG)));
          for (let i = 0; i < 36; i++) { const r = Math.floor(i / 6), c = i % 6; R(106 + c * 6, 28 + r * 6, 5, 5, i <= k ? heat(FMAP[r][c]) : '#eef1f7'); }
          F(105, 27, 37, 37, INK);
          R(8 + kc * 6 - 1, 22 + kr * 6 - 1, 19, 19, 'rgba(20,131,127,.22)'); F(8 + kc * 6 - 1, 22 + kr * 6 - 1, 19, 19, TEAL, 2);
          F(106 + kc * 6 - 1, 28 + kr * 6 - 1, 7, 7, TEAL);
          Ln(8 + kc * 6 + 9, 22 + kr * 6 + 9, 106 + kc * 6 + 2, 28 + kr * 6 + 2, TEAL, 2);
        } },
      { labels: [[80, 7, '邊緣 → 紋理 → 零件 → 物件', 'h'], [19, 62, '邊緣', '', 0.1], [59, 62, '紋理', '', 0.9], [99, 62, '零件', '', 1.7], [139, 62, '物件', 'a', 2.5], [16, 88, '淺層', 's', 2.8], [144, 88, '深層', 's', 2.8]],
        draw(t) {
          const X = [4, 44, 84, 124], Y = 24;
          X.forEach((x, i) => { if (t <= i * 0.8) { for (let k = 0; k < 30; k += 3) { R(x + k, Y, 1, 1, GRY); R(x + k, Y + 29, 1, 1, GRY); R(x, Y + k, 1, 1, GRY); R(x + 29, Y + k, 1, 1, GRY); } return; }
            F(x, Y, 30, 30, i === 3 && t > 3.2 && t % 1 < 0.6 ? AMB : INK); if (i < 3) Arrow(x + 32, Y + 15, x + 41, Y + 15, AMB); });
          { const x = 4, y = Y; Ln(x + 5, y + 7, x + 13, y + 7, INK); Ln(x + 19, y + 4, x + 19, y + 12, INK); Ln(x + 5, y + 16, x + 11, y + 24, INK); Ln(x + 17, y + 24, x + 24, y + 17, INK); }
          if (t > 0.8) { const x = 44, y = Y; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) R(x + 4 + i * 2, y + 4 + j * 2, 2, 2, INK);
            for (let i = 0; i < 4; i++) Ln(x + 16, y + 4 + i * 3, x + 25, y + 4 + i * 3, BLU); for (let i = 0; i < 9; i += 2) for (let j = 0; j < 9; j += 3) R(x + 5 + i, y + 17 + j, 1, 1, TEAL); }
          if (t > 1.6) { const x = 84, y = Y; Circ(x + 8, y + 20, 5, INK); Circ(x + 8, y + 20, 1, INK, true); F(x + 15, y + 5, 11, 8, BLU); Ln(x + 15, y + 17, x + 27, y + 17, INK); Ln(x + 27, y + 17, x + 27, y + 24, INK); }
          if (t > 2.4) { const x = 124, y = Y; R(x + 4, y + 9, 13, 7, BLU); R(x + 3, y + 15, 24, 7, BLU); R(x + 6, y + 10, 4, 4, LG); R(x + 11, y + 10, 4, 4, LG); Circ(x + 9, y + 23, 3, INK, true); Circ(x + 21, y + 23, 3, INK, true); }
          if (t > 2.8) Arrow(26, 88, 134, 88, GRY);
        } },
      { labels: [[80, 7, '池化：每 2×2 只留最大值', 'h'], [84, 41, '取最大值', 'a', 0.3], [34, 80, '4×4', 's', 0.2], [128, 72, '2×2', 's', 4.2], [128, 84, '每格視野變大', 't', 4.4],
          ...[[1, 3, 2, 0], [5, 2, 1, 4], [0, 1, 6, 2], [2, 3, 1, 1]].flatMap((row, r) => row.map((v, c) => [16 + c * 12, 30 + r * 12, String(v), [[1, 0], [1, 3], [3, 1], [2, 2]].some(([a, b]) => a === r && b === c) ? 'a' : '', 0.1])),
          ...[['5', 0], ['4', 1], ['3', 2], ['6', 3]].map(([v, i]) => [120 + (i % 2) * 16, 40 + Math.floor(i / 2) * 16, v, 'a', i + 1.1])],
        draw(t) {
          const COL = ['rgba(20,131,127,.25)', 'rgba(217,138,26,.25)', 'rgba(61,90,153,.25)', 'rgba(192,57,43,.22)'], q = Math.floor(t);
          for (let i = 0; i < 4; i++) { const x = 10 + (i % 2) * 24, y = 24 + Math.floor(i / 2) * 24; if (i <= q) R(x, y, 24, 24, COL[i]); }
          for (let r = 0; r <= 4; r++) { R(10, 24 + r * 12, 49, 1, INK); R(10 + r * 12, 24, 1, 49, INK); }
          if (q < 4) { const x = 10 + (q % 2) * 24, y = 24 + Math.floor(q / 2) * 24; F(x - 1, y - 1, 27, 27, AMB, 2); }
          Arrow(62, 48, 104, 48, AMB);
          for (let i = 0; i < 4; i++) { const x = 112 + (i % 2) * 16, y = 32 + Math.floor(i / 2) * 16; R(x, y, 16, 16, i < q || q >= 4 ? COL[i] : '#eef1f7'); }
          for (let r = 0; r <= 2; r++) { R(112, 32 + r * 16, 33, 1, INK); R(112 + r * 16, 32, 1, 33, INK); }
        } },
      { labels: [[80, 7, '每個神經元要連幾格？', 'h'], [40, 62, '全連接', '', 0.2], [40, 74, '每一格都連', '', 0.2], [40, 87, '36 條線', 'r', 1.3], [120, 62, '卷積', 't', 0.4], [120, 74, '只連一小塊', 't', 0.4], [120, 87, '9 條線', 't', 1.3]],
        draw(t) {
          const n = Math.min(36, Math.floor(t * 28));
          for (const [gx, nx, local] of [[10, 66, false], [90, 146, true]]) {
            for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const inWin = r >= 1 && r <= 3 && c >= 1 && c <= 3; R(gx + c * 6, 22 + r * 6, 5, 5, local && inWin ? '#9ad7d1' : LG); }
            let k = 0; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const inWin = r >= 1 && r <= 3 && c >= 1 && c <= 3; if (local && !inWin) continue; if (k++ < n) Ln(gx + c * 6 + 2, 22 + r * 6 + 2, nx - 4, 40, local ? TEAL : '#8b93b0'); }
            if (local) F(gx + 5, 27, 19, 19, TEAL, 2);
            Circ(nx, 40, 4, local ? TEAL : INK, true);
          }
          for (let y = 18; y < 90; y += 3) R(80, y, 1, 1, GRY);
        } },
      { labels: [[80, 7, '參數共享：同一組權重重複用', 'h'], [30, 78, '同一組權重', 't', 1.6],
          [109, 25, '全連接 64×64×16', '', 0.3], [109, 46, '＝65,536 個權重', 'r', 0.9], [109, 59, '卷積 3×3×16', '', 1.2], [109, 80, '＝144 個權重', 't', 1.6], [109, 92, '差約 455 倍', 'a', 2.2]],
        draw(t) {
          const KR = [[AMB, TEAL, AMB], [TEAL, RED, TEAL], [AMB, TEAL, AMB]];
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) R(6 + c * 6, 22 + r * 6, 5, 5, LG);
          [[0, 0], [0, 5], [5, 0], [5, 5]].forEach(([r0, c0], i) => { if (t < 0.3 + i * 0.3) return;
            for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) R(6 + (c0 + b) * 6, 22 + (r0 + a) * 6, 5, 5, KR[a][b]); F(6 + c0 * 6 - 1, 22 + r0 * 6 - 1, 19, 19, INK); });
          const g = Math.min(1, Math.max(0, (t - 0.4) / 1)); R(64, 31, 90 * g, 8, RED); F(64, 31, 90, 8, INK);
          R(64, 65, 1, 8, TEAL); F(64, 65, 90, 8, GRY);
        } },
      { labels: [[80, 7, '平移會跟著移，旋轉縮放不會', 'h'], [86, 22, '輸入', 's', 0.2], [86, 46, '特徵圖', 's', 0.3], [86, 68, '池化後', 's', 0.4],
          [40, 84, '平移：特徵跟著移', 't', 0.8], [40, 94, '池化後近似不變', 'a', 1.2], [134, 50, '旋轉：不行', 'r', 1.6], [134, 89, '縮放：不行', 'r', 1.9]],
        draw(t) {
          const off = Math.round((Math.sin(t * 1.3) * 0.5 + 0.5) * 50);
          F(4, 14, 66, 18, INK); Shape(8 + off, 19, BLU);
          Arrow(36, 33, 36, 39, TEAL);
          F(4, 40, 66, 13, INK); R(7 + off, 42, 8, 9, 'rgba(20,131,127,.55)'); R(9 + off, 44, 4, 5, TEAL);
          Arrow(36, 54, 36, 61, TEAL);
          R(30, 62, 13, 13, t % 1.6 < 1.2 ? '#9ad7d1' : '#b6e4df'); F(30, 62, 13, 13, INK); R(34, 66, 5, 5, TEAL);
          F(112, 12, 44, 30, INK); Shape(119, 19, BLU, 1, 2); if (t > 1.5) { Ln(116, 15, 152, 39, RED); Ln(152, 15, 116, 39, RED); }
          F(112, 56, 44, 26, INK); Shape(127, 59, BLU, 0, 3); if (t > 1.8) { Ln(116, 59, 152, 79, RED); Ln(152, 59, 116, 79, RED); }
        } },
    ];
  },
};
