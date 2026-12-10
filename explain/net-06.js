// net-06「HTTP 請求與回應」的畫面。旁白在 net-06_旁白稿.json；cues[n] 在第 n 句開始時觸發。
// 座標＝1280×720 畫布、物件中心點。安全區：名詞卡 y<110、字幕 y>595、主持人左下右下角（x<150 或 x>1130 且 y>540），主要物件放 y 140～550。
export default (k) => {
  const { el, pop, out, fly, stamp, cam, link, stream, px, fig, tag, bub, later, A } = k;
  const F = (s, x, y, lab = '', sc = 6, P) => el(fig(px(s, sc, P), lab), x, y);
  const T = (t, x, y, cls = '') => el(tag(t, cls), x, y);
  const B = (t, x, y) => el(bub(t), x, y);
  const show = (...es) => es.forEach((e, i) => pop(e, i * 160));
  const pkt = (P) => px('packet', 4, P), TEAL = '#8fe3da';
  const back = (ms) => later(ms, () => cam(640, 360, 1));
  const pair = (c, y = 330) => { c.L = F('pc', 230, y, '瀏覽器'); c.R = F('server', 1050, y, '伺服器'); c.ln = link(c.L, c.R, y - 20); show(c.L, c.R, c.ln); };
  // 狀態碼五大類（y＝代碼那一列）
  const CODES = [['1xx', '資訊'], ['2xx', '成功'], ['3xx', '重新導向'], ['4xx', '用戶端錯誤'], ['5xx', '伺服器錯誤']];
  const cx = (i) => 200 + i * 220;

  return {
    intro: {
      build(c) { pair(c); },
      cues: [
        (c) => { c.b = B('在說什麼？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); fly(c.L, c.R, tag('GET /news', 'gold'), '', 1000, 300, () => pop(T('請求：GET /news', 640, 210, 'gold'))); },
        (c) => { fly(c.R, c.L, px('doc', 4), '', 1000, 300, () => { pop(T('回應：200 OK＋HTML', 640, 450, 'teal')); pop(T('＋一堆標頭', 640, 525), 1200); }); },
      ],
    },
    req: { board: 1,
      build() {},
      cues: [
        () => { pop(T('GET', 440, 200, 'gold')); pop(T('/news', 600, 200), 1400); pop(T('方法', 440, 275), 400); pop(T('目標路徑', 620, 275), 1800); },
        () => { pop(T('Host: www.example.com', 640, 360, 'teal'), 500); pop(T('Cookie: …', 640, 430, 'teal'), 900); pop(T('名稱: 值', 1010, 395, 'gold'), 1800); },
        () => { pop(T('內容：表單資料', 640, 510), 1200); cam(640, 360, 1.05); back(2200); },
      ],
    },
    methods: { board: 1,
      build() {},
      cues: [
        ...[[['GET', '取得資源'], ['POST', '送出資料讓伺服器處理']], [['PUT', '建立或整個取代資源'], ['DELETE', '刪除資源']], [['HEAD', '同 GET，只要標頭']]]
          .map((rows, j) => () => rows.forEach(([m, d], i) => { const y = 175 + (j * 2 + i) * 75, t = 900 * i;
            pop(T(m, 420, y, 'gold'), t); pop(T(d, 760, y), t + 300); })),
      ],
    },
    safe: {
      build() {},
      cues: [
        (c) => { c.b = B('GET 也能刪資料？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); c.s = T('安全：GET、HEAD', 640, 190, 'ok'); pop(c.s, 300); c.sv = F('server', 640, 330, '資料不變'); pop(c.sv, 700);
          [0, 600].forEach((d) => fly([300, 320], c.sv, tag('GET', 'gold'), '', 700, 1200 + d)); },
        () => { pop(T('冪等：PUT、DELETE＋安全方法', 640, 450, 'teal'), 1200); pop(T('DELETE 兩次 → 都是「已刪除」', 640, 525), 3200); },
        (c) => { out(c.s); pop(T('POST 不保證：重送可能重複下單', 640, 190, 'bad'), 300); },
      ],
    },
    status: {
      build(c) { c.code = CODES.map(([n], i) => T(n, cx(i), 270, i === 2 ? 'gold' : i === 1 ? 'ok' : '')); c.code.forEach(k.hide); },
      cues: [
        (c) => { pop(T('三位數，看第一位', 640, 180, 'gold'), 300); c.code.forEach((e, i) => pop(e, 1200 + i * 220)); },
        () => { pop(T('資訊', cx(0), 345), 200); pop(T('成功', cx(1), 345, 'ok'), 1200); pop(T('200 OK', cx(1), 430), 2200); pop(T('201 Created', cx(1), 505), 2800); },
        () => { pop(T('重新導向', cx(2), 345, 'gold'), 600); pop(T('301 永久搬家', cx(2), 430), 2000); pop(T('304 沒修改', cx(2), 505), 2800); },
      ],
    },
    err: {
      build(c) { c.code = CODES.map(([n], i) => T(n, cx(i), 210, i > 2 ? 'bad' : 'dim')); c.lab = CODES.map(([, l], i) => T(l, cx(i), 285, i > 2 ? '' : 'dim')); show(...c.code); k.hide(c.lab[3]); k.hide(c.lab[4]); },
      cues: [
        (c) => { c.b = B('404＝伺服器壞了？', 640, 450); pop(c.b, 300); },
        (c) => { out(c.b); pop(c.lab[3], 400); pop(T('404 找不到', cx(3), 380), 2600); pop(T('用戶端：請求有問題', 420, 430, 'bad'), 1400); },
        (c) => { pop(c.lab[4], 300); pop(T('500 內部錯誤', cx(4), 380), 1400); pop(T('503 暫時無法服務', cx(4), 460), 2600); pop(T('伺服器端出錯', 420, 510, 'bad'), 600);
          later(3000, () => { cam(640, 360, 1.05); back(2000); }); },
      ],
    },
    auth: {
      build() {},
      cues: [
        (c) => { c.b = B('401 和 403 差在哪？', 640, 200); pop(c.b, 200); },
        (c) => { out(c.b); pop(T('401', 360, 200, 'gold')); pop(F('key', 360, 320, '還沒驗證身分', 8), 500); pop(T('先提供身分驗證', 360, 450, 'teal'), 2200); },
        () => { pop(T('403', 920, 200, 'bad')); pop(F('lock', 920, 320, '已登入、權限不夠', 6), 900); pop(T('重新登入也沒用', 920, 450, 'bad'), 2800); stamp(px('cross', 5), 1080, 320, 3200); },
      ],
    },
    headers: {
      build(c) { c.a = T('請求標頭', 380, 180, 'gold'); c.b = T('回應標頭', 900, 180, 'gold'); show(F('pc', 230, 180, '', 3), c.a, F('server', 1060, 180, '', 3), c.b); },
      cues: [
        () => { pop(T('Host：要找哪個網站', 380, 260, 'teal'), 300); [300, 420, 540].forEach((x, i) => pop(F('house', x, 360, '', 3), 2200 + i * 200)); pop(T('一台伺服器，很多網站', 420, 440), 3000); },
        (c) => { c.r = ['User-Agent', 'Accept', 'Cookie'].map((t, i) => T(t, [260, 430, 580][i], 515, 'teal')); c.r.forEach((e, i) => pop(e, 200 + i * 450)); },
        () => { pop(T('Content-Type：HTML／JSON／圖片', 900, 260, 'teal'), 600); },
        () => { pop(T('Cache-Control：能快取多久', 900, 330, 'teal'), 300); pop(T('Location：導向目的地', 900, 400, 'teal'), 2400); },
      ],
    },
    state: {
      build(c) { pair(c); },
      cues: [
        (c) => { c.b = B('伺服器怎麼知道是我？', 640, 190); pop(c.b, 300); },
        (c) => { out(c.b); [0, 1100].forEach((d, i) => fly(c.L, c.R, tag(i ? 'GET /b' : 'GET /a', 'gold'), '', 800, 400 + d));
          c.no = T('不記得上一個請求', 1030, 470, 'bad'); pop(c.no, 2500); },
        (c) => { fly(c.R, c.L, tag('Set-Cookie', 'gold'), '', 1000, 1800, () => { c.ck = F('doc', 230, 470, 'Cookie', 4); pop(c.ck); }); },
        (c) => { fly(c.L, c.R, tag('GET＋Cookie', 'teal'), '', 1000, 300, () => { out(c.no); pop(T('知道是你了', 1030, 470, 'ok'), 300); stamp(px('check', 6), 1050, 190, 500, true); });
          stream(c.ln, pkt(TEAL), 1, 3); },
      ],
    },
    ver: {
      build() {},
      cues: [
        () => { pop(T('HTTP/1.1', 330, 210, 'gold'), 200); pop(T('文字：GET /news', 760, 210), 1000); },
        () => { pop(T('HTTP/2', 330, 320, 'teal'), 200); pop(T('HTTP/3', 330, 400, 'teal'), 700); pop(T('二進位：0100 1011 …', 760, 360), 1400); },
        () => { pop(T('方法・狀態碼・標頭：語意一樣', 640, 500, 'ok'), 400); later(1600, () => { cam(640, 360, 1.05); back(2000); }); },
      ],
    },
    recap: {
      build() {},
      cues: [
        () => pop(T('重點回顧', 640, 170, 'gold')),
        ...[['請求', '方法＋路徑＋標頭；GET 安全，PUT、DELETE 冪等。'], ['狀態碼看第一位', '2 成功、3 導向、4 你的錯、5 伺服器的錯。'], ['無狀態', '登入靠 Cookie，每次請求帶著走。']]
          .map(([b, p], i) => () => pop(el(`<div class="xp-card"><span class="n">${i + 1}</span><b>${b}</b><p>${p}</p></div>`, 270 + i * 370, 370))),
      ],
    },
    quiz: {
      build() {},
      cues: [
        (c) => { pop(T('沒登入、要你先證明身分，回哪個？', 640, 180, 'gold'));
          c.opts = [['A', '403 禁止存取', 'no', 300], ['B', '401 未驗證身分', 'ok', 410]].map(([n, t, r, y], i) => {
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
