// محفظتي · offline support for the Windows/web edition.
// The app shell is cached so the app opens without internet; it refreshes in the background when online.
// Prices and the stock proxy always go to the network and are never cached here.
const V='mhf-afe36604d5';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','favicon.png',
  'vendor/fonts.css','vendor/xlsx.full.min.js','vendor/jszip.min.js','vendor/sql-asm.js','vendor/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-400-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-600-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-700-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-ext-400-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-ext-600-normal.woff2','vendor/fonts/ibm-plex-sans-arabic-latin-ext-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.endsWith('/ver.txt'))return;
  e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net}))});
