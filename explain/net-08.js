// net-08「區域網路與 NAT」的畫面。旁白在 net-08_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, link, px, fig, tag, bub, later } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), TEAL = '#8fe3da', GOLD = '#e8c877', RED = '#c8564b';

  return {
    intro: {
      build(c) { c.h = [[330, '你家'], [950, '鄰居家']].map(([x, l]) => [F('house', x, 240, l), F('pc', x, 375, '', 4), T('192.168.1.10', x, 460, 'teal')]); c.h.flat().forEach(k.hide); },
      cues: [
        (c) => { c.h.forEach((g, j) => g.forEach((e, i) => pop(e, j * 1400 + i * 250))); c.b = B('不會打架？', 640, 375); pop(c.b, 3200); },
        (c) => { out(c.b); pop(T('私有位址：只在家裡有效', 640, 375, 'gold'), 1000); },
        () => { pop(F('cloud', 640, 175, '網際網路'), 200); stamp(px('cross', 5), 730, 175, 1200); pop(T('各家可以重複用', 640, 530, 'ok'), 2400); },
      ],
    },
    lan: {
      build(c) { c.r = F('router', 640, 330, '路由器'); c.d = [['phone', 300, 220, '手機', 4], ['pc', 300, 450, '筆電', 4], ['pc', 980, 330, '電視', 4]].map(([s, x, y, l, sc]) => F(s, x, y, l, sc));
        show(c.r, ...c.d); },
      cues: [
        (c) => { c.d.forEach((d, i) => fly(d, c.r, pkt(TEAL), '', 700, 600 + i * 400)); pop(T('區域網路（LAN）', 640, 190, 'gold'), 2400); },
        () => { pop(T('私有 IP 位址', 640, 470, 'teal'), 1200); },
        (c) => { c.b = B('咖啡店也一樣？', 980, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('一連上就自動拿到位址', 980, 470, 'ok'), 400); },
      ],
    },
    ranges: { board: 1,
      build() {},
      cues: [
        () => { pop(T('RFC 1918：三段私有位址', 640, 175, 'gold'), 200); },
        () => { ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].forEach((t, i) => pop(T(t, 640, 255 + i * 80, 'teal'), 200 + i * 1500)); },
        () => { [[330, '你家'], [950, '鄰居家']].forEach(([x, l], i) => { pop(F('house', x, 470, l, 3), 300 + i * 300); pop(T('192.168.1.10', x, 545), 1200 + i * 300); }); },
      ],
    },
    dhcp: { board: 1,
      build(c) { c.L = F('pc', 230, 330, '筆電', 5); c.R = F('router', 1050, 330, 'DHCP 伺服器'); show(c.L, c.R); },
      cues: [
        (c) => { c.b = B('位址誰給的？', 640, 500); pop(c.b, 200); },
        (c) => { out(c.b); fly(c.L, c.R, tag('DISCOVER', 'gold'), '', 900, 1600, () => pop(T('DISCOVER：誰能給我位址？', 640, 190, 'gold'))); },
        (c) => { fly(c.R, c.L, tag('OFFER', 'teal'), '', 900, 2600, () => pop(T('OFFER：給你一個位址', 640, 265, 'teal'))); },
        (c) => { fly(c.L, c.R, tag('REQUEST', 'gold'), '', 800, 300, () => pop(T('REQUEST：我要這個', 640, 340, 'gold')));
          fly(c.R, c.L, tag('ACK', 'teal'), '', 800, 2300, () => { pop(T('ACK：確認', 640, 415, 'teal')); pop(T('拿到位址了', 640, 500, 'ok'), 500); }); },
      ],
    },
    more: {
      build() {},
      cues: [
        () => { pop(T('DHCP 一起給', 640, 190, 'gold'));
          [['IP 位址', 400, 300], ['子網路遮罩', 880, 300], ['預設閘道', 400, 390], ['DNS 伺服器', 880, 390]].forEach(([t, x, y], i) => pop(T(t, x, y, 'teal'), 500 + i * 900)); },
        () => { pop(F('hourglass', 450, 490, '', 5), 300); pop(T('租期：到期前續約', 680, 490, 'gold'), 700); },
      ],
    },
    mask: { board: 1,
      build(c) { c.a = T('192.168.1', 520, 290, 'gold'); c.b = T('.10', 700, 290); show(c.a, c.b); },
      cues: [
        () => { pop(T('網路部分', 520, 370, 'gold'), 1200); pop(T('主機部分', 700, 370), 1700); },
        () => { pop(T('255.255.255.0 ＝ /24', 640, 190, 'teal'), 300); pop(T('192.168.1.20：同一網段', 640, 455, 'ok'), 2600); },
        (c) => { c.r = F('router', 1010, 290, '預設閘道 192.168.1.1'); pop(c.r, 1600);
          fly([770, 290], [960, 290], pkt(GOLD), '', 600, 2400); pop(T('不在本地網段 → 先交給閘道', 640, 535), 2800); },
      ],
    },
    nat: {
      build(c) { c.L = F('pc', 200, 330, '192.168.1.10', 5); c.M = F('router', 640, 330, '路由器 NAT'); c.R = F('server', 1080, 330, '網站');
        c.l1 = link(c.L, c.M, 310); c.l2 = link(c.M, c.R, 310); show(c.L, c.l1, c.M, c.l2, c.R); },
      cues: [
        (c) => { c.t = T('私有位址不能直接通行', 640, 190, 'bad'); pop(c.t, 1200); },
        (c) => { fly(c.L, c.M, tag('私有 IP:埠', 'gold'), '', 900, 2200, () => fly(c.M, c.R, tag('公開 IP:另一個埠', 'teal'), '', 900, 200));
          pop(T('私有 IP:埠 → 公開 IP:另一個埠', 640, 470, 'teal'), 4600); },
        (c) => { out(c.t); pop(T('轉譯表', 640, 190, 'gold'), 400);
          fly(c.R, c.M, px('doc', 3), '', 800, 2400, () => fly(c.M, [200, 330], px('doc', 3), '', 800, 0, () => stamp(px('check', 6), 200, 450, 0, true))); },
      ],
    },
    share: {
      build(c) { c.r = F('router', 640, 380, '路由器'); pop(c.r); c.d = Array.from({ length: 10 }, (_, i) => F(i % 2 ? 'phone' : 'pc', 240 + i * 89, 200, '', 3)); c.d.forEach(k.hide); },
      cues: [
        (c) => { c.b = B('全家只要一個？', 960, 380); pop(c.b, 200); },
        (c) => { out(c.b); c.d.forEach((d, i) => pop(d, 200 + i * 120)); [0, 3, 6, 9].forEach((i, j) => fly(c.d[i], c.r, pkt(TEAL), '', 700, 1500 + j * 250)); pop(T('一個公開 IP', 640, 500, 'gold'), 2600); },
        () => { pop(T('延緩 IPv4 用完', 960, 380, 'ok'), 400); },
      ],
    },
    inbound: {
      build(c) { c.L = F('router', 400, 330, '你家路由器'); c.R = F('pc', 1000, 330, '外面的人', 5); show(c.L, c.R); },
      cues: [
        () => { fly([950, 330], [500, 330], pkt(RED), '', 900, 1200, () => stamp(px('cross', 6), 540, 330, 0)); pop(T('無法主動連進來', 700, 470, 'bad'), 2400); },
        (c) => { pop(F('doc', 250, 470, '轉譯表：沒記錄', 4), 600); c.b = B('交給誰？', 400, 190); pop(c.b, 1800); },
        (c) => { out(c.b); pop(B('那不就是防火牆？', 1000, 190), 200); },
      ],
    },
    notfw: {
      build() {},
      cues: [
        (c) => { pop(T('NAT ≠ 防火牆', 640, 190, 'bad')); pop(T('只做位址轉譯', 400, 290, 'teal'), 900); pop(T('安全靠防火牆', 880, 290, 'ok'), 3200); },
        (c) => { c.p = [F('video', 300, 440, '視訊通話', 5), F('game', 520, 440, '連線遊戲', 5), T('穿透 NAT 得多費功夫', 860, 440, 'gold')]; c.p.forEach((e, i) => pop(e, 300 + i * 700)); },
        (c) => { c.p.forEach((e) => out(e));
          later(400, () => { c.a = T('外面 → 8080 埠', 330, 450, 'gold'); c.m = F('router', 640, 450, '連接埠轉送', 5); c.n = T('家裡的 NAS', 940, 450, 'teal'); show(c.a, c.m, c.n);
            fly([440, 450], [600, 450], pkt(GOLD), '', 600, 1400, () => fly([680, 450], [850, 450], pkt(GOLD), '', 600, 0)); }); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['私有位址', '各家重複用，網際網路上不會路由。'], ['DHCP', '發位址，也給遮罩、閘道和 DNS 伺服器。'], ['NAT', '換成公開位址上網，但不是防火牆。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('讓朋友從外面連到你家 NAS？', 640, 180, 'gold'));
          c.opts = [['A', '換一組 DNS', 'no', 300], ['B', '設定連接埠轉送', 'ok', 410]].map(([n, t, r, y], i) => {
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
