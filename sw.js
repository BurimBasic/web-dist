const shell='nostore-shell-2.8.0-0b73b587d64a920f',pack='nostore-board-1';
const files=['/','/store.css','/app.js','/install.js','/board-install.js','/search.js','/i18n.js','/qr.js','/icons/nostore.png','/manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 await (await caches.open(shell)).addAll(files.map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^nostore-(local|shell)-/.test(key)&&key!==shell)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(u.pathname==='/verni.mobileconfig'||req.method!=='GET'||u.origin!==location.origin)return;
 const path=u.pathname;
 if(path==='/catalog.json'&&u.searchParams.has('part'))return;
 if(path==='/catalog.json'){
  event.respondWith(fetch(req,{cache:'no-store'}).catch(()=>new Response(JSON.stringify({offline:true}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})));
 }else if(path.startsWith('/studio/')||path==='/brand/web-85794320b9.png'){
  // Старый пакет содержит холст 2.1 без manifest. Обновляем только документ при наличии сети.
  if(path==='/studio/board'){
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
  event.respondWith(fetch(req,{cache:'no-store'}).then(async r=>{if(!r.ok)return (await caches.match(path,{cacheName:shell}))||r;try{await (await caches.open(shell)).put(path,r.clone())}catch{}return r}).catch(()=>caches.match(path,{cacheName:shell}).then(c=>c||Response.error())));
 }
});
