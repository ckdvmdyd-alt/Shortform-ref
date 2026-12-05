/* 숏폼 레퍼런스 — 서비스 워커
 * 1) 찜한 영상·썸네일은 Cache Storage(srf-fav-media-v1)에 보관되어, 피드 교체로 서버 파일이
 *    정리되어도 계속 재생된다.
 * 2) index.html/data.json 은 네트워크 우선 + 캐시 폴백(오프라인에서도 마지막 피드가 뜬다).
 * 모든 경로는 서비스 워커 범위(저장소 루트) 기준 상대경로라 저장소 이름과 무관하다.
 */
const MEDIA_CACHE = "srf-fav-media-v1";
const SHELL_CACHE = "srf-shell-v1";
const SHELL = ["./", "index.html", "manifest.json", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const c = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== MEDIA_CACHE && k !== SHELL_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 미디어: 캐시 우선 (찜한 영상은 서버 파일이 사라져도 재생)
  if (/\/(media|thumbs)\//.test(url.pathname)) {
    event.respondWith((async () => {
      const c = await caches.open(MEDIA_CACHE);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); } catch (e) { return Response.error(); }
    })());
    return;
  }

  // 문서·데이터: 네트워크 우선, 실패하면 캐시
  if (req.mode === "navigate" || url.pathname.endsWith("/data.json")) {
    event.respondWith((async () => {
      const c = await caches.open(SHELL_CACHE);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) c.put(req, fresh.clone());
        return fresh;
      } catch (e) {
        const hit = (await c.match(req)) || (await c.match("index.html"));
        return hit || Response.error();
      }
    })());
  }
});
