/* Спільна механіка й вигляд рядка списку для всього застосунку (Архів, Смітник, Фірми, Помічники, Запити).
   Свайп вліво відкриває дві дії, повний свайп або рішучий рух викликає onDelete. Рядок: .row > .it + .acts.
   RowSwipe.acts([[вид, підпис, значення], …]) малює кнопки; види: edit, back, flag, del (іконки однакові всюди).
   RowSwipe.line({no, firm, date, note, sum, extra}) малює вміст: номер · фірма, дата · примітка, сума праворуч.
   RowSwipe.bind(listEl, {selecting, isLocked, isBlocked, tapOpen, onEdit, onDelete, onButton}):
   isLocked забороняє свайп і дії (гість); tapOpen: дотик до рядка теж відкриває дії; onEdit: ліва кнопка (edit, back). */
(function(){var st=document.createElement('style');st.textContent='.rswl .row .it{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n.rswl .row{position:relative;overflow:hidden;border-radius:16px;touch-action:pan-y}\n.rswl .row .it{position:relative;z-index:1;flex:1 1 100%;min-width:0;box-sizing:border-box;touch-action:pan-y;will-change:transform;background:var(--bg2,var(--panel))}\n.rswl .row .acts{visibility:hidden}.rswl .row.rv .acts{visibility:visible}\n.rswl .row .acts{position:absolute;right:0;top:0;bottom:0;width:160px;display:flex}\n.ab1{flex:1;border:0;border-left:1px solid rgba(255,255,255,.12);color:#e8891c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font:600 12px/1 system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}\n.ab1 svg{width:26px;height:26px;fill:currentColor}\n.ab1.fl,.ab1.dl{background:#1b3050}.ab1:active{background:#243d63}.ab1 span{color:#c9d7ea}\n.ab1.ed{background:#1b3050}.ab1.st svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.ln{display:flex;align-items:center;gap:8px;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer}.ln .am{flex:1;min-width:0}.ln .am b{display:block;font-size:15px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ln .am span{display:block;font-size:12px;color:var(--muted,var(--mut));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ln .ar{flex:none;text-align:right}.ln .ar b{display:block;font-size:15px;white-space:nowrap}\n.rswl .row.arm .ab1:not(.dl){flex:0 0 0;opacity:0;border:0}\n.ab1{min-width:0;overflow:hidden;transition:flex .2s ease,opacity .2s ease,background .2s ease}';document.head.appendChild(st)})();
(function(g){
var ACTW=160,openRow=null,dr=null;
var ICON={edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',back:'<path d="M4 12a8 8 0 1 0 2.8-6.1M4 4v5h5"/>',flag:'<path d="M5 3h2v18H5zM8 4h11l-3 4.5L19 13H8z"/>',
  del:'<path d="M9 3h6l1 2h4v2H4V5h4zM6 9h12l-1 11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/>'},
  KIND={edit:['ed','data-ed'],back:['ed st','data-ed'],flag:['fl','data-flag'],del:['dl','data-d']};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>'}
function acts(L){return '<div class="acts">'+L.map(function(a){var k=KIND[a[0]];return '<button type="button" class="ab1 '+k[0]+'" '+k[1]+'="'+esc(a[2]==null?1:a[2])+'">'+icon(a[0])+'<span>'+esc(a[1])+'</span></button>'}).join('')+'</div>'}
function line(o){return '<div class="am"'+(o.tap?' role="button" tabindex="0"':'')+'><b>'+esc([o.no,o.firm].filter(Boolean).join(' · '))+'</b><span>'+esc([o.date,o.note].filter(Boolean).join(' · '))+'</span></div><div class="ar">'+(o.sum?'<b>'+esc(o.sum)+'</b>':'')+(o.extra||'')+'</div>'}

function setRow(r,x,anim){var it=r.querySelector('.it');if(!it)return;it.style.transition=anim?'transform .4s cubic-bezier(.22,.9,.3,1)':'none';it.style.transform=x?'translateX('+x+'px)':''}
function clrRow(r){r.classList.remove('rv','arm');var a=r.querySelector('.acts');if(a)a.style.width=''}

function openIt(r){var a=r.querySelector('.acts');if(a)a.style.width=ACTW+'px';r.classList.remove('arm');r.classList.add('rv','open');setRow(r,-ACTW,true);openRow=r}
function closeAll(list,except){
  Array.prototype.forEach.call(list.querySelectorAll('.row.open'),function(r){
    if(r!==except){r.classList.remove('open');setRow(r,0,true);setTimeout(function(){if(!r.classList.contains('open'))clrRow(r)},260)}
  });
  if(!except||openRow!==except)openRow=null;
}

/* Анімація зникнення рядка; done викликається через 900 мс (як і раніше в Запитах). */
function slideOut(r,done){
  r.classList.remove('arm');
  var W=r.offsetWidth+20,ac0=r.querySelector('.acts');
  setRow(r,-W,true);
  var itx=r.querySelector('.it');if(itx)itx.style.transition='transform .6s cubic-bezier(.22,.9,.3,1)';
  if(ac0){ac0.style.transition='transform .6s cubic-bezier(.22,.9,.3,1),opacity .4s ease-out';ac0.style.transform='translateX('+(-W)+'px)';ac0.style.opacity='0'}
  try{g.fxSnd&&g.fxSnd('swipe')}catch(e){}
  setTimeout(function(){var h=r.offsetHeight;r.style.height=h+'px';r.style.transition='height .45s cubic-bezier(.22,.9,.3,1),opacity .4s,margin .45s';void r.offsetHeight;r.style.height='0px';r.style.opacity='0';r.style.marginTop='0';r.style.marginBottom='0'},380);
  setTimeout(function(){if(done)done()},900);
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

g.RowSwipe={acts:acts,line:line,icon:icon,open:openIt,bind:bind,slideOut:slideOut,setRow:setRow,clrRow:clrRow};
})(window);
