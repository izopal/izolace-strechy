/* Adaptive performance governor: measures real frame times on this phone and tunes effects, canvas resolution and map load. No device lists. */
(function(){
var P=window.izoPerf={level:0,dpr:3,cap:5000,fps:60},H=document.documentElement,hist=[],act=0,lastAct=0,raf=0,prev=0,good=0,lvT=0;
var st=document.createElement('style');st.textContent=
 'html[data-perf="1"] *,html[data-perf="2"] *{text-shadow:none!important}'+
 'html[data-perf="2"] *{filter:none!important;box-shadow:none!important;transition-duration:.08s!important}'+
 'html,body{overscroll-behavior-y:none}';
(document.head||H).appendChild(st);
/* nested scrollers never pass the gesture on to the page (no header drag / bounce at the end of an inner list); page itself does not rubber-band */
function contain(el){var n=0;while(el&&el!==document.documentElement&&el.nodeType===1&&n++<30){var c=getComputedStyle(el);if(/auto|scroll/.test(c.overflowY+c.overflowX)&&c.overscrollBehaviorY!=='contain'&&c.overscrollBehaviorY!=='none')el.style.overscrollBehavior='contain';el=el.parentElement}}
document.addEventListener('touchstart',function(e){contain(e.target)},{passive:true,capture:true});
document.addEventListener('wheel',function(e){contain(e.target)},{passive:true,capture:true});
function apply(l){if(l===P.level)return;lvT=performance.now();P.level=l;P.dpr=[3,2,1.5][l];P.cap=[5000,3200,1800][l];H.setAttribute('data-perf',l);try{window.dispatchEvent(new Event('izoperf'))}catch(e){}}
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
