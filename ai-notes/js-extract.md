# Витяг JS-логіки: свайпи, скрол, колода-барабан, швидкодія

Тільки механіка. Повні файли завеликі для чату. Цін, даних клієнтів і паролів тут немає.

## perf.js (весь файл)
```js
/* Adaptive performance governor: measures real frame times on this phone and tunes effects, canvas resolution and map load. No device lists. */
(function(){
var P=window.izoPerf={level:0,dpr:3,cap:5000,fps:60},H=document.documentElement,hist=[],act=0,lastAct=0,raf=0,prev=0,good=0,lvT=0;
var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:none}';
(document.head||H).appendChild(st);
/* nested scrollers never pass the gesture on to the page (no header drag / bounce at the end of an inner list); page itself does not rubber-band */
function contain(el){var n=0;while(el&&el!==document.documentElement&&el.nodeType===1&&n++<30){var c=getComputedStyle(el);if(/auto|scroll/.test(c.overflowY+c.overflowX)&&c.overscrollBehaviorY!=='contain'&&c.overscrollBehaviorY!=='none')el.style.overscrollBehavior='contain';el=el.parentElement}}
document.addEventListener('touchstart',function(e){contain(e.target)},{passive:true,capture:true});
document.addEventListener('wheel',function(e){contain(e.target)},{passive:true,capture:true});
/* endless pager: jump to the other end but animate in the SAME direction (new page enters from the side the finger moves to) */
window.izoLoop=function(w,dir,target){var r=w.getBoundingClientRect(),ov=null,rd=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(w.animate&&!rd){try{ov=w.cloneNode(true);[].forEach.call(ov.querySelectorAll('[id]'),function(e){e.removeAttribute('id')});ov.removeAttribute('id');
  ov.style.cssText+=';position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;z-index:5;pointer-events:none;overflow:hidden;transition:none;scroll-snap-type:none';document.body.appendChild(ov);ov.scrollLeft=w.scrollLeft}catch(e){ov=null}}
 w.scrollLeft=target;
 if(ov){ov.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*16)+'px)'}],{duration:420,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){ov.remove()};
  w.animate([{opacity:0,transform:'translateX('+(dir*16)+'px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.25,.1,.25,1)'})}};
var pend=-1,pt=0;function apply(l){pend=l;clearTimeout(pt);pt=setTimeout(flush,900)}
function flush(){if(performance.now()-lastAct<800){pt=setTimeout(flush,400);return}var l=pend;pend=-1;if(l<0||l===P.level)return;lvT=performance.now();P.level=l;P.dpr=[3,2,1.5][l];P.cap=[5000,3200,1800][l];H.setAttribute('data-perf',l);try{window.dispatchEvent(new Event('izoperf'))}catch(e){}}
function mark(){lastAct=performance.now();if(!raf){prev=0;raf=requestAnimationFrame(tick)}}
['pointermove','touchmove','scroll','wheel','pointerdown'].forEach(function(n){addEventListener(n,mark,{passive:true,capture:true})});
function tick(t){raf=0;if(t-lastAct>600){hist=[];return}
 if(prev){var d=t-prev;if(d<250)hist.push(d)}prev=t;
 if(hist.length>=24){var s=hist.slice().sort(function(a,b){return a-b}),p=s[Math.floor(s.length*.75)];P.fps=Math.round(1000/(s[s.length>>1]||16.7));hist=[];
  var want=p>30?2:p>21?1:0,now=performance.now();
  if(want>P.level){good=0;apply(Math.min(2,P.level+1))}
  else if(want<P.level){if(++good>=3&&now-lvT>8000){good=0;apply(P.level-1)}}else good=0;
  }
 raf=requestAnimationFrame(tick)}
})();

```

## Kancelář: makeArc (колода-барабан)
```js
function makeArc(items,start){var N=items.length,pitch=76,R=270,STEP=pitch/R,pos=start||0,anim=0,drag=null,D={};
  var panel=document.createElement('div');panel.className='arc';app.appendChild(panel);var mk=document.createElement('i');mk.className='mark';panel.appendChild(mk);items.forEach(function(e){panel.appendChild(e)});
  function wrapd(d){return ((d+N/2)%N+N)%N-N/2}function mod(i){return ((i%N)+N)%N}
  var li=Math.round(pos);function draw(){var ci=Math.round(pos);if(ci!==li){li=ci;try{window.fxSnd&&fxSnd('tick')}catch(e){}}var half=(window.innerWidth||390)/2+60;items.forEach(function(e,i){var d=N>6?wrapd(i-pos):i-pos,th=d*STEP,x=R*Math.sin(th),y=R*(1-Math.cos(th));if(Math.abs(x)>half){e.style.visibility='hidden';return}e.style.visibility='visible';e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+th.toFixed(3)+'rad) scale('+(1.12-Math.min(.3,Math.abs(d)*.1)).toFixed(3)+')';e.style.opacity=Math.max(.3,1-Math.abs(d)*.15).toFixed(2);e.classList.toggle('cen',Math.abs(d)<.5)})}
  function clampT(t){return N>6?t:Math.max(0,Math.min(N-1,t))}
  function go(t,ms){cancelAnimationFrame(anim);t=clampT(N>6?pos+wrapd(t-pos):t);var f=pos,t0=performance.now();ms=ms||260;(function st(now){var k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);pos=f+(t-f)*e;draw();if(k<1)anim=requestAnimationFrame(st);else{pos=t;draw()}})(t0)}
  function spin(v0){cancelAnimationFrame(anim);var v=v0,tp=performance.now(),t00=tp;(function st(now){var dt=Math.min(.03,Math.max(0,(now-tp)/1000));tp=now;v+=-2*Math.PI*.5*Math.sin(2*Math.PI*pos)*dt;v*=Math.exp(-(3.4+(Math.abs(v)<2.2?3.2:0))*dt);pos+=v*dt;if(N<=6){if(pos<0){pos=0;v=0}if(pos>N-1){pos=N-1;v=0}}draw();if(now-t00<7000&&(Math.abs(v)>.12||Math.abs(pos-Math.round(pos))>.025))anim=requestAnimationFrame(st);else go(Math.round(pos),160)})(tp)}
  panel.addEventListener('pointerdown',function(e){cancelAnimationFrame(anim);drag={x:e.clientX,p0:pos,moved:false,lx:e.clientX,lt:performance.now(),v:0,id:e.pointerId}});
  panel.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-drag.x;if(!drag.moved&&Math.abs(dx)>6){drag.moved=true;try{panel.setPointerCapture(drag.id)}catch(_){}}if(!drag.moved)return;pos=drag.p0-dx/pitch;if(N<=6)pos=Math.max(-.3,Math.min(N-.7,pos));var n=performance.now(),dt=n-drag.lt;if(dt>=4){var sm=-(e.clientX-drag.lx)/pitch/dt*1000;drag.v+=(1-Math.exp(-dt/45))*(sm-drag.v);drag.lx=e.clientX;drag.lt=n}draw()});
  function end(){if(!drag)return;var d=drag;drag=null;if(!d.moved)return;panel._nc=true;setTimeout(function(){panel._nc=false},0);var cp=Math.min(16,N*1+3),dv=performance.now()-d.lt>100?0:d.v,vv=Math.max(-cp,Math.min(cp,dv*.85));if(Math.abs(vv)>3.5)spin(vv);else go(Math.round(pos+Math.max(-6,Math.min(6,dv))*.15),320)}
  panel.addEventListener('pointerup',end);panel.addEventListener('pointercancel',end);
  panel.addEventListener('click',function(e){if(panel._nc){e.stopPropagation();e.preventDefault();return}var b=e.target.closest('.tb');if(b){var i=items.indexOf(b);if(i>=0){go(i,200);setTimeout(function(){closeArc();if(b._fn)b._fn()},230)}}},true);
  D.open=function(btn){closeArc();arcOpen={panel:panel,btn:btn};btn.setAttribute('aria-expanded','true');bd.hidden=false;draw();requestAnimationFrame(function(){panel.classList.add('open')})};
  D.panel=panel;D.draw=draw;D.go=go;draw();return D}
```

## Kancelář: swDrag (свайп між слайдами)
```js
function swDrag(w){if(w._sd)return;w._sd=1;var raf=0,st=null,moved=false;
  function pw(){return Math.max(w.clientWidth+(parseFloat(getComputedStyle(w).columnGap)||0),1)}
  function mx(){return (w.children.length-1)*pw()}
  function xfade(x0,x1,dO){var r=w.getBoundingClientRect(),P=pw(),dir=dO||window.__wd||(x1>x0?1:-1),ov=w.cloneNode(true),k,ids=ov.querySelectorAll('[id]');
    for(k=0;k<ids.length;k++)ids[k].removeAttribute('id');ov.removeAttribute('id');
    ov.style.cssText+=';position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;z-index:5;pointer-events:none;overflow:hidden;transition:none';
    document.body.appendChild(ov);ov.scrollLeft=x0;w.scrollLeft=x1;
    ov.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*16)+'px)'}],{duration:420,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){ov.remove()};
    w.animate([{opacity:0,transform:'translateX('+(dir*16)+'px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.25,.1,.25,1)'})}
  function anim(x1,ms,dO){cancelAnimationFrame(raf);var x0=w.scrollLeft,t0=performance.now();
    if(w.animate&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)&&Math.round(x0/pw())!==Math.round(x1/pw())&&Math.abs(x1-x0)>=1){xfade(x0,x1,dO);return}
    ms=ms||Math.min(420,Math.max(220,Math.abs(x1-x0)*.9));if(Math.abs(x1-x0)<1){w.scrollLeft=x1;return}
    (function f(now){var k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);w.scrollLeft=x0+(x1-x0)*e;if(k<1)raf=requestAnimationFrame(f)})(t0)}
  w.scrollTo=function(o){anim(Math.max(0,Math.min(mx(),(o&&o.left)||0)))};
  w.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&e.button)return;cancelAnimationFrame(raf);moved=false;st={x:e.clientX,y:e.clientY,s:w.scrollLeft,l:0,id:e.pointerId,v:[{t:e.timeStamp,x:e.clientX}]}});
  w.addEventListener('pointermove',function(e){if(!st||e.pointerId!==st.id)return;var dx=e.clientX-st.x,dy=e.clientY-st.y;if(!st.l){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){st.l=1;moved=true;try{w.setPointerCapture(e.pointerId)}catch(x){}}else if(Math.abs(dy)>8){st.l=-1}}
    if(st.l!==1)return;var p=st.s-dx,m=mx();if(p<0)p*=.35;else if(p>m)p=m+(p-m)*.35;w.scrollLeft=p;st.v.push({t:e.timeStamp,x:e.clientX});while(st.v.length>2&&e.timeStamp-st.v[0].t>100)st.v.shift()});
  function end(e){if(!st)return;var s=st;st=null;if(s.l!==1)return;var a=s.v[0],b=s.v[s.v.length-1],v=b.t>a.t&&e.timeStamp-b.t<100?(a.x-b.x)/(b.t-a.t):0,P=pw(),i0=Math.round(s.s/P),d=w.scrollLeft-s.s,i=i0;var rd=s.x-e.clientX;if(Math.abs(v)>.3)i=i0+(v>0?1:-1);else if(Math.abs(d)>P*.28)i=i0+(d>0?1:-1);else if(Math.abs(rd)>P*.22)i=i0+(rd>0?1:-1);var L=w.children.length-1,wd=0;if(L>0){if(i>L){i=0;wd=1}else if(i<0){i=L;wd=-1}}else i=0;if(wd){window.__wd=wd;setTimeout(function(){window.__wd=0},800)}anim(i*P,Math.min(460,Math.max(240,Math.abs(i*P-w.scrollLeft)*1.1)),wd)}
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
  w.addEventListener('click',function(e){if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true)}
```

## Kancelář: загальний свайп між розділами і вкладками
```js
(function(){var st=null,BAD='.kt,.tw,.stk,svg,canvas,input,select,textarea,.sw,[data-chart],.ai,.dr,.arc,.dockrow,.kbar,[contenteditable],.pk-l,.fb';
function hs(el){while(el&&el!==document.body&&el.nodeType===1){var ox=getComputedStyle(el).overflowX;if((ox==='auto'||ox==='scroll')&&el.scrollWidth>el.clientWidth+2)return true;el=el.parentElement}return false}
function modalOn(){var o=document.getElementById('ov');return !!(o&&(o.classList.contains('on')||(o.offsetParent&&o.children.length&&getComputedStyle(o).display!=='none')))||!!arcOpen}
document.addEventListener('touchstart',function(e){st=null;if(e.touches.length!==1||modalOn())return;var t=e.target,x=e.touches[0].clientX;if(x<24||x>innerWidth-24)return;if(t.closest&&t.closest(BAD))return;if(hs(t))return;st={x:x,y:e.touches[0].clientY,t:Date.now()}},{passive:true});
document.addEventListener('touchend',function(e){if(!st)return;var s=st;st=null;var c=e.changedTouches[0],dx=c.clientX-s.x,dy=c.clientY-s.y;if(Date.now()-s.t>800||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.7||modalOn())return;
  var d=dx<0?1:-1,m=document.getElementById('main'),kt=m&&[].filter.call(m.querySelectorAll('.kt'),function(k){return k.offsetParent})[0];
  if(kt){var bs=[].slice.call(kt.querySelectorAll('button')).filter(function(b){return !b.disabled&&b.offsetParent});if(bs.length<2)return;var i=bs.findIndex(function(b){return b.classList.contains('on')});if(i<0)i=0;var nb=bs[(i+d+bs.length)%bs.length];window.__wd=d;try{nb.click()}finally{setTimeout(function(){window.__wd=0},0)}setTimeout(function(){var k2=m.querySelector('.kt .on');if(k2&&k2.parentElement)k2.parentElement.scrollLeft=window.ktNear(k2.parentElement,k2)},80);if(window.fxSnd)try{fxSnd('swipe')}catch(x){}return}
  var ids=TABS.map(function(q){return q[0]}),ci=curIdx();if(ci<0)ci=0;go(ids[(ci+d+ids.length)%ids.length]);if(window.fxSnd)try{fxSnd('swipe')}catch(x){}},{passive:true})})();
```
