/* Нижня капсула: п'ять постійних розділів, однакова на всіх сторінках застосунку.
   Dock.nav({at, id, cur, here}): малює капсулу в елементі at; cur: активний розділ; here(ключ) повертає true,
   якщо сторінка сама відкрила розділ (Офіс, Архів і Фірми живуть в одному kancelar.html).
   Dock.set(ключ) позначає активний розділ. Dock.tab(вкладка, сторінка): відкрити вкладку Офісу з іншої сторінки.
   Dock.open(адреса): перейти в інший розділ так само, як капсулою.
   Dock.row(кнопки) складає рядок кнопок самої сторінки (інструмент, «Дії») над капсулою. */
(function(g){
var IC={of:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  kon:'<path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/>',
  req:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  arch:'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
  fir:'<path d="M4 21V5l9-2v18M13 9h7v12M4 21h17M8 8h2M8 12h2M8 16h2M16 13h1M16 17h1"/>'},
 T={uk:{of:'Офіс',kon:'Конструктор',req:'Запити',arch:'Архів',fir:'Фірми',nav:'Розділи'},
  cs:{of:'Kancelář',kon:'Konstruktér',req:'Poptávky',arch:'Archiv',fir:'Firmy',nav:'Sekce'},
  en:{of:'Office',kon:'Constructor',req:'Enquiries',arch:'Archive',fir:'Companies',nav:'Sections'}},
 URL={of:'kancelar.html',arch:'kancelar.html',fir:'kancelar.html',kon:'konstruktor.html?app=1',req:'vidhuky.html'},
 TAB={of:'kalk',arch:'arch',fir:'fir'},KEYS=['of','kon','req','arch','fir'],box=null,cur='',here=null;
function ss(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
function lang(){var l='';try{l=localStorage.getItem('lang')}catch(e){}return l==='cz'||l==='cs'?'cs':l==='en'?'en':'uk'}
function paint(){if(!box)return;var t=T[lang()];box.setAttribute('aria-label',t.nav);
  [].forEach.call(box.children,function(b){var k=b.getAttribute('data-n'),on=k===cur;b.lastChild.textContent=t[k];
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
/* між розділами йдемо заміною запису в історії: «назад» з будь-якого розділу веде на головну */
function open(u){var home=/(^|\/)app\.html$/.test(location.pathname);
  if(home){location.href=u;return}
  var f=function(){ss('izo_lat','1');location.replace(u)};
  if(g.RowSwipe&&g.RowSwipe.nav)g.RowSwipe.nav(f);else f()}
function tab(t,page){ss('izo_tab',t);ss('izo_as',page==null?'l':page);open(URL.of)}
function go(k){try{g.fxSnd&&g.fxSnd('tap')}catch(e){}if(here&&here(k))return;if(TAB[k])tab(TAB[k]);else if(k!==cur)open(URL[k])}
function nav(o){box=document.createElement('nav');box.className='dockrow';if(o.id)box.id=o.id;cur=o.cur||'';here=o.here;
  box.innerHTML=KEYS.map(function(k){return '<button type="button" class="nv" data-n="'+k+'"><i><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg></i><span></span></button>'}).join('');
  box.onclick=function(e){var b=e.target.closest('.nv');if(b)go(b.getAttribute('data-n'))};
  o.at.appendChild(box);paint();
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});return box}
function row(at,L,id){var r=document.createElement('div');r.className='ctxr';if(id)r.id=id;L.forEach(function(b){r.appendChild(b)});at.appendChild(r);return r}
g.Dock={nav:nav,row:row,tab:tab,open:open,set:function(k){cur=k;paint()},mark:function(k,on){var b=box&&box.querySelector('[data-n='+k+']');if(b)b.classList.toggle('al',!!on)}};
})(window);