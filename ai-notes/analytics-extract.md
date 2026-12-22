# Витяг: розділ Аналітика (навігація і скрол)

```js
// перемикання вкладок Аналітики
function anaSw(m,t){var old=V.anaT||'z',kt=document.getElementById('an-tabs');
  if(t===old||anaBusy)return;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!kt||!m.animate||reduce){V.anaT=t;rAna(m);return}
  var dir=window.__wd||(ANA_IDS.indexOf(t)>ANA_IDS.indexOf(old)?1:-1),ob=kt.querySelector('.on'),oL=ob?ob.getBoundingClientRect().left:0,oOL=ob?ob.offsetLeft:0,oOW=ob?ob.offsetWidth:0,
    after=function(){var a=[].slice.call(m.children),i=a.indexOf(document.getElementById('an-tabs'));return i<0?[]:a.slice(i+1)};
  anaBusy=1;
  var olds=after(),ov=null;
  if(olds.length){var r0=olds[0].getBoundingClientRect(),mr=m.getBoundingClientRect();
    ov=document.createElement('div');ov.style.cssText='position:fixed;left:'+mr.left+'px;top:'+r0.top+'px;width:'+mr.width+'px;overflow:hidden;pointer-events:none;z-index:5;height:'+Math.max(0,window.innerHeight-r0.top)+'px';
    olds.forEach(function(n){var c=n.cloneNode(true);c.removeAttribute('id');[].forEach.call(c.querySelectorAll('[id]'),function(e){e.removeAttribute('id')});c.style.marginTop=(n.getBoundingClientRect().top-r0.top-(c===null?0:0))+'px';c.style.position='absolute';c.style.left='0';c.style.right='0';c.style.top=(n.getBoundingClientRect().top-r0.top)+'px';c.style.margin='0';ov.appendChild(c)});
    document.body.appendChild(ov)}
  V.anaT=t;rAna(m);anaBusy=0;
  if(ov)ov.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-dir*18)+'px)'}],{duration:420,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'}).onfinish=function(){ov.remove()};
  after().forEach(function(n){n.animate([{opacity:0,transform:'translateX('+(dir*18)+'px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.25,.1,.25,1)'})});
  var nb=document.querySelector('#an-tabs .on');if(nb&&ob)kPillGo(nb.parentNode,nb,oOL,oOW)}

// прокручування рядка вкладок до активної
window.ktNear=function(bar,b){var l=b.offsetLeft,r=l+b.offsetWidth,v=bar.clientWidth,sc=bar.scrollLeft,pd=14,mx=Math.max(0,bar.scrollWidth-v);var t=sc;if(l-pd<sc)t=l-pd;else if(r+pd>sc+v)t=r+pd-v;if(b===bar.querySelector("button"))t=0;if(b===bar.querySelector("button:last-child"))t=mx;return Math.max(0,Math.min(mx,t))};
```

Загальний свайп між розділами/вкладками дивись у `js-extract.md`.
