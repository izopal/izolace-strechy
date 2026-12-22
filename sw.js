/* offline cache: HTML network-first (always fresh when online), assets cache-first */
var V='izo-v13',PRE=['./','perf.js','app.html','zakazky.html','vidhuky.html','index.html','konstruktor.html','kancelar.html','cenik-tpl.js','pdfjs/pdf.js','pdfjs/pdf.worker.js','logo-bull.png','game3d.js','vendor/three.module.js','vendor/three.core.js','icon-192.png','icon-maskable-512.png','manifest.webmanifest'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(PRE.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  var html=r.mode==='navigate'||/\.html?(\?|$)|\/perf\.js(\?|$)/.test(r.url);
  if(html)e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('konstruktor.html')})}));
  else e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp)});return res})}))});
