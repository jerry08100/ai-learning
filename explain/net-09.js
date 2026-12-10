// net-09「HTTP/2 與 HTTP/3（QUIC）」的畫面。旁白在 net-09_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), TEAL = '#8fe3da', GOLD = '#e8c877', RED = '#c8564b', ORANGE = '#e39a62';
  const pair = (c, l = '瀏覽器', r = '伺服器', ln = true, ls = 'pc') => { c.L = F(ls, 200, 330, l); c.R = F('server', 1080, 330, r); show(c.L, c.R); if (ln) { c.ln = link(c.L, c.R, 310); pop(c.ln, 320); } };

  return {
    intro: {
      build(c) { pair(c, '瀏覽器', '伺服器', false); },
      cues: [
        (c) => { c.b = B('一個一個排隊？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); c.q = ['回應 1', '回應 2', '回應 3', '回應 4'].map((t, i) => T(t, 430 + i * 160, 470, i ? '' : 'bad')); c.q.forEach((e, i) => pop(e, 300 + i * 250));
          c.hg = F('hourglass', 430, 385, '', 5); pop(c.hg, 1800); },
        (c) => { [...c.q, c.hg].forEach((e) => out(e));
          later(400, () => { [230, 330, 430].forEach((y, i) => { const l = link(c.L, c.R, y); pop(l, i * 300); stream(l, pkt(i % 2 ? GOLD : TEAL), 1, 2, 2000); }); pop(T('同時開好幾條連線', 640, 525, 'gold'), 1400); }); },
      ],
    },
    pipe: {
      build(c) { pair(c); },
      cues: [
        (c) => { [0, 250, 500].forEach((d) => fly(c.L, c.R, pkt(GOLD), '', 700, 1600 + d)); pop(T('不等回應就連送', 640, 190, 'gold'), 2400); },
        (c) => { [0, 900, 1800].forEach((d, i) => fly(c.R, c.L, tag(`${i + 1}`, 'teal'), '', 700, d)); pop(T('回應照順序回', 640, 450), 600); pop(T('瀏覽器幾乎不用', 640, 525, 'bad'), 2800); },
      ],
    },
    mux: {
      build(c) { pair(c); },
      cues: [
        (c) => { c.t = T('一條連線，交錯傳送', 640, 190, 'gold'); pop(c.t, 1200); stream(c.ln, pkt(TEAL), 1, 3, 2400); stream(c.ln, pkt(GOLD), 1, 2, 1700); },
        () => { pop(T('訊框：標著串流編號', 640, 530), 600); pop(T('串流 3：CSS', 450, 450, 'teal'), 2200); pop(T('串流 5：圖片', 830, 450, 'gold'), 2700); },
        (c) => { out(c.t); pop(T('誰先好誰先回', 640, 190, 'ok'), 400); },
      ],
    },
    hpack: {
      build() {},
      cues: [
        (c) => { c.b = B('標頭重複很多？', 640, 190); pop(c.b, 200); c.l = [300, 370, 440].map((y) => T('Cookie: 一長串…', 420, y)); c.l.forEach((e, i) => pop(e, 900 + i * 250)); },
        (c) => { out(c.b); pop(T('HPACK 標頭壓縮', 640, 190, 'gold'), 400);
          c.l.forEach((e, i) => fly(e, [880, 300 + i * 70], tag('#62', 'teal'), '', 700, 1400 + i * 250, () => pop(T('代號 #62', 880, 300 + i * 70, 'teal')))); },
        () => { pop(T('二進位格式・語意不變', 640, 525, 'ok'), 800); },
      ],
    },
    tcphol: {
      build(c) { pair(c); stream(c.ln, pkt(TEAL), 1, 3, 2400); stream(c.ln, pkt(GOLD), 1, 2, 1700); },
      cues: [
        () => { pop(T('HTTP/2 跑在 TCP 上', 640, 190, 'gold'), 300); },
        (c) => { fly([640, 310], [640, 395], pkt(RED), '', 600, 1600, () => stamp(px('cross', 5), 640, 395, 0));
          later(2400, () => A(c.ln, [{ opacity: 1 }, { opacity: .3 }])); pop(T('所有串流都等', 600, 470, 'bad'), 2600); pop(F('hourglass', 820, 470, '', 5), 2900); },
        () => { pop(T('線頭阻塞：HTTP 層 → TCP 層', 640, 545, 'gold'), 600); },
      ],
    },
    quic: {
      build(c) { pair(c, '瀏覽器', '伺服器', false); },
      cues: [
        (c) => { c.lab = T('QUIC：建在 UDP 上', 640, 170, 'gold'); pop(c.lab, 600);
          c.lanes = [230, 330, 430].map((y, i) => { const l = link(c.L, c.R, y); pop(l, 1200 + i * 250); stream(l, pkt([TEAL, GOLD, ORANGE][i]), 1, 2, 2000 + i * 300); return l; }); },
        (c) => { later(800, () => { A(c.lanes[1], [{ opacity: 1 }, { opacity: .3 }]); stamp(px('cross', 5), 640, 330, 200); }); pop(T('掉包的那條要等', 420, 520, 'bad'), 1600); },
        () => { pop(T('其他照常前進', 860, 520, 'ok'), 200); },
        (c) => { out(c.lab); c.b = B('UDP 不可靠？', 640, 170); pop(c.b, 400); },
        (c) => { out(c.b); pop(T('QUIC 自己補回可靠傳輸', 640, 170, 'ok'), 400); },
      ],
    },
    fast: { board: 1,
      build(c) { pair(c, '瀏覽器', '伺服器', false); },
      cues: [
        (c) => { fly(c.L, c.R, tag('QUIC＋TLS 1.3', 'gold'), '', 900, 800, () => fly(c.R, c.L, tag('OK', 'teal'), '', 900, 0)); pop(T('加密連線：一次來回', 640, 200, 'ok'), 2800); },
        (c) => { pop(T('0-RTT：第一個封包就帶資料', 640, 290, 'gold'), 600); fly(c.L, c.R, tag('GET', 'teal'), '', 900, 1600); },
        (c) => { [0, 400].forEach((d) => fly([300, 400], c.R, pkt(RED), '', 800, 300 + d)); pop(T('可能被重送', 640, 400, 'bad'), 900); pop(T('只適合不改變狀態的請求', 640, 480, 'teal'), 2600); },
      ],
    },
    cid: {
      build(c) { pair(c, '手機', '伺服器', false, 'phone'); c.net = T('Wi-Fi', 200, 460, 'teal'); pop(c.net, 400); },
      cues: [
        (c) => { c.b = B('會斷嗎？', 640, 190); pop(c.b, 1400); },
        (c) => { out(c.b); pop(T('連線 ID', 640, 250, 'gold'), 600); fly(c.L, c.R, pkt(GOLD), '', 900, 1400); },
        (c) => { out(c.net); later(350, () => { c.net = T('行動網路', 200, 460, 'gold'); pop(c.net); fly(c.L, c.R, pkt(GOLD), '', 900, 500); pop(T('IP 改了，連線照常', 640, 400, 'ok'), 1200); }); },
        () => { pop(T('HTTP/3 標頭壓縮：QPACK', 640, 525, 'teal'), 600); },
      ],
    },
    altsvc: {
      build(c) { pair(c); },
      cues: [
        (c) => { c.b = B('怎麼知道？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); fly(c.L, c.R, tag('HTTP/2', 'teal'), '', 900, 300); pop(T('先用 HTTP/2 或 1.1 連上', 640, 190, 'teal'), 1200); },
        (c) => { fly(c.R, c.L, tag('Alt-Svc', 'gold'), '', 1000, 1400, () => { pop(T('Alt-Svc：可以改用 HTTP/3', 640, 450, 'gold')); stream(c.ln, pkt(GOLD), 1, 3, 2000); pop(T('之後走 QUIC', 640, 525, 'ok'), 1400); }); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['HTTP/2 多工', '一條 TCP 上訊框交錯，不必排隊。'], ['TCP 線頭阻塞', '掉一個封包，所有串流一起等；HTTP/3 改走 QUIC。'], ['QUIC 更快', '一次來回、0-RTT，換網路連線也能延續。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('哪種請求最不該放進 0-RTT？', 640, 180, 'gold'));
          c.opts = [['A', '讀取首頁', 'no', 300], ['B', '送出付款', 'ok', 410]].map(([n, t, r, y], i) => {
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
