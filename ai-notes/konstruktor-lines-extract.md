# Витяг коду Конструктора: ендови (сині лінії) і гребені/розводіл (рожеві/червоні)

Функції і коментарі чеською. Це лише розрахунок і малювання цих ліній. Цін немає.

## Розрахунок: хто куди стікає, гребені (ridgeDiag, freeRidge) — рядки 505–580
```js
  list.forEach(function(d,k){var c=ix(d.i,d.j);if(roof[c]&&dist[c]<0){own[c]=k;dist[c]=0;q[tl++]=c}});
  while(h<tl){var c=q[h++],ci=c%GW,cj=(c/GW)|0;
    for(var n=0;n<8;n++){var dx=NB[n][0],dy=NB[n][1];if(!canMove(ci,cj,dx,dy))continue;var nk=ix(ci+dx,cj+dy);
      if(dist[nk]<0){dist[nk]=dist[c]+1;own[nk]=own[c];q[tl++]=nk}
      else if(dist[nk]===dist[c]+1&&own[nk]!==own[c]){
        /* stejně daleko od dvou vpustí: hřeben vede ke vpusti, která je opravdu blíž (rovný hřeben místo šikmého) */
        var ni=nk%GW,nj=(nk/GW)|0,o1=list[own[c]],o2=list[own[nk]];
        if(Math.hypot(ni-o1.i,nj-o1.j)<Math.hypot(ni-o2.i,nj-o2.j)-1e-9)own[nk]=own[c]}}}
  return {own:own,dist:dist}}
/* vzdálenost k vpusti se měří po střeše (kolem výřezů), tloušťka roste 30 mm na metr */
function rdiag(A,i,j){var c=ix(i,j);return A.rdx[c]?[A.rdx[c],A.rdy[c]]:null}
function ridgeDiag(A){
  var N=GW*GH,rx=new Int8Array(N),ry=new Int8Array(N),part=[];
  function fr(i,j,o){return i>=0&&j>=0&&i<GW&&j<GH&&A.own[ix(i,j)]>=0&&A.own[ix(i,j)]!==o}
  for(var j=0;j<GH;j++)for(var i=0;i<GW;i++){var c=ix(i,j);if(!A.cut[c])continue;var o=A.own[c];
    var sx=fr(i+1,j,o)?1:fr(i-1,j,o)?-1:0,sy=fr(i,j+1,o)?1:fr(i,j-1,o)?-1:0;
    if(sx&&sy){rx[c]=sx;ry[c]=sy}else if(sx||sy)part.push([i,j,sx,sy])}
  for(var it=0;it<8;it++){var ch=false;
    part.forEach(function(q){var c=ix(q[0],q[1]);if(rx[c])return;var i=q[0],j=q[1],f=q[2]||q[3];
      var up=[[1,-1],[-1,1]],dn=[[-1,-1],[1,1]],ori=0;
      function has(d){var ni=i+d[0],nj=j+d[1];return ni>=0&&nj>=0&&ni<GW&&nj<GH&&rx[ix(ni,nj)]&&ry[ix(ni,nj)]*rx[ix(ni,nj)]===(d[0]*d[1]>0?-1:1)*1&&true}
      /* sousední úhlopříčné pole ve směru '/' má rx*ry>0 stejně jako naše úhlopříčka */
      var slash=up.some(function(d){var ni=i+d[0],nj=j+d[1];return ni>=0&&nj>=0&&ni<GW&&nj<GH&&rx[ix(ni,nj)]*ry[ix(ni,nj)]>0}),
          back=dn.some(function(d){var ni=i+d[0],nj=j+d[1];return ni>=0&&nj>=0&&ni<GW&&nj<GH&&rx[ix(ni,nj)]*ry[ix(ni,nj)]<0});
      if(slash){rx[c]=f;ry[c]=f;ch=true}else if(back){rx[c]=f;ry[c]=-f;ch=true}});
    if(!ch)break}
  A.rdx=rx;A.rdy=ry}
/* volná střecha: vzdálenost po střeše = Čebyševova vzdálenost; pak je rozvodí souvislá lomená čára */
function freeRidge(A){
  A.rect=false;var D=drains;if(D.length<2)return;
  var bad=0,tot=0;
  for(var c=0;c<GW*GH;c++){if(!roof[c])continue;tot++;var i=c%GW,j=(c/GW)|0,b=1e9;
    for(var k=0;k<D.length;k++){var d=Math.max(Math.abs(i-D[k].i),Math.abs(j-D[k].j));if(d<b)b=d}
    if(A.dist[c]!==b)bad++}
  if(bad>Math.max(0,tot*.04))return
  A.rect=true;var N=GW*GH,cut=new Uint8Array(N),rx=new Int8Array(N),ry=new Int8Array(N),n=4;
  function own(x,y){var b=-1,bd=1e9,be=1e9;for(var k=0;k<D.length;k++){var ax=Math.abs(x-D[k].i-.5),ay=Math.abs(y-D[k].j-.5),d=Math.max(ax,ay),e=ax*ax+ay*ay;if(d<bd-1e-9||(Math.abs(d-bd)<=1e-9&&e<be-1e-9)){bd=d;be=e;b=k}}return b}
  for(var j2=0;j2<GH;j2++)for(var i2=0;i2<GW;i2++){var c2=ix(i2,j2);if(!roof[c2]||A.dist[c2]<=0)continue;
    var g=[],multi=false,o0=-2;
    for(var sy=0;sy<n;sy++){g.push([]);for(var sx=0;sx<n;sx++){var o=own(i2+(sx+.5)/n,j2+(sy+.5)/n);g[sy].push(o);if(o0===-2)o0=o;else if(o!==o0)multi=true}}
    if(!multi)continue;cut[c2]=1;
    var xc=0,yc=0,fs=[];
    for(var y3=0;y3<n;y3++){var f=-1;for(var x3=1;x3<n;x3++)if(g[y3][x3]!==g[y3][0]){f=x3;break}fs.push(f);if(f>=0)xc++}
    for(var x4=0;x4<n;x4++)for(var y4=1;y4<n;y4++)if(g[y4][x4]!==g[0][x4]){yc++;break}
    var sh=0;for(var q=1;q<n;q++)if(fs[q]>=0&&fs[q-1]>=0)sh+=fs[q]-fs[q-1];
    if(xc&&yc&&sh!==0){rx[c2]=1;ry[c2]=sh<0?1:-1}}
  A.cut=cut;A.rdx=rx;A.rdy=ry}
/* izolované části střechy bez vpusti (po výřezu, přístavbě…) dostanou vpust automaticky, aby nevznikla kaluž */
function fixIslands(){
  var before=0,k;for(k=0;k<drains.length;k++)if(drains[k].auto)before++;
  drains=drains.filter(function(d){return !d.auto});
  if(!drains.length)return 0;
  var B=bfs(drains),N=GW*GH,seen=new Uint8Array(N),added=0;
  for(var c=0;c<N;c++){if(!roof[c]||B.dist[c]>=0||seen[c])continue;
    var st=[c],comp=[],sx=0,sy=0;seen[c]=1;
    while(st.length){var q=st.pop(),qi=q%GW,qj=(q/GW)|0;comp.push([qi,qj]);sx+=qi;sy+=qj;
      for(var n=0;n<8;n++){var dx=NB[n][0],dy=NB[n][1];if(!canMove(qi,qj,dx,dy))continue;var nk=ix(qi+dx,qj+dy);if(!seen[nk]&&B.dist[nk]<0){seen[nk]=1;st.push(nk)}}}
    var mx=sx/comp.length,my=sy/comp.length,bc=comp[0],bd=1e9;
    comp.forEach(function(p){var d=Math.hypot(p[0]-mx,p[1]-my);if(d<bd){bd=d;bc=p}});
    drains.push({i:bc[0],j:bc[1],auto:true});added++}
  if(added>before&&typeof toast==='function')toast(Lg('Na oddělené části střechy přidána vpust ('+added+').','На відокремленій ділянці даху додано воронку ('+added+').'));
  return added}
function analyse(){
  if(an)return an;fixIslands();var B=bfs(drains),own=B.own,dist=B.dist,N=GW*GH,flow=new Int32Array(N).fill(-1),flow2=new Int32Array(N).fill(-1),cut=new Uint8Array(N),ponds=[],minSlope=99,area=0;
  for(var c=0;c<N;c++){if(!roof[c])continue;area++;if(dist[c]===0)continue;
    if(dist[c]<0){ponds.push(c);continue}
    var ci=c%GW,cj=(c/GW)|0,best=-1,bs=0;
    for(var n=0;n<8;n++){var dx=NB[n][0],dy=NB[n][1];if(!canMove(ci,cj,dx,dy))continue;var nk=ix(ci+dx,cj+dy);
      if(dist[nk]<0)continue;var dk=dist[c]-dist[nk];if(dk<=0)continue;var sl=dk/((dx&&dy)?1.4142:1);if(sl>bs){bs=sl;best=nk}}
    if(best<0){ponds.push(c);continue}
    flow[c]=best;minSlope=Math.min(minSlope,SL*bs);
    for(var m=0;m<8;m++){var ex=NB[m][0],ey=NB[m][1];if(!canMove(ci,cj,ex,ey))continue;var mk=ix(ci+ex,cj+ey);
      if(dist[mk]===dist[c]-1&&own[mk]!==own[best]&&1/((ex&&ey)?1.4142:1)>=bs-1e-9){cut[c]=1;if(flow2[c]<0)flow2[c]=mk}}}
  var mk=0;for(var c2=0;c2<N;c2++)if(dist[c2]>mk)mk=dist[c2];maxTot=20+RISE*mk;
  an={own:own,dist:dist,flow:flow,flow2:flow2,cut:cut,ponds:ponds,minSlope:minSlope,bb:bbox()};ridgeDiag(an);freeRidge(an);return an}
function autoDrains(){
```

## Малювання: ендови (сині) і гребені (рожеві) — рядки 925–1000
```js
  ctx.restore();
  // úžlabí
  ctx.save();if(CRV.length)crvClipLines();
  ctx.lineWidth=2.5;ctx.strokeStyle='#1f4fd8';ctx.setLineDash([9,4,2,4]);ctx.beginPath();
  for(var j3=j0;j3<=j1;j3++)for(var i3=i0;i3<=i1;i3++){var o=A.own[ix(i3,j3)];if(o<0)continue;var dx=i3-drains[o].i,dy=j3-drains[o].j;
    if(dx!==0&&Math.abs(dx)===Math.abs(dy)&&A.dist[ix(i3,j3)]===Math.abs(dx)){var X=ox+i3*s,Y=oy+j3*s;if(dx*dy>0){ctx.moveTo(X,Y);ctx.lineTo(X+s,Y+s)}else{ctx.moveTo(X+s,Y);ctx.lineTo(X,Y+s)}}}
  /* úžlabí musí dojít až k rozvodí: prodloužení po úhlopříčce, dokud není jiná vpust blíž */
  drains.forEach(function(d,o){[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(v){var k=0;
    while(true){var ci=d.i+v[0]*(k+1),cj=d.j+v[1]*(k+1);if(ci<0||cj<0||ci>=GW||cj>=GH)break;var c=ix(ci,cj);if(!roof[c]||A.own[c]!==o||A.dist[c]!==k+1)break;k++}
    if(k<1)return;var t=k+.5,x0=d.i+.5+v[0]*t,y0=d.j+.5+v[1]*t,te=t;
    for(var st=.05;st<=1.0001;st+=.05){var tt=t+st,px=d.i+.5+v[0]*tt,py=d.j+.5+v[1]*tt;if(!inRoof(Math.floor(px),Math.floor(py)))break;
      var closer=false;for(var q=0;q<drains.length;q++){if(q===o)continue;var qx=Math.abs(px-drains[q].i-.5),qy=Math.abs(py-drains[q].j-.5),qd=Math.max(qx,qy);if(qd<tt-1e-6||(qd<=tt+1e-6&&qx*qx+qy*qy<=2*tt*tt+1e-6)){closer=true;break}}
      if(closer)break;te=tt}
    if(te>t+1e-6){ctx.moveTo(ox+x0*s,oy+y0*s);ctx.lineTo(ox+(d.i+.5+v[0]*te)*s,oy+(d.j+.5+v[1]*te)*s)}})});
  ctx.stroke();ctx.restore();
  // rozvodí
  ctx.save();if(CRV.length)crvClipLines();
  ctx.strokeStyle='#d11fa0';ctx.setLineDash([10,4]);ctx.beginPath();
  rsegs=[];
  if(A.rect&&drains.length>1){
    /* souvislé rozvodí: body stejně daleko (Čebyševova vzdálenost) od dvou vpustí */
    var dc=drains.map(function(d){return [d.i+.5,d.j+.5]}),K=dc.length,hs=(i1-i0+1)*(j1-j0+1)>3000?1:.5;
    function dk(k,x,y){return Math.max(Math.abs(x-dc[k][0]),Math.abs(y-dc[k][1]))}
    function ow(x,y){var b=0,bd=1e9,be=1e9;for(var k=0;k<K;k++){var d=dk(k,x,y),e=Math.pow(x-dc[k][0],2)+Math.pow(y-dc[k][1],2);if(d<bd-1e-9||(Math.abs(d-bd)<=1e-9&&e<be-1e-9)){bd=d;be=e;b=k}}return b}
    function cross(x1,y1,x2,y2,o1,o2){var f1=dk(o1,x1,y1)-dk(o2,x1,y1),f2=dk(o1,x2,y2)-dk(o2,x2,y2),t=f1===f2?.5:f1/(f1-f2);t=Math.max(0,Math.min(1,t));return [x1+(x2-x1)*t,y1+(y2-y1)*t]}
    ctx.setLineDash([]);ctx.lineWidth=3;
    var nx2=Math.round((i1-i0+1)/hs),ny2=Math.round((j1-j0+1)/hs),V=[];
    for(var vy=0;vy<=ny2;vy++){V.push([]);for(var vx=0;vx<=nx2;vx++)V[vy].push(ow(i0+vx*hs,j0+vy*hs))}
    function P(x,y){return [ox+x*s,oy+y*s]}
    var SEGS=null;function mv(x,y){if(SEGS)SEGS.push([x,y]);else ctx.moveTo(x,y)}function ln(x,y){if(SEGS)SEGS.push([x,y,1]);else ctx.lineTo(x,y)}
    function quad(xa,ya,xb,yb,c00,c10,c01,c11){
      if(c00===c10&&c00===c01&&c00===c11)return;
      var pts=[];
      if(c00!==c10)pts.push(cross(xa,ya,xb,ya,c00,c10));
      if(c10!==c11)pts.push(cross(xb,ya,xb,yb,c10,c11));
      if(c01!==c11)pts.push(cross(xa,yb,xb,yb,c01,c11));
      if(c00!==c01)pts.push(cross(xa,ya,xa,yb,c00,c01));
      if(pts.length===2){var rmx=(pts[0][0]+pts[1][0])/2,rmy=(pts[0][1]+pts[1][1])/2,rvt=Math.abs(pts[1][0]-pts[0][0])<=Math.abs(pts[1][1]-pts[0][1]),ro=ow(rmx,rmy),rdx=Math.abs(rmx-dc[ro][0]),rdy=Math.abs(rmy-dc[ro][1]);
        /* hřeben končí tam, kde se setkávají úžlabí: dál už jen pole s dalšími vrstvami */
        var oa=-1,ob=-1;[c00,c10,c01,c11].forEach(function(o){if(o<0)return;if(oa<0)oa=o;else if(o!==oa&&ob<0)ob=o});
        /* rozvodí podle Čebyševa: svislé/vodorovné úseky jen tam, kde obě vpusti leží ve stejném sektoru;
           šikmý úsek (45°, rovnoběžný s úžlabím) tam, kde jedna je v sektoru vodorovném a druhá ve svislém;
           za stykem dvou úžlabí (obě v „cizím“ sektoru) hřeben nekončí čárou, ale pole vrstev */
        function sct(o2){var qx=Math.abs(rmx-dc[o2][0]),qy=Math.abs(rmy-dc[o2][1]);return qx>qy+.01?'h':qy>qx+.01?'v':'e'}
        if(oa>=0&&ob>=0){var sa=sct(oa),sb=sct(ob);
          if(sa!=='e'&&sb!=='e'&&sa===sb&&(rvt?sa==='v':sa==='h'))return}
        else if(rvt?rdx<rdy-.01:rdy<rdx-.01)return;
        var A1=P(pts[0][0],pts[0][1]),A2=P(pts[1][0],pts[1][1]);mv(A1[0],A1[1]);ln(A2[0],A2[1])}
      else if(pts.length>2){var mx=0,my=0;pts.forEach(function(q){mx+=q[0];my+=q[1]});mx/=pts.length;my/=pts.length;var M=P(mx,my);pts.forEach(function(q){var B1=P(q[0],q[1]);mv(M[0],M[1]);ln(B1[0],B1[1])})}}
    for(var qy=0;qy<ny2;qy++)for(var qx=0;qx<nx2;qx++){var xa=i0+qx*hs,ya=j0+qy*hs,xb=xa+hs,yb=ya+hs;
      if(!inRoof(Math.floor(xa+hs/2),Math.floor(ya+hs/2)))continue;
      quad(xa,ya,xb,yb,V[qy][qx],V[qy][qx+1],V[qy+1][qx],V[qy+1][qx+1])}
    /* rozvodí pokračuje i přes pásy s desetinami až k vnější hraně */
    function qrect(x0,y0,x1,y1){var nxq=Math.max(1,Math.round((x1-x0)/hs)),nyq=Math.max(1,Math.round((y1-y0)/hs)),gx=(x1-x0)/nxq,gy=(y1-y0)/nyq;
      for(var yy=0;yy<nyq;yy++)for(var xx=0;xx<nxq;xx++){var xa2=x0+xx*gx,ya2=y0+yy*gy,xb2=xa2+gx,yb2=ya2+gy;
        quad(xa2,ya2,xb2,yb2,ow(xa2,ya2),ow(xb2,ya2),ow(xa2,yb2),ow(xb2,yb2))}}
    SEGS=[];rsegs=SEGS;
    OFF.forEach(function(f){var w=f.f/10,vt=f.o==='v',t0=f.n>0?f.line:f.line-w,t1=t0+w;
      var ci=vt?(f.n>0?f.line-1:f.line):0;
      if(vt)qrect(t0,f.a,t1,f.b+1);else qrect(f.a,t0,f.b+1,t1)});
    OFF.forEach(function(v){if(v.o!=='v')return;OFF.forEach(function(g){if(g.o!=='h')return;
      if(!(v.a===g.line||v.b+1===g.line)||!(g.a===v.line||g.b+1===v.line))return;
      var xs=v.n>0?v.line:v.line-v.f/10,ys=g.n>0?g.line:g.line-g.f/10;qrect(xs,ys,xs+v.f/10,ys+g.f/10)})});
    SEGS=null;
    ctx.lineJoin='round';ctx.lineCap='round'
  }else{
  /* hřeben končí tam, kde se setkávají úžlabí (modré čáry): za tímto místem už jen pole s dalšími vrstvami */
  function rOk(i,j,vert){var o=A.own[ix(i,j)];if(o<0||!drains[o])return true;var dx=Math.abs(i-drains[o].i),dy=Math.abs(j-drains[o].j);return vert?dx>=dy:dy>=dx}
  for(var j4=j0;j4<=j1;j4++)for(var i4=i0;i4<=i1;i4++){var a4=A.own[ix(i4,j4)];if(a4<0)continue;
    var r=i4+1<GW?A.own[ix(i4+1,j4)]:-1,d4=j4+1<GH?A.own[ix(i4,j4+1)]:-1;
    var ca=A.cut[ix(i4,j4)]===1,rdg=ca?rdiag(A,i4,j4):null;
    if(rdg){var X4=ox+i4*s,Y4=oy+j4*s;if(rdg[0]*rdg[1]>0){ctx.moveTo(X4+s,Y4);ctx.lineTo(X4,Y4+s)}else{ctx.moveTo(X4,Y4);ctx.lineTo(X4+s,Y4+s)}continue}
    if(r>=0&&r!==a4&&rOk(i4,j4,1)&&rOk(i4+1,j4,1)){var cr=A.cut[ix(i4+1,j4)]===1;if(cr&&rdiag(A,i4+1,j4))cr=-1;if(cr!==-1){var xr=ox+(i4+1)*s-(ca&&!cr?s/2:0)+(cr&&!ca?s/2:0);ctx.moveTo(xr,oy+j4*s);ctx.lineTo(xr,oy+(j4+1)*s)}}
    if(d4>=0&&d4!==a4&&rOk(i4,j4,0)&&rOk(i4,j4+1,0)){var cd=A.cut[ix(i4,j4+1)]===1;if(cd&&rdiag(A,i4,j4+1))cd=-1;if(cd!==-1){var yd=oy+(j4+1)*s-(ca&&!cd?s/2:0)+(cd&&!ca?s/2:0);ctx.moveTo(ox+i4*s,yd);ctx.lineTo(ox+(i4+1)*s,yd)}}}
  }
  ctx.stroke();ctx.setLineDash([]);ctx.restore();crvOff(cl);
```

