/* offline cache: light core on install, heavy 3D/PDF files warmed once after konstruktor opens; HTML network-first with a 2.5 s fallback to cache (fast start on slow mobile networks) */
var V='izo-v125',PRE=['./','gate.js','lang-auto.js','perf.js','maparch.js','fx.js','ui.css','app.html','zakazky.html','vidhuky.html','index.html','konstruktor.html','kancelar.html','cenik-tpl.js','i18n-kancelar.js','i18n-vidhuky.js','row-swipe.js','i18n-konstruktor.js','logo-bull.png','img/logo-mask.png','icon-192.png','icon-512.png','apple-touch-icon.png','icon-maskable-512.png','manifest.webmanifest'],
PRE2=['pdfjs/pdf.js','pdfjs/pdf.worker.js','game3d.js','vendor/three.module.js','vendor/three.core.js','vendor/GLTFLoader.js','vendor/BufferGeometryUtils.js','vendor/SkeletonUtils.js','models/bull.glb'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(PRE.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
var warming=0;
function warm(e){if(warming)return;warming=1;e.waitUntil(caches.open(V).then(function(c){return new Promise(function(r){setTimeout(r,4000)}).then(function(){return PRE2.reduce(function(p,u){return p.then(function(){return c.match(u).then(function(m){return m||c.add(u).catch(function(){})})})},Promise.resolve())})}).then(function(){warming=0},function(){warming=0}))}
var CDN=/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
function netFirst(e,r){var upd=fetch(r,{cache:'no-cache'}).then(function(res){if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res});e.waitUntil(upd.catch(function(){}));
  var fb=function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==='navigate'?caches.match('app.html'):undefined)})};
  return new Promise(function(ok){var d=0,t=setTimeout(function(){fb().then(function(m){if(m&&!d){d=1;ok(m)}})},2500);
    upd.then(function(res){clearTimeout(t);if(!d){d=1;ok(res)}},function(){clearTimeout(t);if(d)return;d=1;ok(fb().then(function(m){return m||Response.error()}))})})}
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET'||r.headers.has('range'))return;
  if(u.origin!==location.origin){if(!CDN.test(u.hostname))return;e.respondWith(caches.match(r).then(function(m){var net=fetch(r).then(function(res){/* opaque (no-cors) status is unknown: store it only when nothing is cached yet, so a bad opaque reply never overwrites a good one; CORS ok replies refresh */if(res&&((res.ok&&res.type!=='opaque')||(res.type==='opaque'&&!m))){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res}).catch(function(){return m||Response.error()});return m||net}));return}
  if(r.mode==='navigate'&&/konstruktor/.test(u.pathname))warm(e);
  var html=r.mode==='navigate'||/\.html?(\?|$)|\/(perf|fx|game3d|cenik-tpl)\.js(\?|$)|\/ui\.css(\?|$)/.test(r.url);
  if(html)e.respondWith(netFirst(e,r));
  else e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){if(res.ok&&res.status===200){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)})}return res})}))});
