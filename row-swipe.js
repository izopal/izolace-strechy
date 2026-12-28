/* Спільна механіка й вигляд рядка списку для всього застосунку (Архів, Смітник, Фірми, Помічники, Запити).
   Свайп вліво відкриває дві дії, повний свайп або рішучий рух викликає onDelete. Рядок: .row > .it + .acts.
   RowSwipe.acts([[вид, підпис, значення], …]) малює кнопки; види: edit, back, flag, del (іконки однакові всюди).
   RowSwipe.line({no, firm, date, note, sum, extra, ava}) малює вміст: номер · фірма, дата · примітка, сума праворуч; ava: плитка з першою літерою.
   RowSwipe.bind(listEl, {selecting, isLocked, isBlocked, tapOpen, onEdit, onDelete, onButton}):
   RowSwipe.bin({btn, count}): кнопка «Дії», куди летить видалене, і лічильник смітника.
   RowSwipe.binTile(плитка): значок смітника з числом у панелі «Дії»; RowSwipe.binSync() оновлює числа.
   RowSwipe.toBin(рядки, done, deck): рядок згортається за 0,25 с і водночас летить у значок; done міняє дані й перемальовує список.
   RowSwipe.leave(рядки, done): те саме згортання без польоту, коли смітника нема.
   RowSwipe.mark(ключ, 'back'|'new', пауза) перед перемальовуванням і RowSwipe.enter(рядки, ключРядка, deck) після нього:
   повернутий рядок розкривається з підсвіткою, новий проявляється.
   RowSwipe.shift(рядок, звідки) плавно доводить сусіда на нове місце; RowSwipe.MOVE і TIME: спільні крива й час для CSS.
   RowSwipe.back(стрілка, up): «назад» на один рівень однаково для стрілки вгорі й системної кнопки.
   up(true) каже, чи є куди піднятися всередині сторінки; up() піднімається на рівень і повертає true.
   isLocked забороняє свайп і дії (гість); tapOpen: дотик до рядка теж відкриває дії; onEdit: ліва кнопка (edit, back). */
(function(){var st=document.createElement('style');st.textContent='.rswl .row .it{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n.rswl .row{position:relative;overflow:hidden;border-radius:16px;touch-action:pan-y}\n.rswl .row .it{position:relative;z-index:1;flex:1 1 100%;min-width:0;box-sizing:border-box;touch-action:pan-y;will-change:transform;background:var(--bg2,var(--panel))}\n.rswl .row .acts{visibility:hidden}.rswl .row.rv .acts{visibility:visible}\n.rswl .row .acts{position:absolute;right:0;top:0;bottom:0;width:160px;display:flex}\n.ab1{flex:1;border:0;border-left:1px solid rgba(255,255,255,.12);color:#e8891c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:600 12px/1 system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}\n.ab1 svg{width:26px;height:26px;fill:currentColor}\n.ab1.fl{background:#1b3050}.ab1:active{background:#243d63}.ab1 span{color:#c9d7ea}.ab1.dl,.ab1.dl:active{background:#e8891c;color:#14233a}.ab1.dl span{color:inherit}\n.ab1.ed{background:#1b3050}.ab1.st svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.ln{display:flex;align-items:center;gap:8px;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer}.ln .am{flex:1;min-width:0}.ln .am b{display:block;font-size:15px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ln .am span{display:block;font-size:12px;color:var(--muted,var(--mut));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ln .ar{flex:none;text-align:right}.ln .ar b{display:block;font-size:15px;white-space:nowrap}\n.rswl .row.arm .ab1:not(.dl){flex:0 0 0;opacity:0;border:0}\n.ab1{min-width:0;overflow:hidden;transition:flex .2s cubic-bezier(.2,.8,.2,1),opacity .2s cubic-bezier(.2,.8,.2,1),background .2s cubic-bezier(.2,.8,.2,1)}\n.bsv{fill:none!important;stroke:currentColor!important;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.bnb{position:absolute;top:-7px;right:-7px;min-width:22px;height:22px;box-sizing:border-box;padding:0 6px;border-radius:11px;background:#e8891c;color:#1a1205;font:800 12px/22px system-ui,-apple-system,sans-serif;letter-spacing:0;text-align:center;text-shadow:none}.bnb[hidden]{display:none}\n.arc .tb.bnt{overflow:visible}\n.bnw{position:relative}.bnw .bnh{display:none;position:absolute;inset:0;align-items:center;justify-content:center;pointer-events:none}.bnw .bnh .bnb{top:0;right:50%;margin-right:-28px}.bnw.binon .bnh{display:flex}.bnw.binon>:not(.bnh){visibility:hidden}\n.bng{position:fixed;z-index:9000;pointer-events:none;overflow:hidden;border-radius:16px;will-change:transform,opacity}\n.rsh{position:relative}.rsh::after{content:"";position:absolute;inset:0;z-index:2;background:#e8891c;opacity:0;pointer-events:none;border-radius:inherit}';document.head.appendChild(st)})();
(function(g){
var ACTW=160,openRow=null,dr=null;
var ICON={edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',back:'<path d="M4 12a8 8 0 1 0 2.8-6.1M4 4v5h5"/>',flag:'<path d="M5 3h2v18H5zM8 4h11l-3 4.5L19 13H8z"/>',
  del:'<path d="M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>'},
  KIND={edit:['ed','data-ed'],back:['ed st','data-ed'],flag:['fl','data-flag'],del:['dl','data-d']};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>'}
function acts(L){return '<div class="acts">'+L.map(function(a){var k=KIND[a[0]];return '<button type="button" class="ab1 '+k[0]+'" '+k[1]+'="'+esc(a[2]==null?1:a[2])+'">'+icon(a[0])+'<span>'+esc(a[1])+'</span></button>'}).join('')+'</div>'}
function line(o){return (o.ava?'<i class="ava" aria-hidden="true">'+esc(Array.from(String(o.ava).trim())[0]||'').toUpperCase()+'</i>':'')+'<div class="am"'+(o.tap?' role="button" tabindex="0"':'')+'><b>'+esc([o.no,o.firm].filter(Boolean).join(' · '))+'</b><span>'+esc([o.date,o.note].filter(Boolean).join(' · '))+'</span></div><div class="ar">'+(o.sum?'<b>'+esc(o.sum)+'</b>':'')+(o.extra||'')+'</div>'+(o.ava?'<i class="chv" aria-hidden="true">›</i>':'')}

function setRow(r,x,anim){var it=r.querySelector('.it');if(!it)return;it.style.transition=anim?'transform .4s '+EASE:'none';it.style.transform=x?'translateX('+x+'px)':''}
function clrRow(r){r.classList.remove('rv','arm');var a=r.querySelector('.acts');if(a)a.style.width=''}

function openIt(r){var a=r.querySelector('.acts');if(a)a.style.width=ACTW+'px';r.classList.remove('arm');r.classList.add('rv','open');setRow(r,-ACTW,true);openRow=r}
function closeAll(list,except){
  Array.prototype.forEach.call(list.querySelectorAll('.row.open'),function(r){
    if(r!==except){r.classList.remove('open');setRow(r,0,true);setTimeout(function(){if(!r.classList.contains('open'))clrRow(r)},260)}
  });
  if(!except||openRow!==except)openRow=null;
}

/* Рух рядків: одна крива й один час для всіх екранів. */
var COL=250,FLY=420,NEW=200,HI=400,EASE='cubic-bezier(.2,.8,.2,1)',busy=0,fin=[],marks=[],
  FLAT={height:'0px',minHeight:'0px',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px'};
function calm(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function full(r){var c=getComputedStyle(r),o={};Object.keys(FLAT).forEach(function(p){o[p]=c[p]});o.minHeight='0px';return o}
/* відступ між рядками (gap списку) сходить нанівець разом із рядком, тому сусід у кінці не стрибає */
function gap(r,o,back){
  var n=r.nextElementSibling,s=r.style.cssText,d,m,F;if(!n)return;
  Object.keys(FLAT).forEach(function(p){r.style[p]='0px'});r.style.overflow='hidden';d=n.offsetTop;
  r.style.display='none';d-=n.offsetTop;r.style.cssText=s;if(d<1)return;
  m=getComputedStyle(n).marginTop;F=[{marginTop:m},{marginTop:(parseFloat(m)||0)-d+'px'}];n.animate(back?F.reverse():F,o)}
/* поки рядок рухається, його кнопки й свайп вимкнені */
function lock(r,on){r._bin=on?1:0;r.inert=!!on}
/* рядки згортаються разом із сусідами; дані міняються, коли згорнулися всі, щоб перемальовування не обірвало сусідню анімацію */
function fold(L,done){
  var o={duration:COL,easing:EASE,fill:'forwards'};
  L.map(function(r){return [r,full(r)]}).forEach(function(x){var r=x[0];gap(r,o);r.style.overflow='hidden';r.animate([x[1],FLAT],o)});
  busy++;setTimeout(function(){fin.push(done);if(--busy)return;var F=fin;fin=[];F.forEach(function(f){if(f)f()})},COL)}

/* Поява: дія називає рядок (mark), а список після перемальовування його показує (enter). */
function mark(key,kind,wait){marks.push({k:key,n:kind==='new',w:wait||0})}
function enter(rows,key,deck){
  if(!marks.length)return;rows=[].slice.call(rows);
  requestAnimationFrame(function(){var off=0;
    rows.forEach(function(r,i){
      if(!marks.length&&!off||!r.isConnected||!r.getBoundingClientRect().width)return;
      var k=key(r,i),m=k==null?null:marks.filter(function(x){return x.k===k})[0];
      if(m)marks=marks.filter(function(x){return x.k!==k});
      if(calm()||!r.animate)return;
      if(off)shift(r,-off,deck.w);
      if(!m||r.getAttribute('data-p'))return;
      if(deck&&!m.n){off+=r.offsetHeight+10;deck={w:m.w}}
      show(r,m,deck)})})}
/* рядок, який список уже поставив на нове місце, плавно доїжджає туди зі старого (dy: звідки) */
function shift(r,dy,wait){if(calm()||!r.animate||Math.abs(dy)<2)return;r.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:COL,easing:EASE,delay:wait||0,fill:'backwards'})}
function show(r,m,deck){
  var o={duration:m.n?NEW:COL,easing:EASE,delay:m.w,fill:'backwards'},ov=r.style.overflow,a;
  lock(r,1);
  if(m.n)a=r.animate([{opacity:0,translate:'0 -8px'},{opacity:getComputedStyle(r).opacity,translate:'0 0'}],o);
  else{
    r.style.overflow='hidden';r.classList.add('rsh');
    if(!deck)gap(r,o,1);
    a=r.animate(deck?[{clipPath:'inset(0 0 100% 0 round 16px)'},{clipPath:'inset(0 0 0% 0 round 16px)'}]:[FLAT,full(r)],o);
    r.animate([{opacity:.5},{opacity:0}],{duration:HI,easing:EASE,delay:m.w,fill:'backwards',pseudoElement:'::after'}).onfinish=function(){r.classList.remove('rsh')}}
  a.onfinish=a.oncancel=function(){lock(r,0);r.style.overflow=ov}}

/* Смітник: один значок і один лічильник для всіх екранів. */
var BIN=null,binT=0,BSV='<svg class="bsv" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg><b class="bnb" hidden></b>';
function bin(o){BIN=o;o.btn.classList.add('bnw');var h=document.createElement('i');h.className='bnh';h.innerHTML=BSV;o.btn.appendChild(h);binSync()}
function binTile(b){var s=b.querySelector('svg');b.classList.add('bnt');if(s)s.remove();b.insertAdjacentHTML('afterbegin',BSV);binNum(b.querySelector('.bnb'));return b}
function binNum(b){var n=BIN?BIN.count():0;b.textContent=n;b.hidden=!n}
function binSync(){Array.prototype.forEach.call(document.querySelectorAll('.bnb'),binNum)}
/* копія рядка, що летить: свайп у ній повертається на місце, кнопки дій сховані */
function ghost(r,q){
  var h=document.createElement('div'),c=r.cloneNode(true),i0=r.querySelector('.it'),it=c.querySelector('.it'),x=i0?getComputedStyle(i0).transform:'none';
  h.className='rswl bng';h.setAttribute('aria-hidden','true');h.inert=true;
  h.style.cssText='left:'+q.left+'px;top:'+q.top+'px;width:'+q.width+'px;height:'+q.height+'px';
  ['data-n','data-p','id'].forEach(function(a){c.removeAttribute(a)});Array.prototype.forEach.call(c.querySelectorAll('[id]'),function(e){e.removeAttribute('id')});
  c.classList.remove('rv','arm','open');c.style.cssText='margin:0;width:100%;height:100%;transform:none;transition:none';
  h.appendChild(c);document.body.appendChild(h);
  if(it){it.style.transition='none';it.style.transform='';if(x!=='none')it.animate([{transform:x},{transform:'none'}],{duration:COL,easing:EASE})}
  return h}
/* Рядок згортається і водночас летить у смітник. deck: список сам зсуває сусідів (колода карток у Запитах), тому дані міняються одразу. */
function toBin(rows,done,deck){away(rows,done,deck,BIN&&BIN.btn)}
/* Те саме згортання без польоту: рядок зникає назовсім або має власний список. */
function leave(rows,done){away(rows,done)}
function away(rows,done,deck,b){
  var all=[].concat(rows||[]).filter(Boolean),L=all.filter(function(r){return !r._bin});
  if(all.length&&!L.length)return;
  var vis=L.map(function(r){return {r:r,q:r.getBoundingClientRect()}}).filter(function(v){var q=v.q;return q.width>0&&q.height>0&&q.bottom>0&&q.top<innerHeight&&q.right>0&&q.left<innerWidth}).slice(0,8);
  if(calm()||!vis.length||!vis[0].r.animate){if(done)done();binSync();return}
  L.forEach(function(r){lock(r,1)});
  try{g.fxSnd&&g.fxSnd('del')}catch(e){}
  if(b){
    clearTimeout(binT);binSync();document.body.classList.add('fly');b.classList.add('binon');
    var t=b.querySelector('.bnh svg').getBoundingClientRect(),tx=t.width?t.left+t.width/2:innerWidth/2,ty=t.width?t.top+t.height/2:innerHeight-40;
    var G=vis.map(function(v){var q=v.q,h=ghost(v.r,q),dx=tx-q.left-q.width/2,dy=ty-q.top-q.height/2,sx=Math.min(1,130/q.width)*.2,sy=Math.min(1,44/q.height)*.45;
      h.animate([{transform:'none',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.25}],{duration:FLY,easing:EASE,fill:'both'});
      return h});
    L.forEach(function(r){r.style.opacity='0'});
    setTimeout(function(){G.forEach(function(h){h.remove()});binSync();
      try{g.fxSnd&&g.fxSnd('pop')}catch(e){}
      clearTimeout(binT);binT=setTimeout(function(){b.classList.remove('binon');document.body.classList.remove('fly')},1100)},FLY)}
  if(deck)setTimeout(function(){if(done)done()},16);else fold(L,done);
}

function bind(list,opts){
  opts=opts||{};
  var sel=function(){return opts.selecting?opts.selecting():false};
  var locked=function(){return opts.isLocked?opts.isLocked():false};
  var blocked=function(){return opts.isBlocked?opts.isBlocked():false};

  list.addEventListener('pointerdown',function(e){
    if(sel()||locked())return;
    var r=e.target.closest&&e.target.closest('.row');
    if(!r||!r.querySelector('.it')||r.getAttribute('data-p'))return;
    dr={r:r,x:e.clientX,y:e.clientY,b:r.classList.contains('open')?-ACTW:0,mv:0,id:e.pointerId,w:r.offsetWidth};
  });

  list.addEventListener('pointermove',function(e){
    if(!dr)return;
    var dx=e.clientX-dr.x,dy=e.clientY-dr.y;
    if(!dr.mv){
      var ax=Math.abs(dx),ay=Math.abs(dy);
      if(ax+ay<7)return;
      if(ay>ax*1.2){dr=null;return}
      dr.mv=1;dr.sx=dr.b;dr.cx=dr.b;dr.lx=e.clientX;dr.lt=Date.now();dr.v=0;
      closeAll(list,dr.r);dr.r.classList.add('rv');
      try{list.setPointerCapture(dr.id)}catch(_){}
    }
    e.stopPropagation(); /* горизонтальний рух належить рядку, гортач сторінок його не бачить */
    var nt=Date.now();
    if(nt>dr.lt){dr.v=.6*dr.v+.4*((e.clientX-dr.lx)/(nt-dr.lt));dr.lx=e.clientX;dr.lt=nt}
    var raw=dr.b+(e.clientX-dr.x),x=raw>=-ACTW?Math.min(0,raw):-ACTW+(raw+ACTW)*.55;
    x=Math.max(-dr.w,x);dr.cx=x;
    var arm=x<-dr.w*.62;
    if(arm!==!!dr.arm){dr.arm=arm;dr.r.classList.toggle('arm',arm);if(g.fxSnd)g.fxSnd('tap')}
    if(!dr.raf)dr.raf=requestAnimationFrame(function f(){
      if(!dr||!dr.mv)return;dr.raf=0;
      dr.sx+=(dr.cx-dr.sx)*.38;if(Math.abs(dr.cx-dr.sx)<.4)dr.sx=dr.cx;
      setRow(dr.r,dr.sx,false);
      var ac=dr.r.querySelector('.acts');if(ac)ac.style.width=Math.max(ACTW,-dr.sx)+'px';
      if(dr.sx!==dr.cx)dr.raf=requestAnimationFrame(f);
    });
  });

  function endDrag(){
    if(!dr)return;
    var d=dr;dr=null;
    if(!d.mv)return;
    d.r._nc=true;setTimeout(function(){d.r._nc=false},400);
    var x=d.cx==null?d.b:d.cx;
    var fv=(Date.now()-d.lt>90?0:d.v);
    if((d.arm||(fv<-1.1&&x<-d.w*.45))&&!blocked()){
      var db=d.r.querySelector('[data-d]');
      if(db&&opts.onDelete){opts.onDelete(d.r,+db.getAttribute('data-d'));return}
    }
    var pj=x+(Date.now()-d.lt>90?0:d.v)*190;
    if(pj<-ACTW/2){
      if(!d.r.classList.contains('open')&&g.fxSnd)g.fxSnd('swipe');
      openIt(d.r);
    }else{
      d.r.classList.remove('open','arm');setRow(d.r,0,true);openRow=null;
      setTimeout(function(){if(!d.r.classList.contains('open'))clrRow(d.r)},260);
    }
  }
  list.addEventListener('pointerup',endDrag);
  list.addEventListener('pointercancel',endDrag);

  /* Клік по відкритому рядку (поза кнопками) закриває його; клік після руху ігнорується. */
  list.addEventListener('click',function(e){
    var db=e.target.closest&&e.target.closest('[data-d]');
    if(db){e.preventDefault();e.stopImmediatePropagation();if(locked())return;var br=db.closest('.row'),ix=+db.getAttribute('data-d');if(opts.onButton)opts.onButton(br,ix);else if(opts.onDelete)opts.onDelete(br,ix);return}
    var eb=opts.onEdit&&e.target.closest&&e.target.closest('[data-ed]');
    if(eb){e.preventDefault();e.stopImmediatePropagation();if(locked())return;closeAll(list,null);opts.onEdit(eb.closest('.row'));return}
    var r=e.target.closest&&e.target.closest('.row');
    if(r&&r._nc){e.preventDefault();e.stopImmediatePropagation();return}
    if(r&&r.classList.contains('open')&&!e.target.closest('.acts')){e.stopImmediatePropagation();closeAll(list,null);return}
    if(r&&opts.tapOpen&&!locked()&&!sel()&&!e.target.closest('.acts')){closeAll(list,r);openIt(r)}
  });
  document.addEventListener('pointerdown',function out(e){if(!list.isConnected){document.removeEventListener('pointerdown',out);return}if(!e.target.closest||!e.target.closest('#'+list.id))closeAll(list,null)});

  return {closeAll:function(){closeAll(list,null)}};
}

/* Поки всередині сторінки є відкритий рівень, в історії лежить один запис-сторож; коли рівнів нема, «назад» веде як звичайно. */
function back(sel,up){
  var on=!!(history.state&&history.state.izoLvl),t=0;
  function arm(){clearTimeout(t);t=setTimeout(function(){if(!on&&up(true))try{history.pushState({izoLvl:1},'');on=true}catch(e){}},350)}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest(sel);if(a&&up()){e.preventDefault();e.stopPropagation()}arm()},true);
  document.addEventListener('pointerup',arm,true);
  addEventListener('popstate',function(){var was=on;on=!!(history.state&&history.state.izoLvl);if(!was||on)return;if(up())arm();else history.back()});
}

g.RowSwipe={back:back,acts:acts,line:line,icon:icon,open:openIt,bind:bind,bin:bin,binTile:binTile,binSync:binSync,toBin:toBin,leave:leave,mark:mark,enter:enter,shift:shift,TIME:COL,MOVE:COL+'ms '+EASE,setRow:setRow,clrRow:clrRow};
})(window);
