const V='void-v4';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='void-meta').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  e.respondWith(
    fetch(r).then(res=>{
      if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
      return res;
    }).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined)))
  );
});

self.addEventListener('push',e=>{
  e.waitUntil((async()=>{
    let lang='en';
    try{const c=await caches.open('void-meta'),r=await c.match('lang');if(r)lang=(await r.text())==='pt'?'pt':'en'}catch(_){}
    const T=lang==='pt'?['Void · descanso terminou','Hora da próxima série.']:['Void · rest is over','Time for your next set.'];
    await self.registration.showNotification(T[0],{body:T[1],tag:'treino-descanso',renotify:true,icon:'icon-192.png',badge:'icon-192.png',vibrate:[200,100,200,100,300]});
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')));
});
