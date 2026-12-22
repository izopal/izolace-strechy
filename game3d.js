import*as T from './vendor/three.module.js';
/* 3D scene for the "Hra" tool. Plan coords: x east, y south (metres). Three: X=x, Y=up, Z=y. */
export function create(canvas){
  var R=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  var lost=false;canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true},false);
  var scene=new T.Scene();scene.background=new T.Color(0x0b2a3a);scene.fog=new T.Fog(0x12483a,22,95);
  var cam=new T.PerspectiveCamera(50,1,.2,200);
  // lights
  scene.add(new T.HemisphereLight(0xcfeede,0x06201a,.55));
  var sun=new T.DirectionalLight(0xfff0d2,1.9);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var sc=sun.shadow.camera;sc.left=-5;sc.right=5;sc.top=5;sc.bottom=-5;sc.near=1;sc.far=30;sun.shadow.bias=-.0004;sun.shadow.radius=3;scene.add(sun);scene.add(sun.target);
  var rim=new T.DirectionalLight(0x6cffd0,1.1);rim.position.set(6,5,-8);scene.add(rim);
  // ground
  var gtex=(function(){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),r=g.createRadialGradient(128,128,10,128,128,128);r.addColorStop(0,'#1d6a4c');r.addColorStop(1,'#07241a');g.fillStyle=r;g.fillRect(0,0,256,256);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  var ground=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({map:gtex,roughness:.95,metalness:0}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  var grid1=new T.GridHelper(120,120,0x7fe8c0,0x7fe8c0);grid1.material.transparent=true;grid1.material.opacity=.07;grid1.position.y=.01;scene.add(grid1);
  var grid5=new T.GridHelper(120,24,0xbff5df,0xbff5df);grid5.material.transparent=true;grid5.material.opacity=.2;grid5.position.y=.012;scene.add(grid5);
  // materials
  function M(c,r,e){return new T.MeshStandardMaterial({color:c,roughness:r==null?.55:r,metalness:.02,emissive:e||0x000000,emissiveIntensity:e?.5:0})}
  var mG=M(0x2fae6a,.5,0x04301a),mGd=M(0x1f7a4b,.55,0x03200f),mW=M(0xf4f1e4,.35),mK=M(0x15201b,.4),mPink=M(0xff9a90,.6),mA=M(0xffb347,.4,0x5a3000),mEyeW=M(0xffffff,.2);
  var bull=new T.Group();scene.add(bull);var body=new T.Group();bull.add(body);
  function E(geo,mat,sx,sy,sz,x,y,z,par){var m=new T.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=true;(par||body).add(m);return m}
  var SP=new T.SphereGeometry(1,28,20);
  E(SP,mG,.34,.24,.23,-.02,.5,0);E(SP,mG,.25,.235,.23,.2,.54,0);E(SP,mG,.23,.21,.21,-.25,.5,0);E(SP,mG,.16,.13,.15,.1,.76,0);
  var head=new T.Group();head.position.set(.46,.6,0);body.add(head);
  E(SP,mG,.17,.135,.125,0,0,0,head);E(SP,mPink,.095,.08,.085,.16,-.05,0,head);
  E(SP,mK,.014,.014,.014,.235,-.025,.03,head);E(SP,mK,.014,.014,.014,.235,-.025,-.03,head);
  var eyes=[];[1,-1].forEach(function(sg){var ew=E(SP,mEyeW,.04,.04,.04,.1,.05,sg*.095,head),ep=E(SP,mK,.022,.022,.022,.135,.05,sg*.1,head);eyes.push(ep);
    E(SP,mGd,.03,.06,.05,-.04,.07,sg*.17,head);
    var cur=new T.CatmullRomCurve3([new T.Vector3(0,.07,sg*.1),new T.Vector3(-.02,.11,sg*.2),new T.Vector3(.0,.2,sg*.27),new T.Vector3(.09,.32,sg*.26)]);var h=new T.Mesh(new T.TubeGeometry(cur,18,.036,10),mW);h.castShadow=true;head.add(h);
    var tip=new T.Mesh(new T.SphereGeometry(.036,10,8),mW);tip.position.copy(cur.getPoint(1));head.add(tip)});
  var hat=new T.Mesh(new T.SphereGeometry(.13,24,14,0,Math.PI*2,0,Math.PI/2),mA);hat.position.set(-.03,.1,0);hat.castShadow=true;head.add(hat);
  var brim=new T.Mesh(new T.CylinderGeometry(.16,.16,.02,28),mA);brim.position.set(-.01,.095,0);brim.scale.set(1.1,1,1);head.add(brim);
  var ridge=new T.Mesh(new T.BoxGeometry(.2,.03,.035),mA);ridge.position.set(-.03,.225,0);head.add(ridge);
  var neck=E(SP,mG,.14,.15,.15,.32,.58,0);
  var CAP=function(r,l){return new T.CapsuleGeometry(r,l,6,12)};
  var legs=[];[[.2,.13,0],[.2,-.13,Math.PI],[-.22,.13,Math.PI],[-.22,-.13,0]].forEach(function(L){var hip=new T.Group();hip.position.set(L[0],.4,L[1]);body.add(hip);var up=new T.Mesh(CAP(.075,.12),mGd);up.position.y=-.12;up.castShadow=true;hip.add(up);var knee=new T.Group();knee.position.y=-.24;hip.add(knee);var lo=new T.Mesh(CAP(.058,.12),mGd);lo.position.y=-.11;lo.castShadow=true;knee.add(lo);var hoof=new T.Mesh(SP,mK);hoof.scale.set(.07,.045,.06);hoof.position.set(.012,-.23,0);hoof.castShadow=true;knee.add(hoof);legs.push({hip:hip,knee:knee,off:L[2]})});
  var tail=new T.Group();tail.position.set(-.44,.58,0);body.add(tail);var t1=new T.Mesh(CAP(.025,.1),mGd);t1.rotation.z=Math.PI/2+.5;t1.position.set(-.05,-.02,0);tail.add(t1);var t2=new T.Group();t2.position.set(-.1,-.07,0);tail.add(t2);var t2m=new T.Mesh(CAP(.022,.1),mGd);t2m.position.y=-.08;t2.add(t2m);var tuft=new T.Mesh(SP,mA);tuft.scale.set(.05,.07,.05);tuft.position.y=-.2;t2.add(tuft);
  bull.scale.setScalar(2.1);
  // sprites: flames, dust
  function glowTex(c0,c1){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c0);r.addColorStop(.45,c1);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
  var ftex=glowTex('rgba(255,236,160,1)','rgba(255,130,30,.7)'),dtex=glowTex('rgba(235,246,238,.8)','rgba(235,246,238,.3)');
  var fl=[],dust=[];for(var i=0;i<14;i++){var s=new T.Sprite(new T.SpriteMaterial({map:ftex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.visible=false;scene.add(s);fl.push(s)}
  for(i=0;i<10;i++){var d=new T.Sprite(new T.SpriteMaterial({map:dtex,transparent:true,depthWrite:false}));d.visible=false;scene.add(d);dust.push(d)}
  // path / poles / roof
  var pathG=new T.Group();scene.add(pathG);var mPath=new T.MeshBasicMaterial({color:0xffc15a}),mGlow=new T.MeshBasicMaterial({color:0xff9a1f,transparent:true,opacity:.28,depthWrite:false});
  var BOX=new T.BoxGeometry(1,1,1);
  function seg(a,b,par){var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.02)return;var m=new T.Mesh(BOX,mPath);m.scale.set(L,.03,.16);m.position.set((a[0]+b[0])/2,.03,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(dz,dx);par.add(m);var g=new T.Mesh(BOX,mGlow);g.scale.set(L,.02,.55);g.position.copy(m.position);g.position.y=.02;g.rotation.y=m.rotation.y;par.add(g)}
  var polesG=new T.Group();scene.add(polesG);var roofG=new T.Group();scene.add(roofG);
  var cache='';var live=new T.Group();scene.add(live);var ring=new T.Mesh(new T.TorusGeometry(.6,.05,8,40),new T.MeshBasicMaterial({color:0xffb84d}));ring.rotation.x=Math.PI/2;ring.position.y=.04;scene.add(ring);
  function disposeG(g){while(g.children.length){var c=g.children.pop();if(c.geometry&&c.geometry!==BOX&&c.geometry!==SP)c.geometry.dispose&&c.geometry.dispose()}}
  var PM=new T.SphereGeometry(.14,16,12),PC=new T.CylinderGeometry(.025,.025,1,6);
  function rebuild(S){var P=S.pts,key=P.length+'|'+S.done+'|'+P.map(function(q){return q[0].toFixed(2)+','+q[1].toFixed(2)}).join(';');if(key===cache)return;cache=key;disposeG(pathG);disposeG(polesG);disposeG(roofG);
    var n=P.length;for(var i=0;i<n-1+(S.done?1:0);i++)seg(P[i],P[(i+1)%n],pathG);
    P.forEach(function(q,i){var h=i?1.2:1.7,col=i?0xeef6ef:0xffb84d;var c=new T.Mesh(PC,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));c.scale.set(1,h,1);c.position.set(q[0],h/2,q[1]);polesG.add(c);var b=new T.Mesh(PM,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,roughness:.3}));b.position.set(q[0],h,q[1]);b.scale.setScalar(i?1:1.3);b.castShadow=true;polesG.add(b)});
    if(S.done&&n>2){var sh=new T.Shape();P.forEach(function(q,i){i?sh.lineTo(q[0],-q[1]):sh.moveTo(q[0],-q[1])});sh.closePath();
      var fg=new T.ShapeGeometry(sh);fg.rotateX(-Math.PI/2);var f=new T.Mesh(fg,new T.MeshStandardMaterial({color:0x2fd07a,roughness:.7,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));f.position.y=.02;f.receiveShadow=true;roofG.add(f);
      var eg=new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});eg.rotateX(-Math.PI/2);var w=new T.Mesh(eg,new T.MeshStandardMaterial({color:0xffb84d,roughness:.5,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));roofG.add(w);
      var ed=new T.LineSegments(new T.EdgesGeometry(eg,20),new T.LineBasicMaterial({color:0xffe2a8}));roofG.add(ed)}}
  var cur=new T.Mesh(BOX,mPath),curG=new T.Mesh(BOX,mGlow);scene.add(cur);scene.add(curG);
  var W0=0,H0=0,rcache=0;
  function resize(w,h,dpr){W0=w;H0=h;R.setPixelRatio(Math.min(dpr||1,2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  var ok=true;
  function render(S){if(lost)return false;if(S.W!==W0||S.H!==H0||S.dpr!==rcache){rcache=S.dpr;resize(S.W,S.H,S.dpr)}
    cam.fov=2*Math.atan(S.H/(2*S.F))*180/Math.PI;cam.setViewOffset(S.W,S.H,0,S.H/2-S.oy,S.W,S.H);cam.position.set(S.C[0],S.C[2],S.C[1]);cam.lookAt(S.C[0]+S.fw[0],S.C[2]+S.fw[2],S.C[1]+S.fw[1]);cam.updateProjectionMatrix();
    rebuild(S);
    // current (live) segment
    var P=S.pts,last=P[P.length-1];if(!S.done&&last){var a=last,b=S.hero,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);cur.visible=curG.visible=L>.02;if(L>.02){cur.scale.set(L,.03,.16);cur.position.set((a[0]+b[0])/2,.03,(a[1]+b[1])/2);cur.rotation.y=-Math.atan2(dz,dx);curG.scale.set(L,.02,.55);curG.position.set(cur.position.x,.02,cur.position.z);curG.rotation.y=cur.rotation.y}}else cur.visible=curG.visible=false;
    ring.position.x=P[0][0];ring.position.z=P[0][1];var pr=1+.12*Math.sin(S.t*4);ring.scale.set(pr,pr,pr);
    // bull
    var t=S.t,mv=S.mv,ph=S.ph,jump=S.jump;bull.scale.setScalar(S.done?1.5:2.1);bull.position.set(S.hero[0],jump*2.1,S.hero[1]);bull.rotation.y=-S.yaw;
    var bob=Math.abs(Math.sin(ph))*.03*mv+Math.sin(t*2.2)*.007*(1-mv);body.position.y=bob;body.rotation.z=Math.sin(ph)*.03*mv;body.rotation.x=Math.sin(ph*.5)*.02*mv;
    legs.forEach(function(L){var a=ph+L.off,sw=Math.sin(a)*.62*mv,lift=Math.max(0,Math.cos(a));L.hip.rotation.z=-sw;L.knee.rotation.z=(lift*.9*mv)+.12*(S.cheer?1:0)}); 
    var nod=S.talk?Math.sin(t*9)*.05:0;head.rotation.z=nod+(S.cheer?.25:0)+Math.sin(ph)*.04*mv;head.rotation.y=Math.sin(t*.9)*.12*(1-mv);
    var bl=(t%3.4)<.12?.15:1;eyes.forEach(function(e){e.scale.y=.022*bl});
    tail.rotation.y=Math.sin(t*3+ph)*(.35+.3*mv);tail.rotation.z=Math.sin(t*2.1)*.1;
    sun.position.set(S.hero[0]-5,9,S.hero[1]+6);sun.target.position.set(S.hero[0],0,S.hero[1]);sun.target.updateMatrixWorld();
    // flames
    var hp=new T.Vector3();head.updateWorldMatrix(true,false);var n=S.rm?0:(S.cheer||S.talk?12:7),i;
    for(i=0;i<fl.length;i++){var s=fl[i];if(i>=n){s.visible=false;continue}var a2=((t*(S.cheer?1.7:1.1)+i/n)%1);hp.set(.24+a2*(S.cheer?1.0:.6),-.03+a2*.08+Math.sin(t*14+i*2.1)*.03*a2,0);head.localToWorld(hp);s.position.copy(hp);var sz=(.18+.34*a2)*2.1*.5;s.scale.set(sz,sz,1);s.material.opacity=(1-a2)*.9;s.visible=true}
    // dust
    var fx=S.fx||[];for(i=0;i<dust.length;i++){var dd=dust[i],f=fx[fx.length-1-i];if(!f){dd.visible=false;continue}var aa=(t-f.t)/.7;if(aa<0||aa>=1){dd.visible=false;continue}dd.visible=true;dd.position.set(f.x,.12+aa*.5,f.y);var ds=.25+aa*.7;dd.scale.set(ds,ds,1);dd.material.opacity=.45*(1-aa)}
    R.render(scene,cam);return true}
  return{render:render,isLost:function(){return lost},dispose:function(){R.dispose()}}
}
