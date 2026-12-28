/* Без випадкового збільшення: у встановленому додатку збільшену сторінку не повернути. Лише там, де viewport забороняє масштаб. */
(function(){var go=function(){try{var v=document.querySelector('meta[name=viewport]');if(!v||v.content.indexOf('user-scalable=no')<0)return;
['gesturestart','gesturechange','gestureend'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
var st=document.createElement('style');st.textContent='html,body{touch-action:pan-x pan-y}';(document.head||document.documentElement).appendChild(st);
var fix=function(){var vv=window.visualViewport;if(vv&&vv.scale>1.02){try{v.content=v.content.replace(/maximum-scale=[\d.]+/,'maximum-scale=1.0');var c=v.content;v.content=c+',x=1';v.content=c}catch(e){}}};
var back=function(){if(window.scrollX>0)window.scrollTo(0,window.scrollY)};addEventListener('scroll',back,{passive:true});addEventListener('pageshow',function(){back();fix()});if(window.visualViewport)visualViewport.addEventListener('resize',fix);document.addEventListener('visibilitychange',fix)}catch(e){}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
/* Adaptive performance governor: measures real frame times on this phone and tunes effects, canvas resolution and map load. No device lists. */
(function(){
var P=window.izoPerf={level:0,dpr:3,cap:5000,fps:60},H=document.documentElement,hist=[],act=0,lastAct=0,raf=0,prev=0,good=0,lvT=0;
var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:none}';
(document.head||H).appendChild(st);
/* nested scrollers never pass the gesture on to the page (no header drag / bounce at the end of an inner list); page itself does not rubber-band */
function contain(el){var n=0;while(el&&el!==document.documentElement&&el!==document.body&&el.nodeType===1&&n++<30){var c=getComputedStyle(el);if(/auto|scroll/.test(c.overflowY+c.overflowX)&&c.overscrollBehaviorY!=='contain'&&c.overscrollBehaviorY!=='none')el.style.overscrollBehavior='contain';el=el.parentElement}}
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
/* Без «гумового» розтягування сторінки зверху і знизу: інакше воно тягне за собою шапку. Лише сторінки зі спільною шапкою. */
(function(){var x0=0,y0=0;document.addEventListener('touchstart',function(e){if(e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY}},{passive:true});
document.addEventListener('touchmove',function(e){if(e.touches.length!==1||!e.cancelable||!document.querySelector('.ui-head'))return;var dx=e.touches[0].clientX-x0,dy=e.touches[0].clientY-y0;if(Math.abs(dx)>Math.abs(dy))return;var el=e.target;
  while(el&&el!==document.documentElement&&el!==document.body){if(el.nodeType===1&&el.scrollHeight>el.clientHeight+1){var oy=getComputedStyle(el).overflowY;if(oy==='auto'||oy==='scroll'){if(dy>0&&el.scrollTop>0)return;if(dy<0&&el.scrollTop+el.clientHeight<el.scrollHeight-1)return;e.preventDefault();return}}el=el.parentElement}
  var de=document.scrollingElement||document.documentElement;if((dy>0&&de.scrollTop<=0)||(dy<0&&de.scrollTop+window.innerHeight>=de.scrollHeight-1))e.preventDefault()},{passive:false})})();
