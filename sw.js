const CACHE='shahid-digital-tools-v9-splashname1';
const CORE=['./','./index.html','./offline.html','./manifest.webmanifest','./favicon.png','./logo-name-4k.png','./pro30.js','./icons/app-icon-192-v2.png','./icons/app-icon-512-v2.png','./icons/app-maskable-512-v2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  const core=url.pathname==='/'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/offline.html')||url.pathname.endsWith('/manifest.webmanifest')||url.pathname.endsWith('/favicon.png')||url.pathname.endsWith('/logo-name-4k.png')||url.pathname.endsWith('/pro30.js')||url.pathname.includes('/icons/app-');
  if(core){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{
      if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
      return res;
    }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
    return;
  }
  /* Offline fallback: page na khule aur cache mein bhi na ho to offline.html */
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).catch(()=>
      caches.match(e.request,{ignoreSearch:true})
        .then(hit=>hit||caches.match('./offline.html'))));
  }
});
