// 버전마다 저장소를 따로 쓴다. 큰 파일은 화면(app.js)이 진행률을 보이며 채우고, 다 채운 뒤에만 옛 저장소를 지운다.
const V='d8938311df',C='trip-'+V,SHELL=["./assets.json", "./app.css", "./app.js", "./dishes.json", "./exits.json", "./icon-180.png", "./icon-192.png", "./index.html", "./lib/LICENSE-maplibre.txt", "./lib/maplibre-gl-worker.mjs", "./lib/maplibre-gl.css", "./lib/maplibre-gl.mjs", "./lib/pmtiles.js", "./manifest.webmanifest", "./map.js", "./mapstyle.js", "./photos.js", "./pmsource.js", "./poi_ko.json", "./routes.json", "./sync.js", "./sync.json", "./trip.json", "./walks.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.search.startsWith('?fresh='))return; // ?fresh= 는 새 버전을 받는 요청이라 저장본을 주지 않는다

 e.respondWith((async()=>{const c=await caches.open(C),o={ignoreSearch:true},k=e.request.mode=='navigate'?'./index.html':e.request;return await c.match(k,o)||await caches.match(k,o)||fetch(e.request)})())});
