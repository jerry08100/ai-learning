// net-07「TLS 與 HTTPS」的畫面。旁白在 net-07_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), LOCK = px('lock', 3), RED = '#c8564b';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const WIN = (url, w, h, body) => `<div class="xp-win" style="--w:${w}px;--h:${h}px"><div class="bar"><i></i><i></i><i></i><span class="url">${url}</span></div><div class="pg">${body}</div></div>`;
  const PAGE = '<u class="h"></u><u></u><u class="s"></u>';
  const pair = (c, l, r, y = 330, ln = true) => { c.L = F('pc', 230, y, l); c.R = F('server', 1050, y, r); show(c.L, c.R); if (ln) { c.ln = link(c.L, c.R, y - 20); pop(c.ln, 320); } };

  return {
    intro: {
      build(c) { c.win = el(WIN(`${px('lock', 2)} https://www.example.com`, 600, 170, PAGE), 640, 290); pop(c.win); },
      cues: [
        (c) => { c.b = B('有鎖頭＝很安全？', 640, 480); pop(c.b, 500); },
        (c) => { out(c.b); pop(T('連線有加密', 420, 480, 'teal'), 1400); pop(T('網域相符', 860, 480, 'teal'), 3000); },
        () => { pop(T('詐騙網站也拿得到憑證', 640, 552, 'bad'), 600); },
      ],
    },
    three: {
      build(c) { pair(c, '瀏覽器', '網站'); },
      cues: [
        (c) => { pop(T('HTTP 放進 TLS', 640, 200, 'gold'), 300); stream(c.ln, LOCK, 1, 3, 2000); },
        () => { pop(T('加密：看不懂', 330, 470, 'teal'), 1200); },
        () => { pop(T('完整性：防竄改', 640, 470, 'teal'), 300); fly([330, 380], [640, 380], pkt(RED), '', 700, 900, () => stamp(px('cross', 5), 640, 390, 0)); },
        (c) => { pop(T('身分驗證：防冒牌', 950, 470, 'teal'), 300); fly(c.R, c.L, px('cert', 3), '', 900, 1400, () => stamp(px('check', 6), 230, 200, 0, true)); },
      ],
    },
    cert: {
      build(c) { c.S = F('server', 250, 320, '網站'); c.C = F('house', 1030, 320, 'CA 憑證機構'); show(c.S, c.C); },
      cues: [
        (c) => { fly(c.S, c.C, px('env', 3), '', 900, 600, () => fly(c.C, [640, 320], px('cert', 3), '', 800, 300, () => { c.ce = F('cert', 640, 320, '數位憑證', 6); pop(c.ce); })); },
        () => { [['網域名稱', 340], ['公開金鑰', 540], ['有效期限', 740], ['CA 簽章', 940, 'gold']].forEach(([t, x, cls], i) => pop(T(t, x, 470, cls || 'teal'), 300 + i * 900)); },
      ],
    },
    chain: {
      build(c) { c.cs = [['根憑證', 180], ['中繼憑證', 300], ['網站憑證', 420]].map(([l, y]) => F('cert', 640, y, l, 3)); c.cs.forEach(k.hide); },
      cues: [
        (c) => { c.b = B('憑證是真的？', 960, 190); pop(c.b, 200); },
        (c) => { out(c.b); c.bk = F('book', 300, 300, '內建根憑證清單', 5); pop(c.bk, 300); },
        (c) => { [...c.cs].reverse().forEach((e, i) => pop(e, 200 + i * 400));
          later(1600, () => fly([700, 420], [700, 180], pkt('#8fe3da'), '', 1100, 0, () => stamp(px('check', 6), 720, 180, 0, true))); },
        () => { pop(T('網域相符', 960, 340, 'ok'), 200); pop(T('沒有過期', 960, 420, 'ok'), 900); pop(T('一項不對就警告', 960, 500, 'bad'), 2200); },
      ],
    },
    hs: { board: 1,
      build(c) { pair(c, '用戶端', '伺服器', 330, false); },
      cues: [
        (c) => { fly(c.L, c.R, tag('ClientHello', 'gold'), '', 1100, 800, () => pop(T('ClientHello：支援的加密方式', 640, 190, 'gold'))); },
        (c) => { fly(c.R, c.L, tag('ServerHello', 'teal'), '', 1100, 600, () => pop(T('ServerHello：選定方式', 640, 270, 'teal'))); },
        () => { pop(F('key', 330, 450, '同一組金鑰', 6), 200); pop(F('key', 950, 450, '同一組金鑰', 6), 400); },
        (c) => { fly(c.R, c.L, `<div class="xp-tag">${LOCK} 憑證＋簽章</div>`, '', 1100, 400); pop(T('一次來回', 640, 380, 'ok'), 2600); pop(T('比 TLS 1.2 少一次', 640, 460), 3600); },
      ],
    },
    keys: {
      build() {},
      cues: [
        (c) => { c.b = B('整條都用公鑰、私鑰？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('交握：公鑰＋私鑰', 380, 230, 'gold'), 300); pop(F('key', 380, 340, '驗身分、換金鑰', 6), 1500); },
        () => { pop(T('私鑰簽章 → 證明握有私鑰', 380, 460, 'teal'), 600); },
        () => { pop(T('資料：對稱加密', 900, 230, 'ok'), 600); pop(F('key', 900, 340, '同一把工作階段金鑰', 6), 1800); pop(T('快得多', 900, 460, 'ok'), 3400); },
      ],
    },
    fs: {
      build() {},
      cues: [
        () => { pop(T('舊式 RSA 金鑰交換', 640, 200, 'bad'), 300); stamp(px('cross', 6), 860, 200, 1600); },
        () => { pop(T('TLS 1.3：DHE／ECDHE', 640, 290, 'ok'), 300); },
        (c) => { c.d = F('doc', 330, 440, '以前錄下的連線', 4); pop(c.d, 200); c.ky = F('key', 950, 440, '私鑰日後外洩', 6); pop(c.ky, 1600); },
        (c) => { fly(c.ky, c.d, px('key', 3), '', 900, 200, () => { stamp(px('cross', 5), 480, 440, 0); pop(T('解不開', 640, 440, 'ok'), 200); }); },
      ],
    },
    hidden: {
      build(c) { pair(c, '你', '網站'); stream(c.ln, LOCK, 1, 3, 2000); },
      cues: [
        (c) => { c.b = B('去哪都藏起來？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); pop(T('仍可能被看到：網域', 640, 200, 'bad'), 300); pop(T('DNS 查詢', 450, 470), 1400); pop(T('伺服器名稱', 830, 470), 2400); },
        () => { pop(T('加密：路徑・標頭・內容', 640, 545, 'ok'), 400); },
      ],
    },
    trust: {
      build(c) { c.win = el(WIN(`${px('lock', 2)} https://www.example.com`, 560, 150, PAGE), 640, 280); pop(c.win); },
      cues: [
        (c) => { c.a = T('保護傳輸過程', 400, 440, 'ok'); c.b = T('≠ 網站可信', 860, 440, 'bad'); pop(c.a, 400); pop(c.b, 1800); },
        () => { pop(T('鎖頭換成另一個圖示，意思一樣', 640, 525), 600); },
        (c) => { out(c.a); out(c.b); pop(T('確實是這個網域', 400, 440, 'teal'), 1000); pop(T('連線有加密', 860, 440, 'teal'), 2200); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['TLS 三件事', '加密、防竄改、身分驗證；憑證由 CA 簽章。'], ['兩種加密分工', '交握用公鑰私鑰；資料用對稱加密，快得多。'], ['鎖頭的意思', '連線加密、網域相符，不代表網站可信。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('大量資料為什麼用對稱加密？', 640, 180, 'gold'));
          c.opts = [['A', '公鑰加密不安全', 'no', 300], ['B', '對稱加密快得多', 'ok', 410]].map(([n, t, r, y], i) => {
            const e = el(`<button class="xp-opt" data-r="${r}"><i>${n}</i>${t}</button>`, 640, y); pop(e, 500 + i * 250); e.y = y; e.r = r; return e; }); },
      ],
      ask: (c) => new Promise((res) => c.opts.forEach((o) => (o.firstChild.onclick = () => {
        c.opts.forEach((x) => { x.firstChild.disabled = true; x.firstChild.classList.add(x.r === 'ok' ? 'ok' : o === x ? 'bad' : 'dim'); });
        const good = c.opts.find((x) => x.r === 'ok'); stamp(px('check', 6), 1010, good.y, 0, true);
        if (o.r !== 'ok') stamp(px('cross', 6), 1010, o.y);
        res(o.r);
      }))),
    },
  };
};
