// Cache only the generic, device-only app. Never cache sign-in pages or API data.
const cacheName = "targetset-offline-BUILD_HASH";
const files = ["/offline", "/manifest.webmanifest", "/icon192.png", "/icon512.png"];
self.addEventListener("install", event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await Promise.all(files.map(async path => {
    const response = await fetch(path, {cache:"reload",redirect:"error"});
    if (!response.ok) throw Error(path);
    if(path==="/offline" && !(await response.clone().text()).includes("const deviceOnly = true")) throw Error("Missing offline shell");
    await cache.put(path,response);
  }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for(const name of await caches.keys()){
    if(name.startsWith("targetset-offline-") && name!==cacheName) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if(event.request.method!=="GET" || url.origin!==location.origin || !files.includes(url.pathname)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(url.pathname)) || fetch(event.request)));
});
