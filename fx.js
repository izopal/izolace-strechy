/* fx.js: one shared sound palette for all pages (WebAudio synthesis only, no audio files).
   API: fxSnd(kind, a, b). Kinds: tap, pop, ok, err, page, swipe, tick(speed,gain), del, win, step, hello, drop, unlock.
   Legacy alias: whoosh = del. Respects localStorage izo_snd==='0'. Key of the palette: A major pentatonic (E5 A5 B5 C#6 E6). */
(function(){
if(window.fxSnd&&window.fxSnd.v===2)return;
var AC=null,OUT=null,NB=null,lastK={},lastG=0,foot=0,MINGAP={tap:25,tick:16,step:110,page:60,swipe:60,pop:40,ok:60,err:120,del:80,win:200,hello:200,drop:120};
var ALIAS={whoosh:'del'};
function on(){try{return localStorage.getItem('izo_snd')!=='0'}catch(e){return true}}
function ctx(){
 if(AC)return AC;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}   /* respects the silent switch, does not stop the user's music */
 try{AC=new C({latencyHint:'interactive'})}catch(e){try{AC=new C()}catch(e2){return null}}
 /* master: gain -> soft limiter (tanh, no look-ahead latency) -> output; stacked events can never clip */
 var m=AC.createGain();m.gain.value=.9;var ws=AC.createWaveShaper(),n=1024,cv=new Float32Array(n),i;
 for(i=0;i<n;i++){var x=i/(n-1)*2-1;cv[i]=Math.tanh(x*1.6)/1.6}
 ws.curve=cv;ws.oversample='none';m.connect(ws);ws.connect(AC.destination);OUT=m;return AC}
function wake(c){if(c.state!=='running'){try{var p=c.resume();if(p&&p.catch)p.catch(function(){});return p}catch(e){}}}
/* envelope: starts at exactly 0, linear attack (no click), exponential decay to -80 dB, hard 0 before the oscillator stops */
function env(g,t,pk,att,d){var p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(pk,t+att);p.exponentialRampToValueAtTime(.0001,t+d);p.setValueAtTime(0,t+d+.001)}
function tone(t,f0,f1,d,pk,ty,att,lp){
 var o=AC.createOscillator(),g=AC.createGain(),dst=g;o.type=ty||'sine';o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
 env(g,t,pk,att||.004,d);o.connect(g);
 if(lp){var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;g.connect(f);dst=f}
 dst.connect(OUT);o.start(t);o.stop(t+d+.01)}
function noise(t,d,pk,type,f0,f1,q,att){
 if(!NB){var len=AC.sampleRate>>1,k;NB=AC.createBuffer(1,len,AC.sampleRate);var a=NB.getChannelData(0);for(k=0;k<len;k++)a[k]=Math.random()*2-1}
 var s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=type;f.Q.value=q||.8;f.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+d);
 env(g,t,pk,att||.003,d);s.connect(f);f.connect(g);g.connect(OUT);s.start(t,Math.random()*.25,d+.01)}
var V={
 /* tap: neutral button press, short soft knock */
 tap:function(t){tone(t,740,520,.055,.05,'sine',.003);noise(t,.012,.008,'bandpass',2400,0,1,.001)},
 /* pop: something appears (toast, modal, toggle on): one soft rising note */
 pop:function(t){tone(t,440,660,.1,.045,'sine',.006)},
 /* ok: confirmation, E5 -> A5 */
 ok:function(t){tone(t,659.25,659.25,.1,.042,'sine',.005);tone(t+.07,880,880,.16,.05,'sine',.005)},
 /* err: two falling soft notes, G4 -> Eb4, rounded by a low-pass */
 err:function(t){tone(t,392,380,.1,.05,'triangle',.006,1600);tone(t+.09,311,300,.18,.05,'triangle',.006,1600)},
 /* page: section / page change, tonal sweep plus faint air */
 page:function(t){tone(t,784,587,.075,.05,'sine',.004);noise(t,.07,.012,'bandpass',2600,1100,.7,.006)},
 /* swipe: row reveal, mostly air */
 swipe:function(t){tone(t,600,400,.09,.03,'sine',.006);noise(t,.09,.016,'bandpass',2400,900,.7,.008)},
 /* del: delete / fly-out, falling tone plus low-passed air */
 del:function(t){tone(t,420,150,.2,.05,'sine',.006);noise(t,.2,.022,'lowpass',2400,500,.5,.01)},
 /* win: success / closed contour, A5 C#6 E6 arpeggio with a soft 2nd partial */
 win:function(t){[[880,0,.2],[1108.73,.075,.2],[1318.51,.15,.45]].forEach(function(n){tone(t+n[1],n[0],n[0],n[2],.04,'sine',.006);tone(t+n[1],n[0]*2,n[0]*2,n[2]*.6,.008,'sine',.006)})},
 /* step: hero footstep, alternating feet, soft thump plus brief low-passed rustle */
 step:function(t){var l=(foot^=1),j=.95+Math.random()*.1;tone(t,(l?150:132)*j,(l?72:64)*j,.075,.07,'sine',.003);noise(t,.03,.014,'lowpass',(l?1100:900),0,.5,.002)},
 /* hello: hero greeting, rising G5 -> C6 chirp */
 hello:function(t){tone(t,784,830,.09,.04,'sine',.006);tone(t+.1,1046.5,1100,.17,.045,'sine',.006);tone(t+.1,2093,2200,.1,.006,'sine',.006)},
 /* drop: water drop (waterproofing), legacy design kept, now through the shared bus */
 drop:function(t){noise(t,.012,.16*.55,'bandpass',1900,0,1.2,.001);tone(t,210,95,.12,.11,'sine',.003);noise(t+.095,.008,.07*.55,'bandpass',2300,0,1.2,.001);tone(t+.095,640,420,.03,.04,'sine',.002);noise(t+.17,.006,.03*.55,'bandpass',2600,0,1.2,.001);tone(t+.17,760,520,.02,.02,'sine',.002)}
};
/* tick: wheel / picker detent; a = speed 0..2.2, b = gain multiplier. Pitch rises with speed, +-4% random */
V.tick=function(t,a,b){var sp=Math.min(1,(a==null?.35:a)/2.2),vol=(.012+.026*sp)*(b==null?1:b),fr=(900+330*sp)*(.96+Math.random()*.08);
 [[fr,1,.06],[fr*2.31,.3,.035],[fr*3.9,.08,.015]].forEach(function(q){tone(t,q[0],q[0],q[2],vol*q[1],'sine',.0015)});
 noise(t,.004,vol*.25,'bandpass',2200,0,.8,.0008)};
function fx(k,a,b){
 try{
  if(!on())return;k=ALIAS[k]||k;
  var c=ctx();if(!c)return;
  if(k==='unlock'){if(c.state==='running')return;wake(c);try{var ub=c.createBuffer(1,1,22050),us=c.createBufferSource();us.buffer=ub;us.connect(c.destination);us.start(0)}catch(e){}return}
  var f=V[k];if(!f)return;
  var now=Date.now(),gap=MINGAP[k]||30;if(now-(lastK[k]||0)<gap)return;lastK[k]=now;
  if(c.state!=='running'){var pr=wake(c);if(now-lastG>2500)return;   /* no recent touch: skip. Otherwise play as soon as iOS lets the context run (it often sleeps/interrupts between swipes) */
   if(pr&&pr.then){pr.then(function(){if(c.state==='running'&&Date.now()-now<900)f(c.currentTime+.001,a,b)},function(){});return}return}
  f(c.currentTime+.001,a,b)
 }catch(e){}}
fx.v=2;fx.kinds=Object.keys(V);fx.enabled=on;fx._ctx=function(){return AC};
window.fxSnd=fx;
['touchstart','pointerdown','touchend','pointerup','click'].forEach(function(ev){document.addEventListener(ev,function(){lastG=Date.now();fx('unlock')},true)});
try{document.addEventListener('touchmove',function(){lastG=Date.now()},{passive:true,capture:true})}catch(e){}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&AC&&on()&&AC.state!=='running')wake(AC)});
})();
/* shared UI feel for every page (was copied inline into 5 HTML files): tap sound, press scale, swipe sound, fxIn/fxPanel/fxToast/fxModal/fxReveal */
(function(){if(window.__fxUi)return;window.__fxUi=1;
/*swipe sound*/(function(){var P=new WeakMap(),ut=0;
function ua(){ut=Date.now();window.__ut=ut}['touchstart','touchmove','wheel','pointerdown'].forEach(function(ev){addEventListener(ev,ua,{passive:true,capture:true})});
document.addEventListener('scroll',function(e){var el=e.target;if(!el||el===document||!el.matches||!el.matches('.sw,.stw,[id$="-sw"]'))return;var w=el.clientWidth+(parseFloat(getComputedStyle(el).columnGap)||0);if(w<1)return;var i=Math.round(el.scrollLeft/w),p=P.get(el);if(p==null)p=0;P.set(el,i);if(p===i||Date.now()-ut>1800)return;try{window.fxSnd('page')}catch(x){}},true)})();

document.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target.closest('button,a.btn,.btn,.cta,.menu a,.dk,[role=button]'):null;if(t&&!t.disabled)window.fxSnd('tap')},true);
var rm=false;try{rm=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
if(rm||!Element.prototype.animate)return;
var SEL='button,a.btn,.btn,.cta,.menu a,.dk,[role=button]',cur=null,EASE='cubic-bezier(.2,.8,.2,1)';
function tgt(e){var t=e.target&&e.target.closest?e.target.closest(SEL):null;return t&&!t.disabled&&!t.matches('.cir,.pen')?t:null}
document.addEventListener('pointerdown',function(e){var t=tgt(e);if(!t)return;cur=t;try{t._fx&&t._fx.cancel();t._fx=t.animate([{scale:1},{scale:.96}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'})}catch(x){}},true);
function up(){if(!cur)return;var t=cur,a=t._fx;cur=null;try{t._fx=t.animate([{scale:.96},{scale:1.02,offset:.5},{scale:1}],{duration:400,easing:'cubic-bezier(.3,.7,.4,1)'});if(a)a.cancel()}catch(x){}}
document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
window.fxIn=function(list,o){o=o||{};var a=[].slice.call(list||[]).slice(0,o.max||8);a.forEach(function(el,i){try{el.animate([{opacity:0,translate:'0 '+(o.y||4)+'px'},{opacity:1,translate:'0 0'}],{duration:o.d||200,delay:i*(o.s||0),easing:EASE,fill:'backwards'})}catch(x){}})};
function watch(el,fn){if(!el||!window.MutationObserver)return;new MutationObserver(fn).observe(el,{attributes:true,attributeFilter:['hidden','class']})}
window.fxPanel=function(el){var h=el.hidden;watch(el,function(){if(h&&!el.hidden)fxIn(el.children,{max:7});h=el.hidden})};
window.fxToast=function(el){var on=el.classList.contains('on');watch(el,function(){var n=el.classList.contains('on');if(n&&!on){window.fxSnd('pop');try{el.animate([{opacity:0,translate:'0 18px',scale:.94},{opacity:1,translate:'0 0',scale:1}],{duration:400,easing:'cubic-bezier(.3,1.2,.5,1)'})}catch(x){}}on=n})};
window.fxModal=function(el,box){var h=el.hidden;watch(el,function(){if(h&&!el.hidden){window.fxSnd('pop');try{el.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'});var bx=typeof box==='string'?el.querySelector(box):box;if(bx)bx.animate([{opacity:0,translate:'0 26px',scale:.95},{opacity:1,translate:'0 0',scale:1}],{duration:400,easing:'cubic-bezier(.3,1.2,.5,1)'})}catch(x){}}h=el.hidden})};
window.fxReveal=function(list){if(!window.IntersectionObserver)return;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;io.unobserve(en.target);try{en.target.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:400,easing:EASE,fill:'backwards'})}catch(x){}})},{rootMargin:'0px 0px -6% 0px'});
[].forEach.call(list,function(el){var b=el.getBoundingClientRect();if(b.top>innerHeight)io.observe(el)})};
/* спільний вихід елемента в кошик/смітник: картка стискається й летить у ціль, сусідні плавно піднімаються; у Відгуках і Офісі один код */
window.fxFlyTrash=function(w,targetSel,done){
  var rm=false;try{rm=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
  if(window._fxFlying||rm||!w||!w.animate||!w.isConnected){done();return}
  window._fxFlying=1;
  var r=w.getBoundingClientRect(),bt=targetSel&&document.querySelector(targetSel),tx,ty,br=bt?bt.getBoundingClientRect():null;
  if(br&&br.width>0){tx=br.left+br.width/2;ty=br.top+br.height/2}else{tx=innerWidth/2;ty=innerHeight-60}
  var c=w.cloneNode(true);c.removeAttribute('id');[].forEach.call(c.querySelectorAll('[style*="transform"]'),function(e){e.style.transform='none';e.style.transition='none'});
  c.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;z-index:300;pointer-events:none;overflow:hidden;border-radius:18px;transform:none';
  document.body.appendChild(c);
  var dx=tx-(r.left+r.width/2),dy=ty-(r.top+r.height/2);
  c.animate([
    {transform:'translate(0,0) scale(1)',opacity:1,borderRadius:'18px'},
    {offset:.3,transform:'translate('+(dx*.06)+'px,'+(dy*.06)+'px) scale(.94,.8)',opacity:1,borderRadius:'26px'},
    {transform:'translate('+dx+'px,'+dy+'px) scale(.05)',opacity:0,borderRadius:'60px'}
  ],{duration:760,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'forwards'}).onfinish=function(){c.remove()};
  try{w.style.overflow='hidden';w.animate([
    {height:r.height+'px',opacity:1,marginBottom:getComputedStyle(w).marginBottom},
    {height:'0px',opacity:0,marginBottom:'0px'}
  ],{duration:360,delay:260,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'})}catch(e){}
  try{window.fxSnd&&fxSnd('del')}catch(e){}
  setTimeout(function(){window._fxFlying=0;done()},820);
};
})();
