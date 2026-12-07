const C='lm-v9';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-64.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith('lm-v')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||r.headers.has('range')||r.url.endsWith('.mp4')) return;
  // fresh copy when the signal is good; the saved copy after 3s on a weak signal, or straight away offline
  e.respondWith(new Promise(done=>{ let sent=false; const send=x=>{ if(x&&!sent){ sent=true; done(x); } };
    fetch(r).then(res=>{ if(res.ok&&(res.type==='basic'||res.type==='cors')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));} send(res); })
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')).then(m=>send(m||Response.error())));
    setTimeout(()=>caches.match(r,{ignoreSearch:true}).then(send),3000);
  }));
});
