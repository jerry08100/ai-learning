// net-02「IP 位址與封包」的畫面。旁白在 net-02_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P, s = 4) => px('packet', s, P), RED = '#c8564b', TEAL = '#8fe3da', GOLD = '#e8c877';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const txt = (e, t) => { e.firstChild.textContent = t; k.SFX.pop(); };
  // 依序飛過幾個點（每段 dur 毫秒），到終點呼叫 done
  const hop = (pts, html, dur = 600, delay = 0, done, each) => { const go = (i) => fly(pts[i], pts[i + 1], html, '', dur, i ? 0 : delay, () => { each && each(i); i + 2 < pts.length ? go(i + 1) : done && done(); }); go(0); };

  return {
    intro: {
      build(c) { c.L = F('pc', 220, 320, '你'); c.R = F('pc', 1060, 320, '朋友'); show(c.L, c.R); },
      cues: [
        (c) => { c.ph = F('photo', 640, 330, '', 8); pop(c.ph, 200); c.b = B('整張一起飛過去？', 640, 190); pop(c.b, 900); },
        (c) => { out(c.b); out(c.ph, 300);
          later(500, () => { c.ps = [0, 1, 2, 3, 4].map((i) => el(pkt(), 470 + i * 85, 330)); show(...c.ps);
            c.ps.forEach((p, i) => later(1300 + i * 380, () => { out(p, 0); fly([470 + i * 85, 330], c.R, pkt(), '', 700); })); }); },
        (c) => { c.big = F('packet', 640, 330, '封包', 10); pop(c.big, 300); cam(640, 330, 1.08); back(2400); },
      ],
    },
    header: {
      build(c) { c.h = T('標頭', 450, 250, 'gold'); c.d = T('內容（照片的一小塊）', 720, 250); },
      cues: [
        (c) => { show(c.h, c.d); },
        (c) => { c.src = T('來源 IP 位址', 400, 360, 'teal'); c.dst = T('目的 IP 位址', 400, 450, 'teal'); show(c.src, c.dst);
          c.env = F('env', 860, 400, '寄件人／收件人', 6); pop(c.env, 1800); },
        (c) => { A(c.dst, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 700, delay: 400 }); cam(400, 420, 1.08); back(2400); },
      ],
    },
    route: {
      build(c) {
        c.n = [['pc', 150, '你的電腦'], ['router', 390, '家裡路由器'], ['cloud', 640, '電信業者'], ['router', 890, '路由器'], ['server', 1120, '目的地']]
          .map(([s, x, l]) => F(s, x, 330, l, s === 'cloud' ? 6 : 6));
        c.l = c.n.slice(1).map((e, i) => link(c.n[i], e, 320)); [...c.n, ...c.l].forEach(k.hide);
        show(c.n[0], c.n[1], c.l[0], c.n[2], c.l[1]);
      },
      cues: [
        (c) => { hop([c.n[0], c.n[1], c.n[2]].map((e) => k.pos(e)), pkt(TEAL), 650, 900); },
        (c) => { show(c.l[2], c.n[3], c.l[3], c.n[4]); hop([c.n[2], c.n[3], c.n[4]].map((e) => k.pos(e)), pkt(TEAL), 650, 900); },
        (c) => { c.tb = T('路由表：其他位址 → 電信業者', 520, 470, 'gold'); pop(c.tb, 600); c.q = B('下一站交給誰？', 390, 190); pop(c.q, 200); cam(640, 380, 1.06); back(2600); },
      ],
    },
    nomap: {
      build(c) { c.L = F('pc', 170, 335); c.R = F('server', 1100, 335);
        c.r = [[420, 210], [420, 460], [860, 210], [860, 460]].map(([x, y]) => F('router', x, y)); show(c.L, ...c.r, c.R); },
      cues: [
        (c) => { c.b = B('整條路線排好了？', 640, 335); pop(c.b, 300); },
        (c) => { out(c.b); c.t = T('每台只知道下一站', 640, 335, 'gold'); pop(c.t, 500); },
        (c) => { const P = (e) => k.pos(e);
          hop([P(c.L), P(c.r[0]), P(c.r[2]), P(c.R)], pkt(TEAL), 600, 0);
          hop([P(c.L), P(c.r[1]), P(c.r[3]), P(c.R)], pkt(GOLD), 600, 700);
          hop([P(c.L), P(c.r[0]), P(c.r[3]), P(c.R)], pkt(RED), 600, 1400); },
      ],
    },
    best: {
      build(c) { c.L = F('pc', 240, 320, '你的電腦'); c.R = F('server', 1040, 320, '目的地'); c.ln = link(c.L, c.R, 300); show(c.L, c.R, c.ln); stream(c.ln, pkt(TEAL), 1, 3); },
      cues: [
        (c) => { c.g = T('IP：盡力而為', 640, 190, 'gold'); pop(c.g, 300); },
        () => { [['不保證送到', 330], ['不保證順序', 640], ['不保證不重複', 950]].forEach(([t, x], i) => pop(T(t, x, 450, 'bad'), 400 + i * 700)); },
        (c) => { out(c.g); c.q = B('掉了、亂了，誰來處理？', 640, 190); pop(c.q, 200); },
        (c) => { out(c.q); c.u = T('交給上層：TCP 之類的協定', 640, 190, 'ok'); pop(c.u, 300); cam(640, 300, 1.08); back(2200); },
      ],
    },
    ttl: {
      build(c) { c.r = [[430, 240], [850, 240], [640, 450]].map(([x, y]) => F('router', x, y)); show(...c.r); },
      cues: [
        (c) => { const P = c.r.map((e) => k.pos(e)); hop([P[0], P[1], P[2], P[0], P[1]], pkt(GOLD), 550, 300); c.b = B('繞不完？', 640, 340); pop(c.b, 600); },
        (c) => { out(c.b); c.n = T('TTL 3', 1080, 300, 'gold'); pop(c.n, 300);
          const P = c.r.map((e) => k.pos(e)); hop([P[0], P[1], P[2], P[0]], pkt(GOLD), 700, 1000, null, (i) => txt(c.n, `TTL ${2 - i}`)); },
        (c) => { later(300, () => { stamp(px('cross', 6), 1080, 380); c.n.firstChild.classList.replace('gold', 'bad'); });
          pop(T('歸零就丟掉', 640, 340, 'bad'), 900); pop(T('IPv6：Hop Limit', 1050, 450, 'teal'), 2400); },
      ],
    },
    v4: {
      build(c) { c.g = ['192', '0', '2', '1'].map((t, i) => T(t, 400 + i * 160, 240, 'teal')); c.dot = [0, 1, 2].map((i) => T('.', 480 + i * 160, 240)); [...c.g, ...c.dot].forEach(k.hide); },
      cues: [
        (c) => { c.g.forEach((g, i) => pop(g, 300 + i * 300)); c.dot.forEach((d, i) => pop(d, 450 + i * 300));
          pop(T('四組 0～255', 640, 340), 1900); pop(T('32 位元', 640, 420, 'gold'), 2600); },
        () => { pop(T('約 43 億個', 470, 510, 'gold'), 200); pop(T('早就不夠分配', 820, 510, 'bad'), 1400); },
      ],
    },
    v6: { board: 1,
      build() {},
      cues: [
        (c) => { c.a = T('128 位元', 640, 230, 'gold'); pop(c.a, 200); c.h = T('十六進位：0～9、a～f', 640, 320); pop(c.h, 1400); },
        (c) => { c.x = T('2001:db8::1', 640, 410, 'teal'); pop(c.x, 200); c.y = T('＝ 2001:db8:0:0:0:0:0:1', 640, 492); pop(c.y, 2200); cam(640, 430, 1.08); back(2400); },
        () => { [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => pop(F(i % 2 ? 'phone' : 'pc', 360 + i * 80, 548, '', 3), 300 + i * 220)); },
      ],
    },
    v6more: {
      build(c) { c.L = F('pc', 220, 360, '來源端'); c.M = F('router', 640, 360, '路由器'); c.R = F('server', 1060, 360, '目的地'); show(c.L, c.M, c.R); },
      cues: [
        (c) => { c.b = B('只是位址變長？', 640, 200); pop(c.b, 300); },
        (c) => { out(c.b); hop([k.pos(c.L), k.pos(c.M), k.pos(c.R)], pkt(TEAL, 7), 800, 300); c.t = T('路由器不再替封包分段', 640, 200, 'gold'); pop(c.t, 2000); },
        (c) => { c.u = T('太大的封包：來源端自己處理', 640, 490, 'teal'); pop(c.u, 200); cam(640, 420, 1.08); back(2000); },
        (c) => { out(c.t); c.v = T('IPv4 與 IPv6 並存', 640, 200, 'ok'); pop(c.v, 400); },
      ],
    },
    prefix: {
      build(c) { c.a = T('192.0.2', 545, 230, 'gold'); c.b = T('.0', 715, 230); c.na = T('網路部分', 545, 320, 'gold'); c.nb = T('主機部分', 715, 320); [c.a, c.b, c.na, c.nb].forEach(k.hide); },
      cues: [
        (c) => { show(c.a, c.b); pop(c.na, 900); pop(c.nb, 1300); },
        (c) => { c.p = T('/24＝前 24 位元', 950, 230, 'teal'); pop(c.p, 1800); },
        (c) => { c.r = F('router', 330, 470, '路由器'); pop(c.r, 200); c.t = T('看前綴決定往哪送', 760, 470, 'gold');
          fly([400, 450], [560, 450], pkt(TEAL), '', 700, 600, () => pop(c.t)); cam(545, 340, 1.08); back(2600); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['切成封包', '標頭寫著來源和目的 IP 位址。'], ['一站站轉送', 'IP 只盡力而為，TTL 歸零就丟掉。'], ['IPv4 與 IPv6', '32 位元不夠用；128 位元，標頭也簡化。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('TTL 3，過了 3 台路由器還沒到？', 640, 180, 'gold'));
          c.opts = [['A', '自動重送一次', 'no', 300], ['B', '被丟棄', 'ok', 410]].map(([n, t, r, y], i) => {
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
