// net-03「DNS 解析流程」的畫面。旁白在 net-03_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P, s = 4) => px('packet', s, P), LOCK = px('lock', 3), TEAL = '#8fe3da', GOLD = '#e8c877';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const txt = (e, t) => { e.firstChild.textContent = t; k.SFX.pop(); };
  const IP = '203.0.113.10';

  return {
    intro: {
      build(c) { c.big = F('server', 640, 320, '記著全部網址？', 9); pop(c.big, 100); },
      cues: [
        () => {},
        (c) => { out(c.big); later(350, () => { c.bk = [[300, 220], [520, 260], [760, 210], [980, 260], [420, 400], [860, 410]].map(([x, y]) => F('book', x, y, '', 4)); show(...c.bk); }); },
        (c) => { c.n = T('www.example.com', 380, 520, 'gold'); pop(c.n, 200);
          fly([520, 520], [780, 520], pkt(), '', 800, 1600, () => pop(T(IP, 920, 520, 'teal'))); },
      ],
    },
    tree: {
      build() {},
      cues: [
        (c) => { c.root = F('server', 640, 190, '根伺服器', 4); pop(c.root, 200); },
        (c) => { c.tld = [['.com', 330], ['.tw', 640], ['.org', 950]].map(([l, x]) => F('server', x, 340, l, 4)); c.tld.forEach((e, i) => pop(e, 400 + i * 600));
          [330, 640, 950].forEach((x, i) => fly([640, 220], [x, 310], pkt(TEAL, 3), '', 500, 300 + i * 600)); },
        (c) => { c.au = F('server', 330, 490, 'example.com 的權威伺服器', 4); pop(c.au, 300); fly([330, 370], [330, 460], pkt(GOLD, 3), '', 500, 100);
          c.doc = F('doc', 640, 490, '最終答案', 4); pop(c.doc, 1600); cam(480, 360, 1.06); back(2400); },
      ],
    },
    resolver: {
      build(c) { c.L = F('pc', 200, 340, '你的電腦'); pop(c.L); },
      cues: [
        (c) => { c.b = B('要自己一層層問？', 640, 200); pop(c.b, 300); },
        (c) => { out(c.b); c.R = F('server', 640, 340, '遞迴解析器'); c.ln = link(c.L, c.R, 320); show(c.R, c.ln);
          fly(c.L, c.R, tag('www.example.com？', 'gold'), '', 900, 1200, () => pop(T('我替你問到底', 640, 200, 'ok'))); },
        () => { pop(T('電信業者提供', 640, 480, 'teal'), 200); pop(T('公共：1.1.1.1', 1000, 290), 1800); pop(T('公共：8.8.8.8', 1000, 390), 2500); },
      ],
    },
    walk: {
      build(c) { c.R = F('server', 190, 360, '遞迴解析器'); pop(c.R); },
      cues: [
        (c) => { c.a = F('server', 920, 190, '根伺服器', 4); pop(c.a, 200);
          fly(c.R, [890, 190], pkt(GOLD), '', 700, 500, () => { c.b1 = pop(B('.com 歸誰管？', 560, 190)); fly([890, 190], [240, 330], pkt(TEAL), '', 700, 600); }); },
        (c) => { c.b = F('server', 920, 340, '.com 的伺服器', 4); pop(c.b, 200);
          fly(c.R, [890, 340], pkt(GOLD), '', 700, 500, () => { c.b2 = pop(B('example.com 歸誰管？', 560, 340)); fly([890, 340], [240, 360], pkt(TEAL), '', 700, 600); }); },
        (c) => { c.c = F('server', 920, 490, 'example.com 權威伺服器', 4); pop(c.c, 200);
          fly(c.R, [890, 490], pkt(GOLD), '', 700, 500, () => { pop(T(IP, 560, 490, 'teal')); stamp(px('check', 6), 380, 490, 400, true); }); },
        (c) => { c.b1 && out(c.b1); c.b2 && out(c.b2); pop(T('反覆查詢：每次換問下一層', 560, 190, 'gold'), 500); },
      ],
    },
    cache: {
      build(c) { c.L = F('pc', 220, 330, '你的電腦'); c.M = F('server', 640, 330, '解析器'); c.R = F('server', 1040, 330, '根…權威', 4);
        c.l1 = link(c.L, c.M, 310); c.l2 = link(c.M, c.R, 310); show(c.L, c.M, c.R, c.l1, c.l2); },
      cues: [
        (c) => { c.b = B('每次都從根問起？', 640, 190); pop(c.b, 300); [0, 800].forEach((d) => fly(c.M, c.R, pkt(), '', 700, d)); },
        (c) => { out(c.b); c.ttl = T('TTL 3600 秒＝一小時內都能用', 640, 190, 'gold'); pop(c.ttl, 1200);
          c.row = T(`www.example.com → ${IP}`, 640, 470, 'teal'); pop(c.row, 300); },
        (c) => { [0, 600, 1200].forEach((d) => fly(c.L, c.M, pkt(TEAL), '', 500, d));
          later(1800, () => stamp(px('check', 6), 430, 400, 0, true));
          A(c.R, [{ opacity: 1 }, { opacity: .3 }], { delay: 600 }); A(c.l2, [{ opacity: 1 }, { opacity: .25 }], { delay: 600 }); },
      ],
    },
    stale: {
      build(c) { c.L = F('pc', 220, 340, '你'); c.O = F('server', 1040, 220, '舊主機', 5); c.N = F('server', 1040, 470, '新主機', 5); show(c.L, c.O, c.N); },
      cues: [
        (c) => { c.b = B('網站改位址了！', 640, 340); pop(c.b, 300); A(c.N, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 600, delay: 900 }); },
        (c) => { out(c.b); c.ca = T('快取：舊位址', 220, 480, 'bad'); pop(c.ca, 200); [400, 1300].forEach((d) => fly(c.L, c.O, pkt(), '', 700, d));
          c.hg = F('hourglass', 640, 340, '等 TTL 到期', 6); pop(c.hg, 1800); },
        (c) => { c.t = T('不會馬上全球生效', 640, 190, 'gold'); pop(c.t, 300);
          later(2200, () => { txt(c.ca, '快取：新位址'); c.ca.firstChild.classList.replace('bad', 'ok'); fly(c.L, c.N, pkt(TEAL), '', 700, 200, () => stamp(px('check', 6), 900, 470, 0, true)); }); },
      ],
    },
    records: { board: 1,
      build(c) { c.r = [['A', '名字 → IPv4 位址', 'gold'], ['AAAA', '名字 → IPv6 位址', 'gold'], ['CNAME', '名字 → 另一個名字（別名）', ''], ['MX', '這個網域的收信伺服器', ''], ['NS', '這個網域由誰負責', '']]
        .map(([a, b, cls], i) => [T(a, 380, 180 + i * 85, cls || 'teal'), T(b, 730, 180 + i * 85)]); c.r.flat().forEach(k.hide); },
      cues: [
        (c) => { pop(c.r[0][0], 1200); pop(c.r[0][1], 1500); },
        (c) => { c.q = pop(B('IPv6 呢？', 1000, 265), 100); },
        (c) => { out(c.q); pop(c.r[1][0], 200); pop(c.r[1][1], 500); later(1600, () => { cam(380, 220, 1.1); back(2000); }); },
        (c) => { [2, 3, 4].forEach((i) => { pop(c.r[i][0], 300 + (i - 2) * 1300); pop(c.r[i][1], 500 + (i - 2) * 1300); }); },
      ],
    },
    plain: {
      build(c) { c.L = F('pc', 220, 320, '你的電腦'); c.R = F('server', 1040, 320, '解析器'); c.ln = link(c.L, c.R, 300); show(c.L, c.R, c.ln); },
      cues: [
        (c) => { c.u = T('UDP 53 埠', 640, 190, 'teal'); pop(c.u, 200); fly(c.L, c.R, tag('www.example.com？', 'gold'), '', 1400, 700); },
        (c) => { c.spy = T('路上的人：看得到你查了什麼', 640, 470, 'bad'); pop(c.spy, 200); fly([400, 300], [640, 430], tag('www.example.com？'), '', 700, 600); },
        () => {},
        (c) => { out(c.spy); later(300, () => { pop(T('DNS over HTTPS', 470, 470, 'ok')); pop(T('DNS over TLS', 820, 470, 'ok'), 400); });
          stream(c.ln, LOCK, 1, 3, 2000); cam(640, 380, 1.06); back(2400); },
      ],
    },
    tcp: {
      build(c) { c.L = F('pc', 220, 320, '你的電腦'); c.R = F('server', 1040, 320, '解析器'); c.ln = link(c.L, c.R, 300); show(c.L, c.R, c.ln); stream(c.ln, pkt(TEAL), 1, 2); },
      cues: [
        (c) => { c.u = T('平常：UDP', 640, 190, 'teal'); pop(c.u, 200); },
        (c) => { fly(c.R, c.L, px('doc', 8), '', 900, 200, () => { c.cut = T('回應太大：被截斷', 640, 460, 'bad'); pop(c.cut);
          later(1200, () => { out(c.u); c.t = T('改用 TCP 重問', 640, 190, 'gold'); pop(c.t, 300); }); }); },
        (c) => { out(c.cut); c.must = T('現行規範：一定要支援 TCP', 640, 460, 'ok'); pop(c.must, 400); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['一層層問', '解析器從根、頂級網域，問到權威伺服器。'], ['TTL 快取', '大多很快；但改了不會馬上生效。'], ['記錄與明文', 'A 是 IPv4、AAAA 是 IPv6；查詢可以加密。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('改了 A 記錄，卻還連到舊主機？', 640, 180, 'gold'));
          c.opts = [['A', '舊答案還在快取，TTL 沒到期', 'ok', 300], ['B', '根伺服器拒絕修改', 'no', 410]].map(([n, t, r, y], i) => {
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
