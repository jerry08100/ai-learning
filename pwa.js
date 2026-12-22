// 註冊離線快取（六個頁面共用）。第一次來時 service worker 還沒接管，這頁載過的檔案清單交給它補存，離線才打得開
(() => {
  const sw = navigator.serviceWorker; if (!sw) return;
  const first = !sw.controller;
  sw.addEventListener('controllerchange', () => { if (!first) return;
    sw.controller.postMessage([location.href]);
    new PerformanceObserver((l) => sw.controller?.postMessage(l.getEntries().map((e) => e.name))).observe({ type: 'resource', buffered: true });
  }, { once: true });
  sw.register('sw.js').catch(() => {});
})();
