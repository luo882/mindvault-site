/* MindVault 官网数据埋点：
 * 1) 点击量（PV）：页面加载完成后向 <api>/track/pageview 上报一次；
 * 2) 下载量：点击安装包/便携包下载链接（任意指向 MindVault-x.y.z-Setup.exe / -portable.zip 的链接）时
 *    向 <api>/track/download?file=<文件名> 上报一次。
 * 用法：<script src="stats-beacon.js" data-api="https://<FC公网地址>" defer></script>
 * 设计：sendBeacon + text/plain（CORS 简单请求，不触发预检）；失败静默，不影响页面与下载。
 */
(function () {
  var script = document.currentScript;
  var api = (script && script.getAttribute('data-api')) || window.MV_STATS_API || '';
  if (!api) return;
  api = String(api).replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(api)) return;

  function track(path) {
    var url = api + path;
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob(['{}'], { type: 'text/plain;charset=UTF-8' });
        if (navigator.sendBeacon(url, blob)) return;
      }
    } catch (e) { /* 忽略，走 fetch 兜底 */ }
    try {
      fetch(url, {
        method: 'POST',
        body: '{}',
        keepalive: true,
        mode: 'cors',
        credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
      }).catch(function () {});
    } catch (e) { /* 静默失败 */ }
  }

  // 1) 页面点击量
  if (document.readyState === 'complete') track('/track/pageview');
  else window.addEventListener('load', function () { track('/track/pageview'); }, { once: true });

  // 2) 下载按钮点击量（捕获阶段监听，确保在跳转/下载开始前发出请求）
  var FILE_RE = /MindVault-\d+\.\d+\.\d+-(?:Setup\.exe|portable\.zip)/;
  document.addEventListener('click', function (ev) {
    try {
      var el = ev.target;
      while (el && el !== document && !(el.tagName === 'A' && el.getAttribute('href'))) el = el.parentNode;
      if (!el || el === document) return;
      var href = el.getAttribute('href') || '';
      var m = FILE_RE.exec(href);
      if (!m) return;
      track('/track/download?file=' + encodeURIComponent(m[0]));
    } catch (e) { /* 静默失败 */ }
  }, true);
})();
