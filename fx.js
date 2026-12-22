/* fx.js: one shared sound palette for all pages (WebAudio synthesis only, no audio files).
   API: fxSnd(kind, a, b); fxSnd.hap(kind) haptics (iOS 17.4+ switch trick, Android vibrate); fxSnd.set(bool) sound+haptics switch. Kinds: tap, pop, ok, err, page, swipe, tick(speed,gain), del, win, step, hello, drop, unlock.
   Legacy alias: whoosh = del. Respects localStorage izo_snd==='0'. Key of the palette: A major pentatonic (E5 A5 B5 C#6 E6). */
(function(){
if(window.fxSnd&&window.fxSnd.v===2)return;
var AC=null,OUT=null,NB=null,lastK={},lastG=0,foot=0,MINGAP={tap:25,tick:16,step:110,page:60,swipe:60,pop:40,ok:60,err:120,del:80,win:200,hello:200,drop:120};
var ALIAS={whoosh:'del'};
var SND=null;
function on(){if(SND===null){try{SND=localStorage.getItem('izo_snd')!=='0'}catch(e){SND=true}}return SND}
/* haptics: one switch (izo_snd) controls sound and vibration. iOS has no navigator.vibrate: a hidden <input type=checkbox switch> inside a <label>
   gives a system haptic when the label is clicked inside a user gesture (iOS 17.4+). Android: navigator.vibrate, >= 10 ms (shorter is below the motor threshold). */
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
HK={tick:1,ok:1,err:1,del:1,win:1,swipe:1},HMS={tick:10,swipe:10,ok:15,del:25,err:[20,40,20],win:[15,50,15,50,25]},HGAP={tick:30},lastH={},hl=null,inHap=0;
function hap(k){
 try{
  if(!on()||!HK[k])return;var now=Date.now();if(now-(lastH[k]||0)<(HGAP[k]||60))return;lastH[k]=now;
  if(IOS){
   if(!hl&&document.body){hl=document.createElement('label');hl.setAttribute('aria-hidden','true');hl.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
    var i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;hl.appendChild(i);document.body.appendChild(hl)}
   if(hl){inHap=1;try{hl.click()}finally{inHap=0}}
  }else if(navigator.vibrate)navigator.vibrate(HMS[k])
 }catch(e){}}
function ctx(){
 if(AC)return AC;var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}   /* respects the silent switch, does not stop the user's music */
 try{AC=new C({latencyHint:'interactive'})}catch(e){try{AC=new C()}catch(e2){return null}}
 try{AC.onstatechange=function(){if(AC.state!=='running'&&!document.hidden&&on())lastG=0}}catch(e){}   /* interrupted (call/Siri): drop stale sounds until the next gesture resumes the context */
 /* master: gain -> soft limiter (tanh, no look-ahead latency) -> output; stacked events can never clip */
 var m=AC.createGain();m.gain.value=.9;var ws=AC.createWaveShaper(),n=1024,cv=new Float32Array(n),i;
 for(i=0;i<n;i++){var x=i/(n-1)*2-1;cv[i]=Math.tanh(x*1.6)/1.6}
 ws.curve=cv;ws.oversample='none';m.connect(ws);ws.connect(AC.destination);OUT=m;return AC}
function wake(c){if(c.state!=='running'){try{var p=c.resume();p&&p.catch&&p.catch(function(){})}catch(e){}}}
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
  if(HK[k])hap(k);
  var c=ctx();if(!c)return;
  if(k==='unlock'){if(c.state==='running')return;wake(c);try{var ub=c.createBuffer(1,1,22050),us=c.createBufferSource();us.buffer=ub;us.connect(c.destination);us.start(0)}catch(e){}return}
  var f=V[k];if(!f)return;
  var now=Date.now(),gap=MINGAP[k]||30;if(now-(lastK[k]||0)<gap)return;lastK[k]=now;
  if(c.state!=='running'){wake(c);if(now-lastG>400)return}   /* suspended and not caused by a fresh tap: skip stale sound instead of playing late */
  f(c.currentTime+.001,a,b)
 }catch(e){}}
fx.v=2;fx.kinds=Object.keys(V);fx.enabled=on;fx._ctx=function(){return AC};fx.hap=hap;
fx.set=function(v){SND=!!v;try{localStorage.setItem('izo_snd',v?'1':'0')}catch(e){}};
window.addEventListener('storage',function(e){if(e.key==='izo_snd'||e.key===null)SND=null});
window.addEventListener('pageshow',function(){if(AC&&on())wake(AC)});
window.fxSnd=fx;
['touchend','pointerup','click'].forEach(function(ev){document.addEventListener(ev,function(){if(inHap)return;lastG=Date.now();fx('unlock')},true)});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&AC&&on()&&AC.state!=='running')wake(AC)});
})();
