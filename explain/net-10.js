// net-10「VPN 原理」的畫面。旁白在 net-10_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), LOCK = px('lock', 3), TEAL = '#8fe3da';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  // 你 → VPN 伺服器 → 網站 三段（y＝圖示中心）
  const chain = (c, m = 'VPN 伺服器', y = 330) => { c.L = F('pc', 170, y, '你'); c.M = F('server', 640, y, m); c.R = F('server', 1100, y, '網站');
    c.l1 = link(c.L, c.M, y - 20, 'lit'); c.l2 = link(c.M, c.R, y - 20); show(c.L, c.l1, c.M, c.l2, c.R); stream(c.l1, LOCK, 1, 3, 2000); stream(c.l2, pkt(TEAL), 1, 2, 2000); };

  return {
    intro: {
      build(c) { c.L = F('pc', 200, 330, '你'); c.R = F('server', 1080, 330, 'VPN 伺服器'); show(c.L, c.R); },
      cues: [
        (c) => { c.b = B('開 VPN 有什麼用？', 640, 470); pop(c.b, 300); },
        (c) => { out(c.b); c.p = T('原封包', 420, 330); pop(c.p, 400);
          later(1800, () => { out(c.p); c.w = T(`${LOCK} 給 VPN 伺服器`, 440, 330, 'gold'); pop(c.w); fly(c.w, c.R, tag(`${LOCK} 加密封包`, 'gold'), '', 1000, 1400); }); },
        () => { pop(F('house', 640, 470, '店裡的人', 4), 300); pop(T('只看得到：跟 VPN 伺服器通訊', 640, 190, 'teal'), 1400); },
      ],
    },
    tunnel: {
      build(c) { c.L = F('pc', 200, 330, '你'); c.R = F('server', 1080, 330, 'VPN 伺服器'); c.ln = link(c.L, c.R, 310, 'lit'); c.cl = F('cloud', 640, 190, '不可信的網路'); k.hide(c.ln); show(c.L, c.R, c.cl); },
      cues: [
        (c) => { pop(c.ln, 1800); stream(c.ln, LOCK, 1, 3, 2000); },
        () => { pop(T('好像在同一個私有網路', 640, 460, 'ok'), 400); },
        () => { cam(640, 360, 1.05); back(1800); },
      ],
    },
    wrap: {
      build(c) { c.in = T('原封包：去哪、內容', 640, 320); pop(c.in); },
      cues: [
        (c) => { later(2000, () => { out(c.in); c.in2 = T(`${LOCK} 加密的原封包`, 640, 320, 'teal'); pop(c.in2); pop(T('外層標頭：給 VPN 伺服器', 640, 245, 'gold'), 900); }); },
        () => { pop(F('server', 480, 460, 'VPN 伺服器', 5), 200); pop(F('router', 800, 460, '公司 VPN 閘道', 5), 1400); },
        () => { pop(T('路上看不到：去哪、內容', 640, 165, 'bad'), 300); },
      ],
    },
    unwrap: {
      build(c) { c.L = F('server', 300, 330, 'VPN 伺服器'); c.R = F('server', 1050, 330, '目的網站'); show(c.L, c.R); },
      cues: [
        (c) => { fly([120, 330], c.L, tag(`${LOCK} 加密封包`, 'gold'), '', 800, 200, () => { c.o = T('拆開、解密', 300, 190, 'teal'); pop(c.o); fly(c.L, c.R, tag('原封包'), '', 1000, 1000); }); },
        (c) => { fly(c.R, c.L, px('doc', 4), '', 900, 200); },
        (c) => { c.b = B('網站看到誰的 IP？', 1000, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('來源：VPN 伺服器的 IP', 900, 470, 'teal'), 300); },
      ],
    },
    uses: {
      build(c) { c.a = [F('house', 250, 220, '在家', 4), F('server', 1030, 220, '公司內網', 4)]; c.b = [F('house', 250, 430, '辦公室 A', 4), F('house', 1030, 430, '辦公室 B', 4)]; [...c.a, ...c.b].forEach(k.hide); },
      cues: [
        (c) => { show(...c.a); const l = link(c.a[0], c.a[1], 210, 'lit'); pop(l, 400); stream(l, LOCK, 1, 3, 2000); pop(T('遠端存取', 640, 280, 'gold'), 900); },
        () => { pop(T('內部報表系統', 1030, 320, 'teal'), 1200); },
        () => { pop(T('公司核准的 VPN', 640, 340, 'ok'), 300); },
        (c) => { show(...c.b); const l = link(c.b[0], c.b[1], 420, 'lit'); pop(l, 400); stream(l, LOCK, 1, 3, 2000); pop(T('站對站 VPN', 640, 490, 'gold'), 1400); },
      ],
    },
    proto: {
      build() {},
      cues: [
        () => { [['IPsec', 190, 'gold'], ['IP 層', 270, ''], ['ESP：加密＋完整性', 350, 'teal'], ['IKE：協商金鑰', 430, 'teal']].forEach(([t, y, cls], i) => pop(T(t, 380, y, cls), 200 + i * 900)); },
        () => { pop(T('企業站對站', 380, 510), 300); },
        () => { [['WireGuard', 190, 'gold'], ['精簡、程式碼少', 270, ''], ['固定的現代演算法', 350, ''], ['走 UDP', 430, 'teal']].forEach(([t, y, cls], i) => pop(T(t, 900, y, cls), 200 + i * 900)); },
        () => { pop(T('SSL VPN：用 TLS 建隧道', 900, 510, 'ok'), 600); },
      ],
    },
    seg: {
      build(c) { chain(c); },
      cues: [
        (c) => { c.b = B('一路加密到網站？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('只保護這一段', 400, 450, 'ok'), 600); },
        () => { pop(T('之後：沒有這層', 870, 450, 'bad'), 300); pop(T('網站用 HTTPS → 仍有 TLS', 870, 525, 'teal'), 2800); },
      ],
    },
    anon: {
      build(c) { chain(c, 'VPN 業者'); },
      cues: [
        (c) => { c.b = B('完全匿名？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('看得到你連去哪', 640, 450, 'bad'), 1600); },
        (c) => { fly(c.L, c.R, tag('Cookie', 'gold'), '', 1200, 300, () => pop(T('登入、Cookie 認出你', 960, 520, 'bad'))); },
      ],
    },
    limits: {
      build() {},
      cues: [
        () => { pop(T('VPN 擋不住', 640, 190, 'bad'), 200); pop(F('doc', 420, 320, '惡意程式', 5), 900); pop(F('env', 860, 320, '釣魚網站', 5), 1300); pop(T('只保護路徑，不檢查內容', 640, 450, 'teal'), 3000); },
        () => { pop(T('公司設備：用核准的 VPN', 640, 530, 'gold'), 600); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['加密再封裝', '送到 VPN 伺服器，形成隧道。'], ['只保護一段', '業者看得到去向，不等於匿名。'], ['不是萬能', '不擋病毒和釣魚；公司設備用核准的 VPN。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('誰看得到你的流量連去哪？', 640, 180, 'gold'));
          c.opts = [['A', '咖啡店的其他客人', 'no', 300], ['B', 'VPN 業者', 'ok', 410]].map(([n, t, r, y], i) => {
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
