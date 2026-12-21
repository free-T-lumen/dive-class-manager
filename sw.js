// 오프라인용: 처음 온라인에서 한 번 열면 파일을 저장해 두고, 이후엔 인터넷 없이 연다.
// 앱을 업데이트할 때는 VERSION 숫자만 올리면 새 파일로 바뀐다.
const VERSION = 'dcm-v0.4.1';
const FILES = ['./', './index.html', './manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 온라인이면 새 파일, 오프라인이면 저장된 파일
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
