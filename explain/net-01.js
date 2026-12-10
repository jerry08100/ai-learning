// net-01「打開一個網頁時發生了什麼」的畫面。旁白在 net-01_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), LOCK = px('lock', 3), RED = '#c8564b', TEAL = '#8fe3da';
  const WIN = (url, w, h, body) => `<div class="xp-win" style="--w:${w}px;--h:${h}px"><div class="bar"><i></i><i></i><i></i><span class="url">${url}</span></div><div class="pg">${body}</div></div>`;
  const PAGE = '<u class="h"></u><u></u><u class="s"></u><u class="img"></u>';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  // 左右兩台機器＋中間連線（y＝圖示中心）
  const pair = (c, l, r, y = 320, ls = 'pc', rs = 'server') => { c.L = F(ls, 240, y, l); c.R = F(rs, 1040, y, r); c.ln = link(c.L, c.R, y - 20); };

  return {
    intro: {
      build(c) { c.win = el(WIN('https://www.example.com/news', 600, 210, '<div class="msg">輸入網址…</div>'), 640, 300); },
      cues: [
        (c) => { c.key = T('Enter', 1060, 300, 'gold'); pop(c.key, 300);
          later(1300, () => { A(c.key, [{ transform: 'scale(1)' }, { transform: 'scale(.86)' }, { transform: 'scale(1)' }], { duration: 260 }); k.SFX.pop();
            c.win.querySelector('.pg').innerHTML = PAGE; }); },
        (c) => { c.q = [430, 570, 710, 850].map((x) => T('？', x, 505)); show(...c.q); },
        (c) => { c.win.querySelector('.url').style.background = '#e8c877'; cam(640, 320, 1.08); back(2200);
          c.q.forEach((q, i) => later(400 + i * 250, () => { q.firstChild.textContent = `第${i + 1}步`; k.SFX.pop(); })); },
      ],
    },
    letter: {
      build(c) { c.L = F('house', 240, 320, '你家'); c.R = F('house', 1040, 320, '阿明家'); c.ln = link(c.L, c.R, 300); show(c.L, c.R, c.ln); },
      cues: [
        () => {},
        (c) => { c.env = F('env', 520, 190, '給：阿明', 5); pop(c.env); c.bub = B('郵差：地址在哪？', 840, 190); pop(c.bub, 1400); },
        (c) => { out(c.bub); c.book = F('book', 640, 450, '通訊錄', 5); pop(c.book, 200);
          fly(c.book, c.env, tag('地址', 'teal'), '', 700, 900, () => { c.env.querySelector('.xp-lab').textContent = '阿明：和平路 1 號'; k.SFX.pop();
            fly([330, 300], [950, 300], px('env', 3), '', 1000, 300, () => stamp(px('check', 6), 1040, 450, 0, true)); }); },
      ],
    },
    dns: {
      build(c) { pair(c, '你的電腦', '伺服器'); show(c.L, c.R, c.ln); stream(c.ln, pkt(TEAL), 1, 3); },
      cues: [
        (c) => { c.ip = T('203.0.113.10', 1040, 450, 'teal'); pop(c.ip, 1500); },
        (c) => { c.name = T('www.example.com', 640, 190, 'gold'); pop(c.name, 200); },
        (c) => { c.book = F('book', 640, 450, 'DNS', 5); pop(c.book);
          fly(c.name, c.book, pkt(), '', 700, 700, () => { out(c.name);
            c.res = T('www.example.com → 203.0.113.10', 640, 190, 'teal'); pop(c.res); cam(640, 330, 1.08); back(2200); }); },
      ],
    },
    cache: {
      build(c) { c.L = F('pc', 240, 320, '你的電腦'); c.R = F('book', 1040, 320, 'DNS', 5); c.ln = link(c.L, c.R, 300); show(c.L, c.R, c.ln); },
      cues: [
        (c) => { c.bub = B('又要查一次？', 640, 190); pop(c.bub, 300); [0, 700, 1400].forEach((d) => fly(c.L, c.R, pkt(), '', 800, d)); },
        (c) => { out(c.bub); c.doc = F('doc', 240, 480, '快取', 5); pop(c.doc, 300); c.row = T('www.example.com → 203.0.113.10', 700, 480); pop(c.row, 1500); },
        (c) => { fly([240, 390], [240, 440], pkt(TEAL), '', 500, 0, () => stamp(px('check', 6), 390, 480, 0, true));
          A(c.R, [{ opacity: 1 }, { opacity: .3 }], { delay: 900 }); A(c.ln, [{ opacity: 1 }, { opacity: .25 }], { delay: 900 }); },
      ],
    },
    tcp: {
      build() {},
      cues: [
        (c) => { c.L = F('phone', 260, 320, '你'); c.R = F('phone', 1020, 320, '朋友'); show(c.L, c.R);
          c.b1 = B('聽得到嗎？', 640, 190); fly([320, 190], [960, 190], pkt(), '', 700, 500); pop(c.b1, 900); },
        (c) => { c.b2 = B('聽得到，你聽得到我嗎？', 640, 290); fly([960, 290], [320, 290], pkt(), '', 700, 0); pop(c.b2, 500);
          c.b3 = B('聽得到。', 640, 390); fly([320, 390], [960, 390], pkt(), '', 700, 2200); pop(c.b3, 2700); },
        (c) => { [c.L, c.R, c.b1, c.b2, c.b3].forEach((e) => out(e));
          later(380, () => { c.L = F('pc', 260, 320, '瀏覽器'); c.R = F('server', 1020, 320, '伺服器'); show(c.L, c.R);
            [['SYN', 190, 1], ['SYN-ACK', 290, -1], ['ACK', 390, 1]].forEach(([t, y, d], i) => {
              fly(d > 0 ? [330, y] : [950, y], d > 0 ? [950, y] : [330, y], pkt(TEAL), '', 600, 500 + i * 900); pop(T(t, 640, y, 'teal'), 800 + i * 900); }); }); },
        (c) => { pop(T('https → 443 埠', 470, 490, 'gold')); pop(T('http → 80 埠', 820, 490), 1500); },
      ],
    },
    tls: {
      build(c) { pair(c, '瀏覽器', '伺服器', 330); show(c.L, c.R, c.ln); },
      cues: [
        (c) => { pop(T('只有 https 才有', 640, 190, 'gold'), 500); },
        (c) => { [0, 500, 1000].forEach((d, i) => fly(i % 2 ? c.R : c.L, i % 2 ? c.L : c.R, pkt(), '', 600, d));
          pop(F('key', 240, 490, '金鑰'), 1700); pop(F('key', 1040, 490, '金鑰'), 1850); },
        (c) => { c.cert = F('cert', 1040, 170, 'www.example.com', 5); pop(c.cert);
          fly(c.cert, [240, 190], px('cert', 3), '', 900, 1200, () => stamp(px('check', 6), 240, 190, 0, true)); },
        (c) => { stream(c.ln, LOCK, 1, 3, 2000); stream(c.ln, LOCK, -1, 2, 2000); cam(640, 330, 1.08); back(2200); },
      ],
    },
    http: { board: 1,
      build(c) { pair(c, '瀏覽器', '伺服器', 330); show(c.L, c.R, c.ln); },
      cues: [
        () => { [['1 DNS', 'ok'], ['2 TCP', 'ok'], ['3 TLS', 'ok'], ['4 HTTP', 'gold']].forEach(([t, cls], i) => pop(T(t, 400 + i * 160, 190, cls), i * 300)); },
        (c) => { fly(c.L, c.R, tag('GET /news', 'gold'), '', 1000, 1200, () => pop(T('請求：GET /news', 640, 255, 'gold'))); },
        (c) => { fly(c.R, c.L, px('doc', 4), '', 1000, 600, () => ['200 OK', '標頭', 'HTML'].forEach((t, i) => pop(T(t, 470 + i * 170, 430, 'teal'), i * 400))); },
      ],
    },
    more: {
      build(c) { c.win = el(WIN('www.example.com/news', 420, 200, '<u class="h"></u><u></u><u class="s"></u>'), 400, 330); c.R = F('server', 1060, 330, '伺服器');
        c.ln = link(c.win, c.R, 330); show(c.win, c.R, c.ln); },
      cues: [
        (c) => { c.h = T('拿到 HTML', 820, 250, 'teal'); pop(c.h, 400); },
        () => { [['CSS', 690], ['JavaScript', 840], ['圖片', 1000]].forEach(([t, x], i) => pop(T(t, x, 450), 1200 + i * 500)); },
        (c) => { [0, 300, 600].forEach((d) => fly([630, 330], [1010, 330], pkt(), '', 700, d));
          [1300, 1600, 1900].forEach((d) => fly([1010, 330], [630, 330], pkt(TEAL), '', 700, d));
          later(2700, () => { c.win.querySelector('.pg').innerHTML = '<u class="h"></u><u class="css"></u><u class="js s"></u><u class="img"></u>'; k.SFX.pop();
            out(c.h); c.m = T('又發了好幾次請求', 820, 250, 'gold'); pop(c.m, 300); }); },
      ],
    },
    compare: {
      build() {},
      cues: [
        (c) => { c.a = T('http://', 150, 210); c.b = T('https://', 150, 440, 'gold'); show(c.a, c.b); },
        (c) => { c.L1 = F('pc', 360, 210); c.R1 = F('server', 1040, 210); c.l1 = link(c.L1, c.R1, 210, 'bad'); show(c.L1, c.R1, c.l1);
          stream(c.l1, pkt(RED), 1, 3); pop(T('80 埠', 1170, 210), 600); pop(T('DNS → TCP → HTTP（少了 TLS）', 700, 290, 'bad'), 1200); },
        (c) => { c.L2 = F('pc', 360, 440); c.R2 = F('server', 1040, 440); c.l2 = link(c.L2, c.R2, 440, 'lit'); show(c.L2, c.R2, c.l2);
          stream(c.l2, LOCK, 1, 3); pop(T('443 埠', 1170, 440, 'gold'), 600); pop(T('DNS → TCP → TLS → HTTP', 700, 520, 'ok'), 1200);
          later(1800, () => { cam(640, 380, 1.08); back(2400); }); },
      ],
    },
    layers: {
      build(c) { c.bars = [['HTTP', '要什麼、回什麼'], ['TLS', '加密與驗明正身'], ['TCP', '可靠送達、順序正確'], ['IP', '把封包送到那台電腦']]
        .map(([n, d], i) => el(`<div class="xp-layer-bar"><b>${n}</b><span>${d}</span></div>`, 760, 190 + i * 72)); c.bars.forEach(k.hide); },
      cues: [
        (c) => { [...c.bars].reverse().forEach((b, i) => pop(b, i * 280)); fly([1080, 410], [1080, 190], pkt(TEAL), '', 900, 1500); },
        (c) => { c.dns = F('book', 250, 300, 'DNS：找地址', 5); pop(c.dns); later(1400, () => c.bars[3].classList.add('on')); later(3400, () => c.bars[2].classList.add('on')); },
        (c) => { c.bars[1].classList.add('on'); later(2200, () => c.bars[0].classList.add('on')); },
        () => { pop(T('協定＝事先約定好的溝通規則', 760, 500, 'gold'), 1800); later(2000, () => { cam(700, 330, 1.08); back(2000); }); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['DNS 查地址', '網域名稱換成 IP 位址；快取有就不用再問。'], ['TCP 連線', 'https 還多一步 TLS：加密與驗證。'], ['HTTP 請求', '拿到 HTML 之後，還會再抓更多資源。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('打開 https 網頁，哪個順序對？', 640, 180, 'gold'));
          c.opts = [['A', 'TCP → HTTP → DNS → TLS', 'no', 300], ['B', 'DNS → TCP → TLS → HTTP', 'ok', 410]].map(([n, t, r, y], i) => {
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
