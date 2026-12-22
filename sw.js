// 離線快取：安裝時只存首頁需要的檔（SHELL），其他檔案用到才存；打開過的國家離線都能再打開。
// 改版要更新快取時，把 CACHE 版號 +1（舊快取裡有的檔會跟著換成新版，見 carry）。

const CACHE = 'ipas-v141';
const SHELL = ['./', 'index.html', 'world.css', 'pwa.js', 'fx.js', 'worldmap.js', 'world.json', 'earth-world.json', 'history-world.json', 'manifest.json', 'favicon.svg', 'icon-192.png', 'assets/home/isle-earth.webp', 'assets/home/isle-ai.webp', 'assets/home/isle-history.webp', 'assets/cubic11-fill.woff2'];
const bare = (u) => { const x = new URL(u, self.registration.scope); x.search = x.hash = ''; return x.href; }; // 網址去掉 ?v=，同一個檔只存一份
const FRESH = /(\/|\.(json|js|css|html))$/; // 頁面、程式、資料；其他是圖、字型、聲音
const put = (c, u, r) => (r.status === 200 ? c.put(bare(u), r.clone()).catch(() => {}) : null); // 206 片段（聲音）不能存

// 這台用過的檔（舊快取裡有、SHELL 沒有）帶到新快取：程式與資料抓新版，圖與字型直接搬；抓不到（檔案已移除、網路斷）就算了，下次用到再存
async function carry(c) {
  const have = new Set(SHELL.map(bare)), jobs = [];
  for (const k of await caches.keys()) if (k !== CACHE) { const old = await caches.open(k);
    for (const r of await old.keys()) { const u = bare(r.url); if (have.has(u)) continue; have.add(u);
      jobs.push(FRESH.test(u) ? fetch(u, { cache: 'no-cache' }).then((n) => put(c, u, n)) : old.match(r).then((n) => put(c, u, n))); } }
  await Promise.allSettled(jobs);
}
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL.map((u) => new Request(u, { cache: 'no-cache' }))); // 原子：任一失敗則安裝失敗；no-cache＝跟伺服器確認過是新版才存
    await carry(c);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 第一次來：頁面在 service worker 接管前載過的檔，補存進快取（pwa.js 送來的網址清單；瀏覽器自己的快取還在，不會重新下載）
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(e.data.filter((u) => u.startsWith(self.registration.scope)).map(async (u) => (await c.match(bare(u))) || put(c, u, await fetch(u))))));
});
// 推播：顯示通知
self.addEventListener('push', (e) => {
  let d = { title: '知識世界', body: '今天也來學一則吧', url: '/' };
  try { d = { ...d, ...e.data.json() }; } catch {}
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  // 一律錨定到本 app 的 scope：payload 帶絕對路徑 '/' 會開到網域根（GitHub Pages 子站會跑掉）
  const raw = (e.notification.data && e.notification.data.url) || './';
  const url = new URL(raw.replace(/^\//, './'), self.registration.scope).href;
  // includeUncontrolled：沒加抓不到已安裝 PWA 的視窗 → 會在瀏覽器又開一個而非聚焦 app
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if (w.url.startsWith(self.registration.scope) && 'focus' in w) return w.focus();
    return self.clients.openWindow(url);
  }));
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  // 只接管同源 GET；跨網域（同步後端）不攔
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const fresh = r.mode === 'navigate' || FRESH.test(bare(r.url));
  // 頁面、程式、資料都跟伺服器確認過是新版（沒變只回 304），免得改版後 10 分鐘內新舊程式混用
  const net = (c) => fetch(r, fresh ? { cache: 'no-cache' } : undefined).then((res) => { put(c, r.url, res); return res; });
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = () => c.match(bare(r.url));
    // 頁面、程式與資料先抓網路，內容一改就看得到；離線才退回快取（沒打開過的頁面退回首頁）
    if (fresh) return net(c).catch(async () => (await hit()) || (r.mode === 'navigate' ? c.match('./') : Response.error()));
    // 圖、字型、聲音先給快取，背景更新
    const old = await hit(), n = net(c); if (!old) return n;
    n.catch(() => {}); return old;
  }));
});
