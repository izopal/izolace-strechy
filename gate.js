/* Вхід на старті й автоблокування для всіх розділів: 10 хв без дій або 2 хв у фоні */
(function(){var G='izo_gate',A='izo_act',H='izo_hid',IDLE=600000,HID=120000,f=location.pathname.split('/').pop()||'index.html',K=f==='kancelar.html',now=Date.now();
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
function d(k){try{localStorage.removeItem(k)}catch(e){}}
function expire(){d(G);d(A);d(H);try{var q=indexedDB.open('izo_s',1);q.onupgradeneeded=function(){q.result.createObjectStore('k')};q.onsuccess=function(){try{q.result.transaction('k','readwrite').objectStore('k').clear()}catch(e){}}}catch(e){}}
/* куди повернутися після входу (автоблокування чи пряме посилання) */
function ret(){var top1=true;try{top1=top===self}catch(e){}if(top1&&f!=='app.html'&&f!=='index.html'&&!/[?&]gate=/.test(location.search))s('izo_ret',JSON.stringify({p:f+location.search,t:Date.now()}))}
function go(){ret();location.replace(f==='app.html'?'kancelar.html?gate=1':'app.html')}
var cold=false;try{cold=!sessionStorage.getItem('izo_ss');sessionStorage.setItem('izo_ss','1')}catch(e){}
var on=!!g(G);
if(on&&cold){on=false;expire()}
if(on){var a=+g(A)||0,h=+g(H)||0;if((a&&now-a>IDLE)||(h&&now-h>HID)){on=false;expire()}}
if(!on){d(A);d(H);if(!K)go();return}
d(H);s(A,now);
var t=0;function act(){var n=Date.now();if(n-t>5000){t=n;s(A,n)}}
['pointerdown','keydown','touchstart'].forEach(function(e){document.addEventListener(e,act,{passive:true,capture:true})});
/* стрілка ‹ у розділі повертає на головну кроком «назад», а не новим записом в історії: інакше свайп назад з головної знову відкриває щойно покинутий розділ */
/* izo_fh: під цим розділом в історії лежить головна; izo_lat: сюди перейшли нижньою капсулою із заміною запису */
try{var rf='';try{rf=new URL(document.referrer).pathname.split('/').pop()}catch(x){}var S=sessionStorage;if(rf==='app.html')S.setItem('izo_fh','1');else if(!S.getItem('izo_lat'))S.removeItem('izo_fh');S.removeItem('izo_lat')}catch(e){}
document.addEventListener('click',function(e){if(f==='app.html'||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a||a.target==='_blank')return;var u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==location.origin||u.pathname.split('/').pop()!=='app.html'||u.search||u.hash)return;var r='';try{r=sessionStorage.getItem('izo_fh')}catch(x){}if(!r||history.length<2)return;e.preventDefault();var h0=location.href;history.back();setTimeout(function(){if(location.href===h0&&!document.hidden)location.href=a.href},700)},false);
/* відновлення з bfcache (свайп назад): сторінка повертається з пам'яті без перезавантаження, тож перевіряємо сеанс заново; без цього Офіс лишався відкритим після виходу стрілкою */
addEventListener('pageshow',function(e){if(!e.persisted)return;var n=Date.now(),a=+g(A)||0,h=+g(H)||0,dead=!g(G)||(a&&n-a>IDLE)||(h&&n-h>HID);if(!dead){d(H);s(A,n);return}expire();if(K){if(!/[?&]gate=1/.test(location.search)){ret();location.replace('kancelar.html?gate=1')}}else go()});
if(K)return;
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){s(H,Date.now());return}var h=+g(H)||0;if(h&&Date.now()-h>HID){expire();go();return}d(H);s(A,Date.now())});
setInterval(function(){if(document.hidden)return;var a=+g(A)||0;if(a&&Date.now()-a>IDLE){expire();go()}},15000);
})();
