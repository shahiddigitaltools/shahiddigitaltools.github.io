const CACHE='shahid-digital-tools-v3-pros2';
const CORE=['./','./index.html','./manifest.webmanifest','./favicon.png','./icons/app-icon-192-v2.png','./icons/app-icon-512-v2.png','./icons/app-maskable-512-v2.png','./icons/splash-logo-v2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  const core=url.origin===location.origin&&(url.pathname==='/'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/manifest.webmanifest')||url.pathname.endsWith('/favicon.png')||url.pathname.includes('/icons/app-')||url.pathname.includes('/icons/splash-'));
  if(!core)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
    return res;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
