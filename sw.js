// 오프라인용: 처음 온라인에서 한 번 열면 파일을 저장해 두고, 이후엔 인터넷 없이 연다.
// 앱을 업데이트할 때는 VERSION 숫자만 올리면 새 파일로 바뀐다.
const VERSION = 'dcm-v0.4.4';
const FILES = ['./', './index.html', './manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 온라인이면 새 파일, 끊겼거나 3초 안에 다 못 받으면 저장된 파일 (와이파이만 잡히고 인터넷이 안 되는 곳)
  const saved = () => caches.match(e.request).then(r => r || caches.match('./index.html'));
  const net = fetch(e.request).then(async r => { if (r.ok) { const c = r.clone(); await caches.open(VERSION).then(x => x.put(e.request, c)).catch(() => {}); } return r; });
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(saved).then(r => r || net);
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, slow]).catch(async err => (await saved()) || Promise.reject(err)));
});
