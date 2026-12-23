// Network first, so updates show right away. Falls back to the saved copy when offline.
const C="velo89-1",F=["./","style.css","data.js","engine.js","ui.js","manifest.webmanifest","icon-512.png","apple-touch-icon.png","fonts/jersey-15-latin-400.woff2","fonts/barlow-latin-500.woff2","fonts/barlow-latin-600.woff2","fonts/barlow-latin-700.woff2"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("velo89-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
