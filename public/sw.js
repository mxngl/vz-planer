/* Service Worker des Verkehrszeichenplaners – Version 323d88051ac4 (wird beim Build erzeugt) */
const CACHE='vzp-323d88051ac4';
const PRECACHE=["./", "datenschutz.html", "fonts/barlow-semi-condensed-latin-400-normal.woff2", "fonts/barlow-semi-condensed-latin-500-normal.woff2", "fonts/barlow-semi-condensed-latin-600-normal.woff2", "fonts/barlow-semi-condensed-latin-700-normal.woff2", "fonts/barlow-semi-condensed-latin-ext-400-normal.woff2", "fonts/barlow-semi-condensed-latin-ext-500-normal.woff2", "fonts/barlow-semi-condensed-latin-ext-600-normal.woff2", "fonts/barlow-semi-condensed-latin-ext-700-normal.woff2", "fonts/fonts.css", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon.svg", "impressum.html", "legal.css", "manifest.webmanifest", "vendor/jspdf/jspdf.umd.min.js", "vendor/leaflet/images/layers-2x.png", "vendor/leaflet/images/layers.png", "vendor/leaflet/images/marker-icon-2x.png", "vendor/leaflet/images/marker-icon.png", "vendor/leaflet/images/marker-shadow.png", "vendor/leaflet/leaflet.css", "vendor/leaflet/leaflet.js", "vendor/maplibre/leaflet-maplibre-gl.js", "vendor/maplibre/maplibre-gl-csp-worker.js", "vendor/maplibre/maplibre-gl-csp.js", "vendor/maplibre/maplibre-gl.css"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vzp-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin)return; // Kartenkacheln usw. gehen direkt ins Netz
 if(r.mode==='navigate'){ // Seiten: erst Netz (neueste Version), offline aus dem Cache
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(u.pathname==='/'||u.pathname.endsWith('/index.html')?'./':r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
