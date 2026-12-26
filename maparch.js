/* Архів карти (офлайн). IndexedDB izo_ma, сховище t: ключ "<шар>|<i>|<j>", значення {t, j:{elements}}.
   Плитки 0,012° x 0,018° (≈1,3 x 1,3 км). Шари: b будівлі, r дороги й переходи, g зелень.
   MA.load(lab,bb) віддає суму плиток для області або докачує відсутні; MA.start() у фоні докачує навколо місця (Прага за замовчуванням).
   Лише локально на пристрої, нічого не публікується. Усе в try/catch: якщо IndexedDB немає, карта працює як раніше. */
(function(){
if(window.MA)return;
var TLA=.012,TLO=.018,EP=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.openstreetmap.fr/api/interpreter'],
 Q={b:"way['building'];",r:"way['highway']['highway'!~'platform|steps'];node['highway'~'crossing|traffic_signals'];",g:"way['leisure'~'park|garden|pitch|playground'];way['landuse'~'grass|forest|recreation_ground|meadow|village_green|cemetery'];way['natural'~'wood|grassland|scrub'];"},
 TK=['building','height','building:levels','addr:street','addr:housenumber','addr:conscriptionnumber','addr:place','addr:city','name','highway','leisure','landuse','natural'],
 CAP=3e8,PRAGUE=[50.0755,14.4378],DB=null,OP=null,MA={ok:!!window.indexedDB,run:0,st:{done:0,total:0,bytes:0,on:0},ls:[]};
function open(){if(OP)return OP;OP=new Promise(function(res){try{var r=indexedDB.open('izo_ma',1);r.onupgradeneeded=function(){try{r.result.createObjectStore('t')}catch(e){}};r.onsuccess=function(){DB=r.result;res(DB)};r.onerror=r.onblocked=function(){MA.ok=false;res(null)}}catch(e){MA.ok=false;res(null)}});return OP}
function get(keys){return open().then(function(db){if(!db)return null;return new Promise(function(res){try{var tx=db.transaction('t','readonly'),s=tx.objectStore('t'),out=[],n=0;keys.forEach(function(k,i){var q=s.get(k);q.onsuccess=function(){out[i]=q.result||null;if(++n===keys.length)res(out)};q.onerror=function(){out[i]=null;if(++n===keys.length)res(out)}})}catch(e){res(null)}})})}
function put(k,v){return open().then(function(db){if(!db)return false;return new Promise(function(res){try{var tx=db.transaction('t','readwrite');tx.objectStore('t').put(v,k);tx.oncomplete=function(){res(true)};tx.onerror=tx.onabort=function(){res(false)}}catch(e){res(false)}})})}
function tiles(s,w,n,e){var a=[],i0=Math.floor(s/TLA),i1=Math.floor((n-1e-9)/TLA),j0=Math.floor(w/TLO),j1=Math.floor((e-1e-9)/TLO),i,j;for(i=i0;i<=i1;i++)for(j=j0;j<=j1;j++)a.push([i,j]);return a}
function compact(j){var el=j.elements||[],N=new Map(),out=[],i,k,e,g,n,t,o,x,r=function(v){return Math.round(v*1e6)/1e6};
 for(i=0;i<el.length;i++){e=el[i];if(e.type==='node'){N.set(e.id,e);var hw=e.tags&&e.tags.highway;if(hw==='crossing'||hw==='traffic_signals')out.push({type:'node',id:e.id,lat:r(e.lat),lon:r(e.lon),tags:{highway:hw}})}}
 for(i=0;i<el.length;i++){e=el[i];if(e.type!=='way')continue;g=[];
  if(e.geometry){for(k=0;k<e.geometry.length;k++){n=e.geometry[k];if(n)g.push(n.length?n:[r(n.lat),r(n.lon)])}}
  else if(e.nodes){for(k=0;k<e.nodes.length;k++){n=N.get(e.nodes[k]);if(n)g.push([r(n.lat),r(n.lon)])}}
  if(!g.length)continue;t=e.tags||{};o={};for(k=0;k<TK.length;k++){x=TK[k];if(t[x]!==undefined)o[x]=t[x]}
  out.push({type:'way',id:e.id,tags:o,geometry:g})}
 return {elements:out}}
/* Запит до Overpass: основний сервер до 60 с, запасний стартує через 8 с або після відмови основного; перша валідна відповідь виграє. */
function net(q){function one(u,ac){var tm=setTimeout(function(){try{ac.abort()}catch(e){}},60000);
  return fetch(u,{method:'POST',body:q,signal:ac.signal}).then(function(r){if(!r.ok)throw 'HTTP '+r.status;return r.text()}).then(function(tx){clearTimeout(tm);var j;try{j=JSON.parse(tx)}catch(e){throw 'not json'}if(!j||!Array.isArray(j.elements)||(j.remark&&!j.elements.length))throw 'bad';return j},function(e){clearTimeout(tm);throw e})}
 return new Promise(function(res,rej){var done=0,fails=0,nx=0,n=EP.length,acs=[],ts=[];
  function ok(j){if(done)return;done=1;ts.forEach(clearTimeout);acs.forEach(function(a){try{a.abort()}catch(e){}});res(j)}
  function bad(e){if(done)return;fails++;if(fails>=n){done=1;ts.forEach(clearTimeout);rej(e)}else go()}
  function go(){if(done||nx>=n)return;var ac=new AbortController();acs.push(ac);one(EP[nx++],ac).then(ok,bad)}
  go();for(var k=1;k<n;k++)ts.push(setTimeout(go,k*3000))})}
function layerOf(x){var t=x.tags||{};if(t.building)return 'b';if(t.highway)return 'r';return 'g'}
function fetchAll(i,j){var s=i*TLA,n=s+TLA,w=j*TLO,e=w+TLO,bb=[s,w,n,e].map(function(x){return x.toFixed(5)}).join(',');
 return net('[out:json][timeout:60][bbox:'+bb+'];('+Q.b+Q.r+Q.g+');out geom qt;').then(function(j0){var c=compact(j0),o={b:[],r:[],g:[]};
  c.elements.forEach(function(x){o[layerOf(x)].push(x)});
  var t=Date.now();return Promise.all(['b','r','g'].map(function(l){return put(l+'|'+i+'|'+j,{t:t,j:{elements:o[l]}})})).then(function(r){return r[0]&&r[1]&&r[2]?o:null})})}
var INF={};
function fetchTile(lab,i,j){var k=i+'|'+j;if(!INF[k])INF[k]=fetchAll(i,j).then(function(o){delete INF[k];return o},function(e){delete INF[k];throw e});
 return INF[k].then(function(o){return o?{elements:o[lab]}:null})}
/* Область (bb = "s,w,n,e"): беремо плитки з архіву, відсутні докачуємо (до 3 одночасно); при будь-якій відмові повертаємо null (карта піде старим шляхом). */
MA.load=function(lab,bb,gen,alive){
 if(!MA.ok||!Q[lab])return Promise.resolve(null);
 var p=bb.split(',').map(Number),s=p[0],w=p[1],n=p[2],e=p[3],T=tiles(s,w,n,e);
 if(T.length>16)return Promise.resolve(null);
 return get(T.map(function(t){return lab+'|'+t[0]+'|'+t[1]})).then(function(rs){
  if(!rs)return null;var miss=[],data=rs.map(function(r){return r&&r.j?r.j:null});
  T.forEach(function(t,k){if(!data[k])miss.push(k)});
  if(miss.length&&MA.offline)return null;
  var q=miss.slice(),act=0,err=0;
  return new Promise(function(res){
   function pump(){if(err){if(!act)res(null);return}if(!q.length){if(!act)res(true);return}
    while(act<3&&q.length){(function(k){act++;fetchTile(lab,T[k][0],T[k][1]).then(function(c){if(!c)err=1;else data[k]=c},function(){err=1}).then(function(){act--;pump()})})(q.shift())}}
   pump()}).then(function(ok){
    if(!ok)return null;var seen={},out=[];
    data.forEach(function(d){d.elements.forEach(function(x){var id=x.type+x.id;if(seen[id])return;var inside=false;
     if(x.type==='node')inside=x.lat>=s&&x.lat<=n&&x.lon>=w&&x.lon<=e;
     else{for(var q2=0;q2<x.geometry.length;q2++){var g=x.geometry[q2];if(g[0]>=s&&g[0]<=n&&g[1]>=w&&g[1]<=e){inside=true;break}}}
     if(inside){seen[id]=1;out.push(x)}})});
    return {elements:out}})})};
/* Фонове докачування: кола навколо точки (3, 8, 15 км), від найближчих плиток. Одна плитка за раз, пауза 600 мс; пауза, коли вкладка прихована чи немає мережі. */
function ring(c,km){var dl=km/111.132,dn=km/(111.32*Math.cos(c[0]*Math.PI/180)),a=tiles(c[0]-dl,c[1]-dn,c[0]+dl,c[1]+dn),cy=c[0]/TLA,cx=c[1]/TLO;
 return a.filter(function(t){var dy=(t[0]+.5-cy)*TLA*111.132,dx=(t[1]+.5-cx)*TLO*111.32*Math.cos(c[0]*Math.PI/180);return Math.hypot(dx,dy)<=km+.9}).sort(function(x,y){return Math.hypot(x[0]-cy,x[1]-cx)-Math.hypot(y[0]-cy,y[1]-cx)})}
function snap(){MA.ls.forEach(function(f){try{f(MA.st)}catch(e){}})}
function room(){try{return navigator.storage&&navigator.storage.estimate?navigator.storage.estimate().then(function(x){return (x.usage||0)<CAP&&(!x.quota||(x.usage||0)<x.quota*.6)}):Promise.resolve(true)}catch(e){return Promise.resolve(true)}}
MA.start=function(center){
 if(!MA.ok||MA.run)return;MA.run=1;
 var c=center||PRAGUE,list=[],R=[5,10,15];R.forEach(function(km){ring(c,km).forEach(function(t){['b','r','g'].forEach(function(l){list.push([l,t[0],t[1]])})})});
 var seen={};list=list.filter(function(x){var k=x.join('|');if(seen[k])return false;seen[k]=1;return true});
 MA.st.total=list.length;MA.st.done=0;MA.st.on=1;snap();var idx=0,fails=0;
 function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
 function step(){
  if(idx>=list.length){MA.st.on=0;MA.run=0;snap();return}
  if(document.hidden||navigator.onLine===false||MA.pause){return wait(3000).then(step)}
  var x=list[idx];
  get([x[0]+'|'+x[1]+'|'+x[2]]).then(function(r){
   if(r&&r[0]){idx++;MA.st.done=idx;if(idx%20===0)snap();return wait(0).then(step)}
   return room().then(function(ok){if(!ok){MA.st.on=0;MA.run=0;MA.st.full=1;snap();return}
    return fetchTile(x[0],x[1],x[2]).then(function(){fails=0;idx++;MA.st.done=idx;MA.st.err='';snap();return wait(250)},function(e){fails++;MA.st.err=String(e&&e.message||e).slice(0,40);MA.st.fails=fails;snap();return wait(Math.min(60000,4000*Math.pow(2,Math.min(fails,4))))}).then(step)})})}
 step()};
MA.on=function(f){MA.ls.push(f)};
/* Автозапуск: центр = остання позиція користувача (izo_mp_home), інакше дозволений GPS, інакше Прага. Одна сторінка за раз (позначка в localStorage). */
function home(){try{var h=JSON.parse(localStorage.getItem('izo_mp_home')||'null');if(h&&isFinite(h[0])&&isFinite(h[1]))return h}catch(e){}return null}
MA.setHome=function(la,lo){try{localStorage.setItem('izo_mp_home',JSON.stringify([+la,+lo]))}catch(e){}};
function locked(){try{var t=+localStorage.getItem('izo_ma_hb')||0;return Date.now()-t<15000}catch(e){return false}}
function begin(c){if(MA.run||locked())return;try{localStorage.setItem('izo_ma_hb',String(Date.now()))}catch(e){}
 var hb=setInterval(function(){if(!MA.run){clearInterval(hb);try{localStorage.removeItem('izo_ma_hb')}catch(e){}return}try{localStorage.setItem('izo_ma_hb',String(Date.now()))}catch(e){}},5000);MA.start(c)}
MA.auto=function(){if(!MA.ok||MA.run)return;var h=home();
 try{if(navigator.permissions&&navigator.geolocation){navigator.permissions.query({name:'geolocation'}).then(function(r){
  if(r.state==='granted'){navigator.geolocation.getCurrentPosition(function(p){MA.setHome(p.coords.latitude,p.coords.longitude);begin([p.coords.latitude,p.coords.longitude])},function(){begin(h)},{timeout:8000,maximumAge:6e5})}else begin(h)},function(){begin(h)});return}}catch(e){}
 begin(h)};
setTimeout(function(){try{MA.auto()}catch(e){}},3000);setInterval(function(){try{if(!MA.run&&!MA.st.full)MA.auto()}catch(e){}},15000);
MA.fetchTile=fetchTile;MA.tiles=tiles;MA.TLA=TLA;MA.TLO=TLO;
window.MA=MA;
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
})();
