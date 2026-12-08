/* 생선까시 홈페이지 서비스 워커
   - 설치 가능한 앱(홈 화면 추가) 조건을 채우기 위한 최소 구성
   - 평소에는 네트워크에서 그대로 받아와 항상 최신 메뉴를 보여주고,
     연결이 끊겼을 때만 마지막으로 받아 둔 화면을 보여줍니다. */
const CACHE_NAME = "kkasi-shell-v2";
const PRECACHE = ["/", "/manifest.json", "/images/icon-192.png?v=2"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => cached || caches.match("/"))
      )
  );
});
