// net-05「UDP 與 TCP 的取捨」的畫面。旁白在 net-05_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P, s = 4) => px('packet', s, P), RED = '#c8564b', TEAL = '#8fe3da', GOLD = '#e8c877';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const pair = (c, l, r, y = 320, ls = 'pc', rs = 'server') => { c.L = F(ls, 240, y, l); c.R = F(rs, 1040, y, r); c.ln = link(c.L, c.R, y - 20); show(c.L, c.R, c.ln); };
  const bar = (n, d, y) => el(`<div class="xp-layer-bar"><b>${n}</b><span>${d}</span></div>`, 640, y);

  return {
    intro: {
      build(c) { pair(c, '送方', '收方'); },
      cues: [
        (c) => { c.b = B('什麼都不保證，還有人用？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); c.g = T('不交握・不重傳・送出就算數', 640, 190, 'gold'); pop(c.g, 300); stream(c.ln, pkt(TEAL), 1, 5, 1100); },
        () => { pop(T('它少了哪些東西？', 640, 460, 'teal'), 300); },
      ],
    },
    bare: { board: 1,
      build() {},
      cues: [
        () => { [['不交握', 340], ['不編序號', 540], ['不確認', 740], ['不重傳', 940]].forEach(([t, x], i) => pop(T(t, x, 190, 'bad'), 1400 + i * 500)); },
        () => { [['來源埠', 340], ['目的埠', 540], ['長度', 740], ['檢查碼', 940]].forEach(([t, x], i) => pop(T(t, x, 300, 'teal'), 300 + i * 450)); pop(T('標頭只有 8 個位元組', 640, 390, 'gold'), 2400); },
        () => { [0, 1, 2].forEach((i) => fly([200, 490], i === 1 ? [640, 560] : [1080, 490], pkt(i === 1 ? RED : TEAL), '', i === 1 ? 600 : 1000, i * 500));
          pop(T('掉了也不補', 640, 490, 'bad'), 1700); },
        () => {},
      ],
    },
    late: {
      build(c) { pair(c, '視訊通話', '對方', 320, 'video', 'phone'); stream(c.ln, pkt(TEAL), 1, 3, 1400); },
      cues: [
        () => { pop(T('延遲低、負擔小', 640, 190, 'ok'), 300); },
        (c) => { fly(c.L, c.R, tag('一秒前的畫面', 'dim'), '', 2200, 200, () => { c.x = T('晚到：已經沒用', 640, 460, 'bad'); pop(c.x); }); },
        (c) => { c.x && out(c.x); later(300, () => pop(T('跳過，直接送最新的', 640, 460, 'ok'))); pop(F('game', 240, 490, '線上遊戲', 5), 2400); },
      ],
    },
    dns: {
      build(c) { pair(c, '你的電腦', 'DNS 解析器'); },
      cues: [
        (c) => { c.b = B('還有誰用 UDP？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); fly(c.L, c.R, tag('問', 'gold'), '', 700, 300); fly(c.R, c.L, tag('答', 'teal'), '', 700, 1300);
          fly(c.L, [640, 440], pkt(RED), '', 600, 2400, () => { pop(T('掉了：重問一次就好', 640, 460, 'gold')); }); },
        () => { pop(T('不值得先花一次來回去交握', 640, 190, 'teal'), 300); },
      ],
    },
    live: {
      build(c) { c.row = [['phone', 330, '網路語音'], ['video', 640, '視訊通話'], ['pc', 950, '互動直播']].map(([s, x, l]) => F(s, x, 310, l, 5)); c.row.forEach(k.hide); },
      cues: [
        (c) => { c.row.forEach((e, i) => pop(e, 200 + i * 600)); c.u = T('即時串流 → 常用 UDP', 640, 470, 'teal'); pop(c.u, 2600); },
        (c) => { c.b = B('一般平台的直播呢？', 640, 180); pop(c.b, 200); },
        (c) => { out(c.b); out(c.u); later(300, () => { pop(T('HTTP 分段傳送', 640, 180, 'gold')); pop(T('先緩衝幾秒 → 反而走 TCP', 640, 470, 'gold'), 1500); }); },
      ],
    },
    tcp: { board: 1,
      build() {},
      cues: [
        (c) => { c.b = B('什麼時候用 TCP？', 640, 190); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('一個位元組都不能錯', 640, 190, 'gold'), 300); },
        () => { [['pc', 310, '網頁'], ['doc', 530, '檔案下載'], ['env', 750, '電子郵件'], ['server', 970, '資料庫']].forEach(([s, x, l], i) => pop(F(s, x, 380, l, 5), 300 + i * 600)); },
      ],
    },
    hol: {
      build(c) { pair(c, '送方', '收方', 300, 'video', 'phone'); },
      cues: [
        (c) => { c.b = B('用 TCP 比較穩？', 640, 180); pop(c.b, 200); },
        (c) => { out(c.b); c.g = T('代價：交握時間＋線頭阻塞', 640, 180, 'gold'); pop(c.g, 300); },
        () => { pop(T('1 掉了', 380, 450, 'bad'), 200); [['2', 560], ['3', 680], ['4', 800]].forEach(([t, x], i) => fly([300, 280], [x, 450], tag(t, 'dim'), '', 600, 800 + i * 400, () => pop(T(t, x, 450, 'dim'))));
          pop(F('hourglass', 960, 450, '', 5), 2600); },
        (c) => { out(c.g); later(300, () => pop(T('畫面卡住，晚到的已經沒用', 640, 180, 'bad'))); cam(640, 360, 1.06); back(2400); },
      ],
    },
    compare: {
      build() {},
      cues: [
        () => { pop(T('TCP', 400, 190, 'gold')); [['先建立連線', 280], ['可靠、有序', 360], ['標頭至少 20 位元組', 440]].forEach(([t, y], i) => pop(T(t, 400, y), 600 + i * 700)); },
        () => { pop(T('UDP', 880, 190, 'teal')); [['免連線', 280], ['不保證送達、順序', 360], ['標頭 8 位元組', 440]].forEach(([t, y], i) => pop(T(t, 880, y), 600 + i * 900)); },
        () => { pop(T('取捨：放棄可靠，換低延遲', 640, 525, 'ok'), 1200); },
      ],
    },
    quic: { board: 1,
      build(c) { c.b = [['HTTP/3', '建在 QUIC 上', 270], ['QUIC', '可靠傳輸・壅塞控制・加密', 360], ['UDP', '本身什麼都不保證', 450]].map(([n, d, y]) => bar(n, d, y)); c.b.forEach(k.hide); },
      cues: [
        (c) => { pop(c.b[2], 200); c.b[2].firstChild.classList.add('on'); c.g = T('上層可以自己補', 640, 170, 'gold'); pop(c.g, 1500); },
        (c) => { pop(c.b[1], 300); later(1000, () => c.b[1].firstChild.classList.add('on')); },
        (c) => { pop(c.b[0], 200); later(600, () => c.b[0].firstChild.classList.add('on')); cam(640, 330, 1.06); back(1800); },
        (c) => { out(c.g); later(300, () => pop(T('UDP 沒有壅塞控制：應用程式要自己節制', 640, 170, 'bad'))); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['UDP 很陽春', '不交握、不重傳，標頭 8 位元組，延遲低。'], ['看情境選', '晚到沒用選 UDP，要完整選 TCP。'], ['上層自己補', 'QUIC 在 UDP 上做可靠與加密。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('HTTP/3 底下的 QUIC 建在哪個協定上？', 640, 180, 'gold'));
          c.opts = [['A', 'UDP', 'ok', 300], ['B', 'TCP', 'no', 410]].map(([n, t, r, y], i) => {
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
