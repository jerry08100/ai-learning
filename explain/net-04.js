// net-04「TCP 三向交握與可靠傳輸」的畫面。旁白在 net-04_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A, move } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P, s = 4) => px('packet', s, P), RED = '#c8564b', TEAL = '#8fe3da', GOLD = '#e8c877';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const txt = (e, t, cls) => { e.firstChild.textContent = t; if (cls) e.firstChild.className = 'xp-tag ' + cls; k.SFX.pop(); };
  const pair = (c, l, r, y = 320) => { c.L = F('pc', 240, y, l); c.R = F('server', 1040, y, r); c.ln = link(c.L, c.R, y - 20); show(c.L, c.R, c.ln); };

  return {
    intro: {
      build(c) { pair(c, '用戶端', '伺服器'); },
      cues: [
        (c) => { c.b = B('為什麼要先握手？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); c.bad = [['掉包', 380], ['亂序', 640], ['重複', 900]].map(([t, x], i) => pop(T(t, x, 460, 'bad'), 600 + i * 500)); },
        (c) => { c.bad.forEach((e) => out(e)); c.ok = T('可靠、有順序的位元組串流', 640, 190, 'ok'); pop(c.ok, 300);
          ['1', '2', '3'].forEach((t, i) => fly(c.L, c.R, tag(t, 'teal'), '', 900, 900 + i * 450)); },
      ],
    },
    phone: { board: 1,
      build(c) { c.L = F('phone', 260, 330, '你'); c.R = F('phone', 1020, 330, '朋友'); show(c.L, c.R); },
      cues: [
        (c) => { fly([320, 200], [960, 200], px('packet', 4), '', 700, 300); pop(B('喂？', 640, 200), 700); },
        (c) => { fly([960, 300], [320, 300], px('packet', 4), '', 700, 0); pop(B('聽得到，你聽得到我嗎？', 640, 300), 500);
          fly([320, 400], [960, 400], px('packet', 4), '', 700, 2600); pop(B('聽得到。', 640, 400), 3100); },
        () => { stamp(px('check', 6), 260, 480, 300, true); stamp(px('check', 6), 1020, 480, 600, true); },
      ],
    },
    hs: { board: 1,
      build(c) { c.L = F('pc', 230, 340, '用戶端'); c.R = F('server', 1050, 340, '伺服器'); show(c.L, c.R); },
      cues: [
        (c) => { pop(T('三向交握', 640, 175, 'gold'), 300); },
        (c) => { fly([300, 250], [990, 250], pkt(TEAL), '', 800, 300, () => pop(T('SYN＋初始序號', 640, 250, 'teal'))); },
        (c) => { fly([990, 340], [300, 340], pkt(GOLD), '', 800, 200, () => pop(T('SYN-ACK＋序號＋確認', 640, 340, 'gold')));
          fly([300, 430], [990, 430], pkt(TEAL), '', 800, 3000, () => pop(T('ACK', 640, 430, 'teal'))); },
        () => { pop(F('hourglass', 470, 520, '', 5), 200); pop(T('至少一次 RTT', 700, 520, 'gold'), 600); cam(640, 360, 1.05); back(2400); },
      ],
    },
    why3: { board: 1,
      build() {},
      cues: [
        (c) => { c.b = B('兩步不夠嗎？', 640, 200); pop(c.b, 200); },
        () => { pop(T('雙方都確認能收也能發', 640, 300, 'ok'), 300); pop(T('交換到彼此的起始序號', 640, 390, 'ok'), 2000); },
        () => { pop(F('packet', 290, 490, '殘留的舊 SYN', 5, '#9aa3b8'), 200); stamp(px('cross', 6), 450, 480, 1200); pop(T('不會當成新連線', 760, 490, 'gold'), 1800); },
      ],
    },
    seq: { board: 1,
      build(c) { c.R = F('server', 1080, 330, '收方'); pop(c.R); },
      cues: [
        () => { pop(T('序號：每個位元組都有編號', 600, 190, 'gold'), 300); },
        (c) => { c.s = {}; [['1', 400], ['3', 580], ['2', 760]].forEach(([n, x], i) => later(200 + i * 600, () => fly([150, 330], [x, 330], tag(`第 ${n} 段`, 'teal'), '', 600, 0, () => { c.s[n] = T(`第 ${n} 段`, x, 330, 'teal'); })));
          later(2400, () => { move(c.s['3'], 760, 330, 700); move(c.s['2'], 580, 330, 700); k.SFX.whoosh(); });
          c.dup = T('重複的第 2 段：丟掉', 580, 460, 'dim'); pop(c.dup, 3400); },
        (c) => { out(c.dup); c.ok = T('應用程式：不必擔心掉包、亂序、重複', 600, 460, 'ok'); pop(c.ok, 400); stamp(px('check', 6), 900, 330, 900, true); },
      ],
    },
    ack: {
      build(c) { pair(c, '送方', '收方'); },
      cues: [
        (c) => { fly(c.L, c.R, tag('1～1000 號', 'teal'), '', 1000, 300); },
        (c) => { c.b = B('ACK 裡寫什麼？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); c.n = T('下一個想收：1001', 640, 190, 'gold'); pop(c.n, 300);
          fly(c.R, c.L, tag('ACK 1001', 'gold'), '', 1000, 1300, () => pop(T('1000 號以前都收到了', 640, 460, 'teal'))); },
      ],
    },
    retx: {
      build(c) { pair(c, '送方', '收方'); },
      cues: [
        (c) => { fly([330, 300], [640, 440], pkt(RED), '', 700, 200, () => { c.x = stamp(px('cross', 6), 640, 450); c.h = F('hourglass', 240, 470, '', 5); pop(c.h);
            later(1600, () => { out(c.x); out(c.h); fly(c.L, c.R, pkt(TEAL), '', 800, 200, () => stamp(px('check', 6), 1040, 470, 0, true)); }); }); },
        (c) => { c.b = B('會自動補送？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); c.w = T('第 2、3 段已到：先等著', 640, 190, 'dim'); pop(c.w, 200);
          later(1800, () => { fly(c.L, c.R, tag('第 1 段', 'teal'), '', 900, 0, () => { txt(c.w, '補齊了才交給應用程式', 'ok'); }); }); },
      ],
    },
    flow: {
      build(c) { c.a = F('pc', 240, 240, '送方', 5); c.b = F('server', 1040, 240, '收方', 5); c.l1 = link(c.a, c.b, 225);
        c.c = F('pc', 240, 450, '送方', 5); c.d = F('cloud', 640, 450, '整個網路', 5); c.e = F('server', 1040, 450, '收方', 5); c.l2 = link(c.c, c.d, 440); c.l3 = link(c.d, c.e, 440);
        [c.a, c.b, c.l1, c.c, c.d, c.e, c.l2, c.l3].forEach(k.hide); },
      cues: [
        (c) => { show(c.a, c.b, c.l1); pop(T('接收視窗：還剩一點', 640, 165, 'teal'), 1600); fly(c.b, c.a, tag('慢一點', 'teal'), '', 900, 2400); },
        (c) => { show(c.c, c.d, c.e, c.l2, c.l3); c.g = T('慢慢加大 → 掉包就降速', 640, 540, 'gold'); pop(c.g, 2000); stream(c.l2, pkt(TEAL, 3), 1, 3, 1800); },
        (c) => { c.q = B('不是一樣嗎？', 640, 345); pop(c.q, 200); },
        (c) => { out(c.q); pop(T('上：怕收方來不及　下：怕網路塞車', 640, 345, 'ok'), 400); },
      ],
    },
    fin: {
      build(c) { pair(c, '用戶端', '伺服器'); },
      cues: [
        (c) => { c.b = B('連線怎麼結束？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); [['FIN', 1], ['ACK', -1], ['FIN', -1], ['ACK', 1]].forEach(([t, d], i) => fly(d > 0 ? c.L : c.R, d > 0 ? c.R : c.L, tag(t, t === 'FIN' ? 'gold' : 'teal'), '', 700, 300 + i * 750));
          c.f = T('通常四次交換', 640, 190, 'gold'); pop(c.f, 3400); },
        () => { [['來源 IP', 320], ['來源埠', 540], ['目的 IP', 760], ['目的埠', 980]].forEach(([t, x], i) => pop(T(t, x, 460, 'teal'), 300 + i * 600)); },
        (c) => { out(c.f); later(300, () => [['網頁', 470], ['電子郵件', 640], ['SSH', 810]].forEach(([t, x], i) => pop(T(t, x, 190, 'ok'), i * 500))); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['三向交握', 'SYN、SYN-ACK、ACK，至少花一次 RTT。'], ['可靠三法寶', '序號排順序、ACK 確認、等不到就重傳。'], ['兩種控制', '流量控制顧收方，壅塞控制顧網路。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('掉包時，後面已經到的資料會怎樣？', 640, 180, 'gold'));
          c.opts = [['A', '直接跳過掉的那段', 'no', 300], ['B', '等重傳補齊，才交給應用程式', 'ok', 410]].map(([n, t, r, y], i) => {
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
