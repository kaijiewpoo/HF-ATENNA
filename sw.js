/* Offline cache: everything is static and self-hosted.
   When files change, bump VERSION here AND the ?v= on every script/stylesheet in index.html (a test checks they match),
   so a new index.html is never paired with an old app.js from the browser cache. */
const VERSION="hf-antenna-v9";
const ASSETS=["./","index.html","manifest.webmanifest","icons/icon.svg","src/style.css","src/calc.js","src/rf.js","src/qr.js","src/help.js","src/exercises.js","src/app.js","vendor/three.min.js","vendor/OrbitControls.js",
"fonts/ibm-plex-sans-thai-thai-300-normal.woff2","fonts/ibm-plex-sans-thai-thai-400-normal.woff2","fonts/ibm-plex-sans-thai-thai-500-normal.woff2","fonts/ibm-plex-sans-thai-thai-600-normal.woff2",
"fonts/ibm-plex-sans-thai-latin-300-normal.woff2","fonts/ibm-plex-sans-thai-latin-400-normal.woff2","fonts/ibm-plex-sans-thai-latin-500-normal.woff2","fonts/ibm-plex-sans-thai-latin-600-normal.woff2",
"fonts/noto-serif-thai-thai-300-normal.woff2","fonts/noto-serif-thai-thai-400-normal.woff2","fonts/noto-serif-thai-latin-300-normal.woff2","fonts/noto-serif-thai-latin-400-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* network-first so updates appear when online; cache fallback when offline */
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  const same=new URL(e.request.url).origin===location.origin;
  /* no-cache: always revalidate with the server, never take a stale copy from the HTTP cache */
  e.respondWith(fetch(e.request,same?{cache:"no-cache"}:{}).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp)).catch(()=>{});return r;})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));});
