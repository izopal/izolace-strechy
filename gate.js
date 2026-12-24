/* Вхід на старті й автоблокування для всіх розділів: 10 хв без дій або 2 хв у фоні */
(function(){var G='izo_gate',A='izo_act',H='izo_hid',IDLE=600000,HID=120000,f=location.pathname.split('/').pop()||'index.html',K=f==='kancelar.html',now=Date.now();
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
function d(k){try{localStorage.removeItem(k)}catch(e){}}
function expire(){d(G);d(A);d(H);try{var q=indexedDB.open('izo_s',1);q.onupgradeneeded=function(){q.result.createObjectStore('k')};q.onsuccess=function(){try{q.result.transaction('k','readwrite').objectStore('k').clear()}catch(e){}}}catch(e){}}
function go(){location.replace(f==='app.html'?'kancelar.html?gate=1':'app.html')}
var cold=false;try{cold=!sessionStorage.getItem('izo_ss');sessionStorage.setItem('izo_ss','1')}catch(e){}
var on=!!g(G);
if(on&&cold){on=false;expire()}
if(on){var a=+g(A)||0,h=+g(H)||0;if((a&&now-a>IDLE)||(h&&now-h>HID)){on=false;expire()}}
if(!on){if(!K)go();return}
d(H);s(A,now);
var t=0;function act(){var n=Date.now();if(n-t>5000){t=n;s(A,n)}}
['pointerdown','keydown','touchstart'].forEach(function(e){document.addEventListener(e,act,{passive:true,capture:true})});
if(K)return;
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){s(H,Date.now());return}var h=+g(H)||0;if(h&&Date.now()-h>HID){expire();go();return}d(H);s(A,Date.now())});
setInterval(function(){if(document.hidden)return;var a=+g(A)||0;if(a&&Date.now()-a>IDLE){expire();go()}},15000);
})();
