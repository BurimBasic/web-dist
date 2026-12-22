const shell='nostore-shell-2.8.0-transport2',pack='nostore-board-1';
const files=['/','/web-dist/store.css','/web-dist/app.js','/web-dist/install.js','/web-dist/board-install.js','/web-dist/search.js','/web-dist/i18n.js','/web-dist/icons/nostore.png','/web-dist/manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 await (await caches.open(shell)).addAll(files);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^nostore-(local|shell)-/.test(key)&&key!==shell)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(u.pathname==='/web-dist/verni.mobileconfig'||req.method!=='GET'||u.origin!==location.origin)return;
 const path=u.pathname;
 if(path==='/web-dist/catalog.json'&&u.searchParams.has('part'))return;
 if(path==='/web-dist/catalog.json'){
  event.respondWith(fetch(req).catch(()=>new Response(JSON.stringify({offline:true}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})));
 }else if(path.startsWith('/web-dist/studio/')||path==='/web-dist/brand/web-85794320b9.png'){
  // Старый пакет содержит холст 2.1 без manifest. Обновляем только документ при наличии сети.
  if(path==='/web-dist/studio/board'){
   event.respondWith((async()=>{
    const cached=await caches.match(path,{cacheName:pack});
    let response;
    try{response=await fetch(req)}catch(e){if(cached)return cached;throw e}
    // Не перекрываем отзыв пакета (403/404) локальной копией.
    if(cached&&cached.headers.get('X-NoStore-Board')!=='2'&&response.ok&&response.headers.get('X-NoStore-Board')==='2'){
     const cache=await caches.open(pack);
     await cache.put(path,response.clone()).catch(()=>{});
    }
    return response;
   })());
  }else event.respondWith(caches.match(path,{cacheName:pack}).then(r=>r||fetch(req)));
 }else if(files.includes(path)){
  event.respondWith(fetch(req).then(r=>r.ok?r:caches.match(path,{cacheName:shell}).then(c=>c||r)).catch(()=>caches.match(path,{cacheName:shell}).then(c=>c||Response.error())));
 }
});
