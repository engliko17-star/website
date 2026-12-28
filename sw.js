/* Планер открывается и без интернета. Здесь хранится только сам сайт, записей тут нет. */
const C='planer-app-1',F='planer-fonts-1',SHELL=['./','./manifest.json','./icon-192.png','./icon-512.png'],NAME='planer-';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(NAME)&&n!==C&&n!==F).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 /* страница: сначала свежая из интернета, если его нет или он очень медленный, то сохранённая */
 if(r.mode==='navigate'&&u.origin===location.origin){const net=fetch(u.origin+u.pathname+u.search,{cache:'no-cache'}).then(async x=>{if(x.ok)await caches.open(C).then(c=>c.put('./',x.clone())).catch(()=>{});return x});e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{const old=await caches.open(C).then(c=>c.match('./'));if(!old)return net;try{const x=await Promise.race([net,new Promise(z=>setTimeout(z,6000))]);return x&&x.ok?x:old}catch{return old}})());return}
 if(u.origin===location.origin&&/(manifest\.json|icon-\d+\.png)$/.test(u.pathname)){e.respondWith(fetch(r).then(x=>{if(x.ok)caches.open(C).then(c=>c.put(r,x.clone())).catch(()=>{});return x.clone()}).catch(()=>caches.match(r).then(x=>x||Response.error())));return}
 if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com')e.respondWith(caches.open(F).then(async c=>{const old=await c.match(r);if(old)return old;const x=await fetch(r);if(x.ok||x.type==='opaque')c.put(r,x.clone()).catch(()=>{});return x}))});
