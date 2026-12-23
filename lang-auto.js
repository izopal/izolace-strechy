/* Мова за регіоном: Чехія → cz, Україна → ua, решта світу → en. Власний вибір користувача (кнопка мови) має пріоритет. */
(function(){try{
var s=localStorage.getItem('lang'),t=localStorage.getItem('izo_lang');
if(s==='ua'||s==='cz'||s==='en'||t==='ua'||t==='cz'||t==='en')return;
var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
var nl=[].concat(navigator.languages||[],navigator.language||[]).map(function(x){return String(x).toLowerCase()});
var reg='';nl.some(function(x){var m=/^[a-z]{2,3}-([a-z]{2})\b/.exec(x);if(m){reg=m[1];return true}});
var L='en';
if(/^Europe\/Prague$/.test(tz)||reg==='cz')L='cz';
else if(/^Europe\/(Kyiv|Kiev|Uzhgorod|Zaporozhye|Simferopol)$/.test(tz)||reg==='ua')L='ua';
else if(!tz){var p=nl[0]||'';L=p.indexOf('cs')===0?'cz':p.indexOf('uk')===0?'ua':'en'}
localStorage.setItem('lang',L);localStorage.setItem('izo_lang',L);
}catch(e){}})();
