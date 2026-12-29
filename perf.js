/* Без випадкового збільшення: у встановленому додатку збільшену сторінку не повернути. Лише там, де viewport забороняє масштаб. */
(function(){var go=function(){try{var v=document.querySelector('meta[name=viewport]');if(!v||v.content.indexOf('user-scalable=no')<0)return;
['gesturestart','gesturechange','gestureend'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
var st=document.createElement('style');st.textContent='html,body{touch-action:pan-x pan-y}';(document.head||document.documentElement).appendChild(st);
var fix=function(){var vv=window.visualViewport;if(vv&&vv.scale>1.02){try{v.content=v.content.replace(/maximum-scale=[\d.]+/,'maximum-scale=1.0');var c=v.content;v.content=c+',x=1';v.content=c}catch(e){}}};
var back=function(){if(window.scrollX>0)window.scrollTo(0,window.scrollY)};addEventListener('scroll',back,{passive:true});addEventListener('pageshow',function(){back();fix()});if(window.visualViewport)visualViewport.addEventListener('resize',fix);document.addEventListener('visibilitychange',fix)}catch(e){}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();
/* Єдині параметри руху для всіх сторінок: tap — дотик, mid — рядок і сторінка гортача, slow — жмакання й шторки; ease — спільна крива.
   У CSS ті самі значення: var(--mv-tap), var(--mv-mid), var(--mv-slow), var(--mv-ease). */
(function(){var M=window.izoMv={tap:200,mid:320,slow:400,ease:'cubic-bezier(.2,.8,.2,1)'},s=document.documentElement.style;['tap','mid','slow'].forEach(function(k){s.setProperty('--mv-'+k,M[k]+'ms')});s.setProperty('--mv-ease',M.ease)})();
/* Adaptive performance governor: measures real frame times on this phone and tunes effects, canvas resolution and map load. No device lists. */
(function(){
var P=window.izoPerf={level:0,dpr:3,cap:5000,fps:60},H=document.documentElement,hist=[],act=0,lastAct=0,raf=0,prev=0,good=0,lvT=0;
var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:none}';
(document.head||H).appendChild(st);
/* Внутрішні списки: жест не переходить на сторінку і сам список не відскакує. Значення contain зупиняло лише перше: на краю список
   відривався від шапки й лишав порожню смугу. Вісь береться лише та, що справді прокручується. */
function contain(el){var n=0;while(el&&el!==document.documentElement&&el!==document.body&&el.nodeType===1&&n++<30){var c=getComputedStyle(el);
  if(/auto|scroll/.test(c.overflowY)&&el.scrollHeight>el.clientHeight+1&&c.overscrollBehaviorY!=='none')el.style.overscrollBehaviorY='none';
  if(/auto|scroll/.test(c.overflowX)&&el.scrollWidth>el.clientWidth+1&&c.overscrollBehaviorX==='auto')el.style.overscrollBehaviorX='contain';el=el.parentElement}}
document.addEventListener('touchstart',function(e){contain(e.target)},{passive:true,capture:true});
document.addEventListener('wheel',function(e){contain(e.target)},{passive:true,capture:true});
/* Єдиний гортач сторінок для всіх екранів: один обробник жесту і одна крива прив'язки (izoMv.mid, izoMv.ease).
   Поки палець на екрані, сторінки стоять точно під ним; після відпускання вони доїжджають з того самого місця, без другого руху.
   Нативний скрол вимкнено, бо він і власна пружина сторінки рухали блок одночасно. По колу: після останньої сторінки йде перша.
   Номер сторінки, як і раніше, у scrollLeft, тож крапки й вкладки слухають подію scroll. */
window.izoPager=function(w){if(w._pg)return w._pg;
 var st=null,moved=false,x=0,anims=[],hs=w.style;hs.overflowX='hidden';hs.scrollSnapType='none';hs.touchAction='pan-y';
 function P(){return Math.max(w.clientWidth+(parseFloat(getComputedStyle(w).columnGap)||0),1)}
 function N(){return w.children.length}
 function idx(){return Math.max(0,Math.min(N()-1,Math.round(w.scrollLeft/P())))}
 /* сусід по колу: остання сторінка стоїть перед першою, перша після останньої */
 function wrap(j,i,v,p){var n=N();return n<2?0:v<0&&i===n-1&&j===0?n*p:v>0&&i===0&&j===n-1?-n*p:0}
 function put(v){x=v;var i=idx(),p=P();[].forEach.call(w.children,function(c,j){c.style.transform=v?'translate3d('+(v+wrap(j,i,v,p)).toFixed(1)+'px,0,0)':''})}
 function halt(){var c=w.children[idx()],v=0;if(anims.length&&c)v=new DOMMatrix(getComputedStyle(c).transform).m41;anims.forEach(function(a){a.cancel()});anims=[];return v}
 function clear(){anims=[];[].forEach.call(w.children,function(c){c.style.willChange=''})}
 /* t: на скільки сторінок перейти від поточної */
 function snap(t){var i=idx(),n=N(),p=P(),ni=n?((i+t)%n+n)%n:0,loop=ni!==i+t,v=x;put(0);w.scrollLeft=ni*p;
  if(!w.animate||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)||Math.abs(t*p+v)<1){clear();return}
  anims=[].map.call(w.children,function(c,j){var a=t*p+v,b=0,k;
   if(loop&&j===i){a=v-(i-ni)*p;b=(-t-(i-ni))*p}else if(!t&&(k=wrap(j,i,v,p))){a=v+k;b=k}
   return c.animate([{transform:'translate3d('+a.toFixed(1)+'px,0,0)'},{transform:'translate3d('+b.toFixed(1)+'px,0,0)'}],{duration:izoMv.mid,easing:izoMv.ease})});
  if(anims[0]){var me=anims;anims[0].onfinish=function(){if(anims===me)clear()}}}
 w.scrollTo=function(o){var l=(o&&typeof o==='object'?o.left:o)||0,i=idx();x=halt();snap(Math.max(0,Math.min(N()-1,Math.round(l/P())))-i)};
 w.addEventListener('pointerdown',function(e){moved=false;if(e.pointerType==='mouse'&&e.button||st||N()<2)return;
  for(var q=e.target;q&&q!==w;q=q.parentElement)if(q._pg&&q.children.length>1||q.type==='range'||q.scrollWidth>q.clientWidth+2&&/auto|scroll/.test(getComputedStyle(q).overflowX))return;/* гортач або широка таблиця всередині беруть жест собі */
  st={x:e.clientX,y:e.clientY,l:0,id:e.pointerId,b:0,v:[{t:e.timeStamp,x:e.clientX}]}});
 w.addEventListener('pointermove',function(e){if(!st||e.pointerId!==st.id)return;var dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(!st.l){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){st.l=1;moved=true;st.x+=dx>0?8:-8;dx=e.clientX-st.x;st.b=halt();[].forEach.call(w.children,function(c){c.style.willChange='transform'});try{w.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(dy)>8)st.l=-1}
  if(st.l!==1)return;var p=P();put(Math.max(-p,Math.min(p,st.b+dx)));st.v.push({t:e.timeStamp,x:e.clientX});while(st.v.length>2&&e.timeStamp-st.v[0].t>100)st.v.shift()});
 function end(e){if(!st||e.pointerId!==st.id)return;var s=st;st=null;if(s.l!==1)return;
  var a=s.v[0],b=s.v[s.v.length-1],v=b.t>a.t&&e.timeStamp-b.t<100?(b.x-a.x)/(b.t-a.t):0;
  snap(Math.abs(v)>.3?(v*x>0?(v<0?1:-1):0):Math.abs(x)>P()*.2?(x<0?1:-1):0)}
 /* таблиці й списки всередині мають власну прокрутку: без цього браузер забирає жест собі, і сторінка відскакує */
 w.addEventListener('touchmove',function(e){if(st&&st.l===1&&e.cancelable)e.preventDefault()},{passive:false});
 w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
 w.addEventListener('click',function(e){if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
 return w._pg={idx:idx,page:P}};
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
