// net-11「WebSocket 與 WebRTC」的畫面。旁白在 net-11_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, link, stream, px, fig, tag, bub, later } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), LOCK = px('lock', 3), TEAL = '#8fe3da', GOLD = '#e8c877';
  const pair = (c, l = '瀏覽器', r = '伺服器', y = 330, rs = 'server') => { c.L = F('pc', 200, y, l); c.R = F(rs, 1080, y, r); show(c.L, c.R); };
  // a → b → c 接力飛
  const via = (a, b, d, html, delay = 0, done) => fly(a, b, html, '', 700, delay, () => fly(b, d, html, '', 700, 0, done));

  return {
    intro: {
      build(c) { pair(c, '瀏覽器', '聊天伺服器'); },
      cues: [
        (c) => { c.b = B('新訊息自己跳出來？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); fly(c.L, c.R, tag('問', 'gold'), '', 800, 300, () => fly(c.R, c.L, tag('答', 'teal'), '', 800, 0)); pop(T('你問、伺服器答', 640, 450), 1200); },
        () => { pop(T('一直問，或掛著等', 640, 525, 'gold'), 1600); },
      ],
    },
    poll: {
      build(c) { pair(c); },
      cues: [
        (c) => { [0, 900, 1800, 2700].forEach((d) => fly(c.L, c.R, tag('有新訊息嗎？'), '', 800, 300 + d)); c.t = T('輪詢：每 3 秒問一次', 640, 190, 'gold'); pop(c.t, 1200); },
        (c) => { fly(c.L, [880, 330], tag('請求掛著', 'teal'), '', 800, 200); pop(F('hourglass', 880, 450, '', 5), 1000); pop(T('長輪詢：等有新資料才回', 560, 450, 'teal'), 1400); },
        () => { pop(T('又浪費又麻煩', 640, 530, 'bad'), 200); },
        (c) => { out(c.t); pop(T('單向：Server-Sent Events', 450, 190, 'teal'), 1400); pop(T('雙向：WebSocket', 900, 190, 'ok'), 3800); },
      ],
    },
    upgrade: { board: 1,
      build(c) { pair(c); },
      cues: [
        (c) => { fly(c.L, c.R, tag('Upgrade: websocket', 'gold'), '', 1000, 1200, () => pop(T('HTTP 請求＋Upgrade: websocket', 640, 190, 'gold'))); },
        (c) => { fly(c.R, c.L, tag('101', 'teal'), '', 900, 300, () => pop(T('101 Switching Protocols', 640, 265, 'teal'))); },
        (c) => { c.ln = link(c.L, c.R, 345, 'lit'); pop(c.ln, 600); stream(c.ln, pkt(TEAL), 1, 2, 2200); stream(c.ln, pkt(GOLD), -1, 2, 1800); pop(T('雙向通道，隨時互傳', 640, 430, 'ok'), 1600); },
        () => { pop(T('HTTP/2：改用 CONNECT', 640, 515), 1600); },
      ],
    },
    wss: {
      build() {},
      cues: [
        () => { pop(T('ws://', 330, 220, 'bad'), 200); pop(T('沒有加密', 760, 220), 500); pop(T('wss://', 330, 320, 'ok'), 1300); pop(T(`${LOCK} 跑在 TLS 上`, 760, 320, 'ok'), 1600); },
        (c) => { c.b = B('ws:// 也安全？', 640, 430); pop(c.b, 200); },
        (c) => { out(c.b); stamp(px('cross', 5), 880, 220, 300); pop(T('正式環境用 wss://', 640, 430, 'gold'), 900); },
        () => { const a = F('pc', 300, 510, '', 3), s = F('server', 640, 510, '伺服器', 3), b = F('pc', 980, 510, '', 3); show(a, s, b); via(a, s, b, pkt(TEAL), 1200); },
      ],
    },
    rtc: {
      build(c) { pair(c, '瀏覽器 A', '瀏覽器 B', 330, 'pc'); },
      cues: [
        (c) => { c.t = T('WebRTC：即時影音和資料', 640, 450, 'gold'); pop(c.t, 900); },
        (c) => { out(c.t); c.ln = link(c.L, c.R, 310, 'lit'); pop(c.ln, 300); stream(c.ln, px('video', 2), 1, 2, 2000); stream(c.ln, px('video', 2), -1, 2, 2000);
          pop(T('點對點直傳，延遲更低', 640, 450, 'ok'), 1600); },
        () => { pop(T('多人：媒體伺服器集中轉發', 640, 530, 'teal'), 1200); },
      ],
    },
    nat: {
      build(c) { c.a = F('house', 250, 300, 'NAT 後面', 5); c.b = F('house', 1030, 300, 'NAT 後面', 5); show(c.a, c.b); },
      cues: [
        (c) => { c.q = B('怎麼找到對方？', 640, 300); pop(c.q, 300); },
        (c) => { out(c.q); pop(T('不知道彼此的位址', 640, 300, 'bad'), 1600); },
        () => { pop(T('需要幾個幫手', 640, 450, 'gold'), 300); },
      ],
    },
    signal: {
      build(c) { pair(c, 'A', 'B', 400, 'pc'); c.S = F('server', 640, 210, '信令伺服器', 5); pop(c.S, 300); },
      cues: [
        (c) => { via(c.L, c.S, c.R, tag('SDP', 'gold'), 1200); via(c.R, c.S, c.L, tag('候選位址', 'teal'), 2600); pop(T('交換 SDP＋候選位址', 640, 400, 'teal'), 4000); },
        () => { pop(T('常用 WebSocket 傳', 640, 480), 200); pop(T('規格沒規定怎麼做', 640, 550), 2000); },
      ],
    },
    stun: {
      build(c) { pair(c, 'A', 'B', 420, 'pc'); },
      cues: [
        (c) => { c.S = F('server', 380, 200, 'STUN', 4); pop(c.S); fly(c.L, c.S, pkt(GOLD), '', 700, 600, () => fly(c.S, c.L, tag('公開 IP:埠', 'teal'), '', 800, 0)); pop(T('從外面看的公開 IP 和埠', 380, 300, 'teal'), 2400); },
        (c) => { c.U = F('server', 900, 200, 'TURN', 4); pop(c.U); via(c.L, c.U, c.R, pkt(GOLD), 1400); pop(T('最後手段・很耗頻寬', 900, 300, 'bad'), 3200); },
        (c) => { c.ice = T('ICE：逐一試，挑能通的', 640, 420, 'gold'); pop(c.ice, 300); [0, 700].forEach((d) => fly(c.L, c.R, pkt(TEAL), '', 900, 1000 + d)); },
        (c) => { c.need = T('還是需要伺服器', 640, 510, 'ok'); pop(c.need, 400); },
        // STUN 查到的位址＝候選位址，也走信令交出去：跟信令沒有固定先後
        (c) => { out(c.ice); out(c.need); fly(c.S, c.R, tag('候選位址', 'teal'), '', 1100, 900); c.cand = T('STUN 查到的＝候選位址', 640, 420, 'teal'); pop(c.cand, 2200); pop(T('也靠信令交給對方', 640, 510, 'teal'), 3400); },
        (c) => { out(c.cand); pop(T('查位址、換位址：交錯進行', 640, 420, 'gold'), 400); },
      ],
    },
    media: {
      build(c) { pair(c, 'A', 'B', 380, 'pc'); c.ln = link(c.L, c.R, 360, 'lit'); pop(c.ln, 320); stream(c.ln, LOCK, 1, 3, 2000); },
      cues: [
        () => { pop(T(`${LOCK} DTLS＋SRTP 一律加密`, 640, 220, 'ok'), 1200); },
        () => { pop(T('影音多走 UDP', 640, 470, 'teal'), 300); pop(T('即時比完整重要', 640, 545, 'gold'), 1400); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['WebSocket', 'HTTP 升級成雙向通道，正式環境用 wss://。'], ['WebRTC', '一對一能點對點直傳，延遲更低。'], ['牽線幫手', '信令、STUN、ICE；打不通靠 TURN 轉送。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('正式上線的聊天網站，網址開頭用？', 640, 180, 'gold'));
          c.opts = [['A', 'ws://', 'no', 300], ['B', 'wss://', 'ok', 410]].map(([n, t, r, y], i) => {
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
