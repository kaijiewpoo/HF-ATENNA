/* Offline cache: everything is static and self-hosted. Bump VERSION when files change. */
const VERSION="hf-antenna-v2";
const ASSETS=["./","index.html","manifest.webmanifest","icons/icon.svg","src/style.css","src/calc.js","src/rf.js","src/help.js","src/exercises.js","src/app.js","vendor/three.min.js","vendor/OrbitControls.js",
"fonts/ibm-plex-sans-thai-thai-300-normal.woff2","fonts/ibm-plex-sans-thai-thai-400-normal.woff2","fonts/ibm-plex-sans-thai-thai-500-normal.woff2","fonts/ibm-plex-sans-thai-thai-600-normal.woff2",
"fonts/ibm-plex-sans-thai-latin-300-normal.woff2","fonts/ibm-plex-sans-thai-latin-400-normal.woff2","fonts/ibm-plex-sans-thai-latin-500-normal.woff2","fonts/ibm-plex-sans-thai-latin-600-normal.woff2",
"fonts/noto-serif-thai-thai-300-normal.woff2","fonts/noto-serif-thai-thai-400-normal.woff2","fonts/noto-serif-thai-latin-300-normal.woff2","fonts/noto-serif-thai-latin-400-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
/* network-first so updates appear when online; cache fallback when offline */
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(VERSION).then(c=>c.put(e.request,cp)).catch(()=>{});return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))));});
