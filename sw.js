// Service worker do site: busca sempre na internet e guarda uma cópia (uma só, sem ?query) para abrir sem internet. VERSION muda sozinha a cada build.
const VERSION='mr-site-b40e57d2',FILES=['manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;const k=u.origin+u.pathname.replace(/index\.html$/,'');e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSION).then(x=>x.put(k,c)).catch(()=>{})}return r}).catch(()=>caches.match(k).then(m=>m||Response.error())))});
