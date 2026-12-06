/* Say&Go Sandbox worker: lives at the root of life.sayandgo.app, so its scope is only that address.
   Network first (a new version arrives at once); the saved copy only when the network is missing, slow or answers with an error. */
const V='life-s2',CORE=['privacy.html','manifest.webmanifest','icon4-192.png','icon4-512.png','icon4-maskable-512.png'],DEAD=20000;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>fetch(new Request('./',{cache:'no-cache'})).then(res=>{if(!res.ok)throw new Error('no page');
  return Promise.all([c.put('index.html',res.clone()),c.put('./',res),c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))]);})).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const stop=new AbortController(),end=setTimeout(()=>stop.abort(),DEAD);
  const saved=()=>caches.match(r,{cacheName:V,ignoreSearch:r.mode==='navigate'}).then(m=>m||(r.mode==='navigate'?caches.match('index.html',{cacheName:V}):undefined));
  const net=fetch(r,{signal:stop.signal}).then(async res=>{clearTimeout(end);if(res.type!=='basic'||!res.ok)throw res;const body=await res.arrayBuffer(),mk=()=>new Response(body,{status:res.status,headers:res.headers});
    caches.has(V).then(y=>y&&caches.open(V).then(c=>c.put(r,mk()))).catch(()=>{});return mk();});
  e.respondWith(net.catch(()=>saved().then(m=>m||fetch(r))));
  e.waitUntil(net.then(()=>0,()=>0));});
