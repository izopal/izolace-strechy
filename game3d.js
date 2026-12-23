import*as T from './vendor/three.module.js';
/* 3D scene for the "Hra" tool. Plan coords: x east, y south (metres). Three: X=x, Y=up, Z=y. */
export function create(canvas){
  var R=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  var lost=false;canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true},false);
  var scene=new T.Scene();var PAL={sky0:0x2b5d86,sky1:0xf3b27a,hor:0xe9a96f};scene.background=new T.Color(PAL.hor);scene.fog=new T.Fog(PAL.hor,24,85);
  var cam=new T.PerspectiveCamera(50,1,.2,200);
  // environment (soft sky/ground gradient for reflections)
  (function(){try{var c=document.createElement('canvas');c.width=16;c.height=256;var g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#9fd8ff');gr.addColorStop(.45,'#dff3ea');gr.addColorStop(.5,'#6a8f7c');gr.addColorStop(1,'#10382a');g.fillStyle=gr;g.fillRect(0,0,16,256);var tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;var es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.MeshBasicMaterial({map:tx,side:T.BackSide})));var pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.04).texture;scene.environmentIntensity=.55;pm.dispose()}catch(e){}})();
  // lights
  scene.add(new T.HemisphereLight(0xa9c8ee,0x4a3422,.8));
  var sun=new T.DirectionalLight(0xffc58a,3.1);sun.position.set(-9,5,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var sc=sun.shadow.camera;sc.left=-6.5;sc.right=6.5;sc.top=6.5;sc.bottom=-6.5;sc.near=1;sc.far=34;sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;sun.shadow.radius=4;scene.add(sun);scene.add(sun.target);
  var rim=new T.DirectionalLight(0x8fd8ff,1.0);rim.position.set(6,5,-8);scene.add(rim);
  // ground
  var gtex=(function(){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),r=g.createRadialGradient(128,128,10,128,128,128);r.addColorStop(0,'#1d6a4c');r.addColorStop(1,'#07241a');g.fillStyle=r;g.fillRect(0,0,256,256);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  var ground=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({map:gtex,roughness:.95,metalness:0}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  var grid1=new T.GridHelper(120,120,0x7fe8c0,0x7fe8c0);grid1.material.transparent=true;grid1.material.opacity=.07;grid1.position.y=.01;scene.add(grid1);
  var grid5=new T.GridHelper(120,24,0xbff5df,0xbff5df);grid5.material.transparent=true;grid5.material.opacity=.2;grid5.position.y=.012;scene.add(grid5);
  // golden-hour sky: gradient dome with low sun (qLv<2); a flat horizon-coloured background replaces it on slow devices (no seam with the fog)
  var sky=null,blob=null;
  try{var SD=new T.Vector3(-9,5,6).normalize();
    sky=new T.Mesh(new T.SphereGeometry(150,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:true,
      uniforms:{s:{value:SD},a:{value:new T.Color(PAL.sky0)},b:{value:new T.Color(PAL.sky1)}},
      vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 v;uniform vec3 s,a,b;void main(){float h=clamp(v.y*1.6,0.,1.);vec3 c=mix(b,a,pow(h,.6));float d=max(dot(v,s),0.);c+=vec3(1.,.8,.5)*(pow(d,400.)*2.+pow(d,12.)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
    sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
    // soft contact shadow, shown only when real shadows are switched off (qLv>=3)
    var bc=document.createElement('canvas');bc.width=bc.height=64;var bg=bc.getContext('2d'),br=bg.createRadialGradient(32,32,0,32,32,32);br.addColorStop(0,'rgba(0,0,0,.5)');br.addColorStop(.6,'rgba(0,0,0,.22)');br.addColorStop(1,'rgba(0,0,0,0)');bg.fillStyle=br;bg.fillRect(0,0,64,64);var btx=new T.CanvasTexture(bc);
    var bgeo=new T.PlaneGeometry(1,1);bgeo.rotateX(-Math.PI/2);blob=new T.Mesh(bgeo,new T.MeshBasicMaterial({map:btx,transparent:true,depthWrite:false,fog:false}));blob.position.y=.015;blob.renderOrder=1;blob.visible=false;scene.add(blob)}catch(e){sky=null;blob=null}
  // materials
  function hideTex(){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d');g.fillStyle='#d9d9d9';g.fillRect(0,0,256,256);for(var k=0;k<5200;k++){var v=150+Math.random()*105|0;g.fillStyle='rgba('+v+','+v+','+v+',.55)';g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*5)}
    for(k=0;k<90;k++){var rr=8+Math.random()*30,x=Math.random()*256,y=Math.random()*256,gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
    var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t}
  var HT=hideTex();var HB=HT.clone();HB.colorSpace=T.NoColorSpace;HB.needsUpdate=true;
  function H(c,r){return new T.MeshStandardMaterial({color:c,roughness:r==null?.82:r,metalness:0,map:HT,bumpMap:HB,bumpScale:1.2})}
  function M(c,r,e,ei){return new T.MeshStandardMaterial({color:c,roughness:r==null?.55:r,metalness:.02,emissive:e||0x000000,emissiveIntensity:e?(ei||.5):0})}
  var mG=H(0x8a5436),mGd=H(0x6d4129),mBelly=H(0x9a6a4a),mMuz=H(0x9a7a68,.7),mHorn=M(0xf2e6c8,.4,0x3a3020,.35),mHornT=M(0x2b2420,.4),mHoof=M(0x17110e,.35),mK=M(0x0b0908,.12),mA=M(0xffa51f,.4,0x4a2600,.4),mEar=H(0x6a4030),mEyeW=M(0xffffff,.2);
  var bull=new T.Group();scene.add(bull);var body=new T.Group();bull.add(body);
  var SP=new T.SphereGeometry(1,32,22);
  function E(geo,mat,sx,sy,sz,x,y,z,par,rz,rx){var m=new T.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);if(rz)m.rotation.z=rz;if(rx)m.rotation.x=rx;m.castShadow=true;(par||body).add(m);return m}
  var UY=new T.Vector3(0,1,0);
  function taper(pts,r0,r1,mat,par){for(var i=0;i<pts.length-1;i++){var a=new T.Vector3().fromArray(pts[i]),b=new T.Vector3().fromArray(pts[i+1]),d=b.clone().sub(a),L=d.length(),ra=r0+(r1-r0)*i/(pts.length-1),rb=r0+(r1-r0)*(i+1)/(pts.length-1);var m=new T.Mesh(new T.CylinderGeometry(rb,ra,L,14,1),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(UY,d.normalize());m.castShadow=true;par.add(m);var j=new T.Mesh(SP,mat);j.scale.setScalar(rb);j.position.copy(b);j.castShadow=true;par.add(j)}}
  // barrel, haunches, shoulders, hump, brisket
  E(SP,mG,.44,.27,.26,-.02,.56,0);E(SP,mG,.22,.23,.25,-.32,.55,0);E(SP,mGd,.18,.21,.1,-.32,.46,.15);E(SP,mGd,.18,.21,.1,-.32,.46,-.15);
  E(SP,mG,.24,.28,.27,.2,.6,0);E(SP,mGd,.16,.2,.1,.22,.5,.2);E(SP,mGd,.16,.2,.1,.22,.5,-.2);E(SP,mBelly,.34,.12,.2,0,.4,0);E(SP,mG,.17,.2,.19,.3,.45,0);
  E(SP,mG,.26,.17,.2,.44,.68,0,body,-.28);
  var head=new T.Group();head.position.set(.6,.66,0);body.add(head);
  var face=new T.Group();face.rotation.z=-.4;face.scale.setScalar(.9);head.add(face);
  var mNose=M(0x8f6f64,.28),mPinkIn=M(0xc98f86,.6),mEyeB=M(0x050403,.08),mLid=H(0x4a2a1a);
  function F(sx,sy,sz,x,y,z,mat,rz,rx){return E(SP,mat||mG,sx,sy,sz,x,y,z,face,rz,rx)}
  // skull, forehead, brow, nasal bridge, cheeks, muzzle, jaw
  F(.15,.12,.13,0,0,0);F(.1,.065,.125,-.03,.065,0);
  [1,-1].forEach(function(sg){F(.07,.026,.055,.1,.075,sg*.09,mGd,-.15,sg*.2);F(.1,.075,.055,.12,-.06,sg*.095,mG,.1,sg*-.1)});
  F(.17,.07,.078,.2,-.005,0,mG,-.05);F(.105,.072,.092,.34,-.035,0,mG);
  F(.055,.056,.08,.43,-.02,0,mNose);
  F(.15,.05,.078,.28,-.095,0,mGd,.05);F(.055,.04,.062,.4,-.105,0,mGd);
  F(.07,.005,.086,.39,-.062,0,mK);
  [1,-1].forEach(function(sg){F(.013,.024,.017,.47,-.003,sg*.036,mK,-.3,sg*.35)});
  F(.12,.07,.09,.0,-.13,0,mG);
  // eyes with lids, ears, horns
  var eyes=[];[1,-1].forEach(function(sg){F(.048,.04,.03,.1,.025,sg*.122,mLid);var e=F(.03,.03,.026,.108,.02,sg*.128,mEyeB);eyes.push(e);F(.008,.008,.008,.12,.034,sg*.147,mEyeW);F(.045,.016,.034,.1,.055,sg*.12,mLid,0,sg*.25);
    F(.1,.03,.05,-.07,.075,sg*.19,mEar,0,sg*.45);F(.065,.018,.032,-.065,.073,sg*.2,mPinkIn,0,sg*.45);
    var P0=[[-.05,.1,.11],[-.07,.1,.21],[-.05,.12,.29],[0,.17,.34],[.07,.24,.34],[.12,.32,.31]].map(function(q){return[q[0],q[1],sg*q[2]]});taper(P0,.05,.011,mHorn,face);
    var ring=new T.Mesh(new T.TorusGeometry(.05,.012,8,20),mHornT);ring.position.set(-.052,.1,sg*.125);ring.rotation.y=Math.PI/2;face.add(ring);
    var tip=new T.Mesh(new T.ConeGeometry(.013,.05,10),mHornT);tip.position.set(.125,.335,sg*.305);tip.rotation.z=-.7;face.add(tip)});
  F(.07,.05,.1,-.035,.125,0,mGd);
  var hat=new T.Mesh(new T.SphereGeometry(.1,24,14,0,Math.PI*2,0,Math.PI/2),mA);hat.position.set(-.06,.15,0);hat.castShadow=true;face.add(hat);
  var brim=new T.Mesh(new T.CylinderGeometry(.125,.125,.016,28),mA);brim.position.set(-.04,.145,0);brim.scale.set(1.15,1,1);face.add(brim);
  var legs=[];[[.22,.15,0],[.22,-.15,Math.PI],[-.3,.14,Math.PI],[-.3,-.14,0]].forEach(function(L,idx){var front=idx<2,hip=new T.Group();hip.position.set(L[0],.47,L[1]);body.add(hip);
    taper([[0,0,0],[0,-.23,0]],front?.1:.105,.062,mGd,hip);E(SP,mGd,.1,.15,.095,0,-.07,0,hip);
    var knee=new T.Group();knee.position.y=-.23;hip.add(knee);taper([[0,0,0],[0,-.2,0]],.05,.04,mGd,knee);E(SP,mGd,.046,.046,.046,0,-.2,0,knee);
    [1,-1].forEach(function(sg){var h=new T.Mesh(new T.BoxGeometry(.08,.05,.034),mHoof);h.position.set(.015,-.235,sg*.02);h.castShadow=true;knee.add(h)});
    legs.push({hip:hip,knee:knee,off:L[2],fr:front})});
  var tail=new T.Group();tail.position.set(-.52,.7,0);body.add(tail);taper([[0,0,0],[-.03,-.14,0],[-.05,-.3,0]],.028,.014,mGd,tail);var tuft=E(SP,mK,.04,.1,.04,-.055,-.36,0,tail);
  bull.scale.setScalar(2.1);

  // second hero: friendly cartoon dragon (S.skin==='dragon'). Built from merged, vertex-coloured low-poly parts: ~20 draw calls, no textures, no helmet.
  var mWh=M(0xffffff,.3),mBk=M(0x0b0b0b,.15);/* shared with the kids */
  var drg=new T.Group();scene.add(drg);drg.visible=false;var dB=new T.Group();drg.add(dB);
  var dSpC={};function dsp(w,h){var k=w+'x'+h;return dSpC[k]||(dSpC[k]=new T.SphereGeometry(1,w,h))}
  var dConeC={};function dcone(s){return dConeC[s]||(dConeC[s]=new T.ConeGeometry(1,1,s,1))}
  var dTorG=(function(){var g=new T.TorusGeometry(1,.05,5,12,Math.PI);g.rotateZ(-Math.PI/2);return g})();
  var dcc=new T.Color();
  // part: geometry, per-axis scale, position, euler rotation, colour (hex), ao on/off
  function P(L,g,sx,sy,sz,x,y,z,col,rx,ry,rz){L.push({g:g,s:[sx,sy,sz],p:[x,y,z],r:[rx||0,ry||0,rz||0],c:col})}
  function dMerge(L,oy){var pos=[],nor=[],cl=[],idx=[],off=0,m=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(),v=new T.Vector3(),nm=new T.Matrix3(),n=new T.Vector3();
    L.forEach(function(o){var g=o.g,pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color,i;eu.set(o.r[0],o.r[1],o.r[2]);q.setFromEuler(eu);m.compose(v.set(o.p[0],o.p[1]-(oy||0),o.p[2]),q,new T.Vector3(o.s[0],o.s[1],o.s[2]));nm.getNormalMatrix(m);
      if(o.c!=null)dcc.setHex(o.c);
      for(i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);n.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();nor.push(n.x,n.y,n.z);
        var ao=.8+.26*(n.y*.5+.5);if(ca){cl.push(ca.getX(i)*ao,ca.getY(i)*ao,ca.getZ(i)*ao)}else cl.push(dcc.r*ao,dcc.g*ao,dcc.b*ao)}
      if(g.index){for(i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+off)}else{for(i=0;i<pa.count;i++)idx.push(i+off)}off+=pa.count});
    var G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setAttribute('color',new T.Float32BufferAttribute(cl,3));G.setIndex(idx);return G}
  var dM=null,dMW=null,dMEye=null,dMOut=null;
  try{
    var rimFix=function(sh){try{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float dRim=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.2);totalEmissiveRadiance+=vec3(.5,.95,.65)*dRim*.34;')}catch(e){}};
    dM=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});dM.onBeforeCompile=rimFix;dM.customProgramCacheKey=function(){return 'drg-rim'};
    dMW=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0,side:T.DoubleSide,emissive:0x5a2208,emissiveIntensity:.55});dMW.onBeforeCompile=rimFix;dMW.customProgramCacheKey=function(){return 'drg-rim'};
    dMEye=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:0,emissive:0x303030,emissiveIntensity:.5});
    dMOut=new T.MeshBasicMaterial({color:0x143a12,side:T.BackSide})}catch(e){dM=dM||new T.MeshStandardMaterial({color:0x59b83c});dMW=dMW||dM;dMEye=dMEye||dM;dMOut=dMOut||new T.MeshBasicMaterial({color:0x143a12,side:T.BackSide})}
  var cG=0x5cba3e,cGd=0x3c922d,cBe=0xf3e690,cPl=0xffd76e,cAc=0xf2573a,cOr=0xff8a3d,cHn=0xfff1cc,cDk=0x1b3515,cBl=0xff9fb0;
  // mesh from part list (+ optional low-res silhouette list for the back-face outline); ox/oy/oz place the mesh origin so it can pivot/scale
  function mkMesh(L,Lo,par,x,y,z,mat){var g=dMerge(L,y),me=new T.Mesh(g,mat||dM);me.position.set(x,y,z);me.castShadow=true;par.add(me);
    if(Lo&&Lo.length){var ot=new T.Mesh(dMerge(Lo,y),dMOut);ot.userData.outline=1;me.add(ot)}return me}
  function OL(L,g,sx,sy,sz,x,y,z,rx,ry,rz){P(L,g,sx+.014,sy+.014,sz+.014,x,y,z,null,rx,ry,rz)}
  // ---------- torso: belly, chest, neck, pot-belly plates, back spikes (breathes) ----------
  var L=[],Lo=[],s10=dsp(10,7),s12=dsp(12,8),s16=dsp(14,10),s8=dsp(8,6),s6=dsp(6,4);
  P(L,s16,.44,.33,.3,-.04,.5,0,cG);P(L,s12,.27,.28,.27,-.3,.47,0,cG);P(L,s12,.27,.29,.27,.2,.52,0,cG);P(L,s10,.15,.21,.15,.33,.7,0,cG,0,0,-.45);
  P(L,s10,.34,.26,.29,.04,.38,0,cBe);P(L,s10,.2,.25,.22,.34,.5,0,cBe);
  OL(Lo,dsp(10,7),.44,.33,.3,-.04,.5,0);OL(Lo,dsp(8,6),.27,.28,.27,-.3,.47,0);OL(Lo,dsp(8,6),.27,.29,.27,.2,.52,0);OL(Lo,dsp(8,6),.15,.21,.15,.33,.7,0,0,0,-.45);
  [[.04,.38,.34,.24,-120],[.04,.38,.34,.24,-90],[.04,.38,.34,.24,-60],[.34,.5,.2,.25,-32],[.34,.5,.2,.25,-6],[.34,.5,.2,.25,20],[.34,.5,.2,.25,46]].forEach(function(q){var th=q[4]*Math.PI/180,ph2=Math.atan2(Math.sin(th)/q[3],Math.cos(th)/q[2]),k=.97;
    P(L,s6,.016,.065,.15*Math.cos(th*.6)+.02,q[0]+q[2]*Math.cos(th)*k,q[1]+q[3]*Math.sin(th)*k,0,cPl,0,0,ph2)});
  [[.22,.07],[.12,.075],[.02,.08],[-.08,.08],[-.18,.075],[-.28,.07],[-.37,.06]].forEach(function(b,i){var tx=b[0],ty=.5+.33*Math.sqrt(Math.max(.03,1-(tx+.04)*(tx+.04)/.1936));if(i==0)ty=.84;P(L,dcone(6),.04,b[1]+.02,.04,tx,ty+b[1]*.35,0,i%2?cAc:cOr,0,0,.2)});
  var dTor=mkMesh(L,Lo,dB,0,.5,0);
  // ---------- head ----------
  var dHead=new T.Group();dHead.position.set(.43,.8,0);dHead.scale.setScalar(1.12);dB.add(dHead);
  L=[];Lo=[];
  P(L,s16,.28,.25,.27,0,0,0,cG);P(L,s10,.22,.14,.18,.26,-.06,0,cG);P(L,s8,.07,.07,.1,.43,-.03,0,cG);P(L,s10,.19,.07,.15,.24,-.17,0,cBe);
  OL(Lo,dsp(10,7),.28,.25,.27,0,0,0);OL(Lo,dsp(8,6),.22,.14,.18,.26,-.06,0);OL(Lo,dsp(8,6),.19,.07,.15,.24,-.17,0);
  P(L,dTorG,.17,.145,.14,.29,-.118,0,cDk,Math.PI/2,0,0);
  [1,-1].forEach(function(sg){var ps=-sg*.55;
    P(L,s8,.12,.1,.1,.1,-.1,sg*.2,cG);P(L,s6,.04,.028,.012,.2,-.075,sg*.222,cBl,0,sg*-.5,0);P(L,s6,.02,.026,.018,.475,-.008,sg*.05,cDk);
    P(L,s6,.018,.018,.018,.16,-.115,sg*.2,cDk);P(L,dcone(5),.012,.035,.012,.4,-.12,sg*.055,cHn,0,0,Math.PI);
    // horns (two-segment, cream) and cheek frills (orange)
    P(L,dcone(8),.06,.23,.06,-.1,.2,sg*.15,cHn,sg*.55,0,.5);P(L,dcone(7),.036,.15,.036,-.195,.345,sg*.227,cHn,sg*.37,0,.56);
    P(L,dcone(6),.07,.2,.016,-.2,-.02,sg*.255,cOr,0,0,1.5);P(L,dcone(6),.05,.14,.014,-.22,-.1,sg*.245,cAc,0,0,1.8)});
  [[130,.065],[152,.058],[172,.05]].forEach(function(c){var a=c[0]*Math.PI/180;P(L,dcone(6),c[1]*.7,c[1]*1.9,c[1]*.7,.28*Math.cos(a),.25*Math.sin(a),0,cAc,0,0,a-Math.PI/2)});
  var dHeadM=mkMesh(L,Lo,dHead,0,0,0);
  // eyes: one mesh (sclera + pupil + 2 sparkles) centred on eye height so scale.y = blink / widen
  L=[];var EY=.12;
  [1,-1].forEach(function(sg){var ps=-sg*.55,fx=Math.cos(.55),fz=sg*Math.sin(.55),tx=-fz*0+(-(-sg*.5)),cx=.19,cz=sg*.15;
    var tfx=.52,tfz=-sg*.85;
    P(L,dsp(10,7),.078,.1,.068,cx,EY,cz,0xffffff,0,ps,0);
    P(L,dsp(8,6),.034,.072,.052,cx+fx*.056,EY+.004,cz+fz*.056,0x16120f,0,ps,0);
    P(L,dsp(6,4),.016,.02,.016,cx+fx*.083+tfx*.016,EY+.03,cz+fz*.083+tfz*.016,0xffffff,0,ps,0);
    P(L,dsp(6,4),.008,.009,.008,cx+fx*.083-tfx*.018,EY-.026,cz+fz*.083-tfz*.018,0xffffff,0,ps,0)});
  var dEyes=new T.Mesh(dMerge(L,EY),dMEye);dEyes.position.set(0,EY,0);dEyes.userData.lid=1;dHead.add(dEyes);
  var dMouth=new T.Object3D();dMouth.position.set(.5,-.06,0);dHead.add(dMouth);
  // steam puffs from the nostrils (shown while celebrating)
  var dPuff=[];for(var pi=0;pi<4;pi++){var pm=new T.Mesh(dsp(8,6),new T.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:0,depthWrite:false}));pm.visible=false;dHead.add(pm);dPuff.push(pm)}
  var dpI=0;
  // ---------- tail (two pivots for a wag with delay) with arrow tip ----------
  var dTail=new T.Group();dTail.position.set(-.45,.48,0);dB.add(dTail);
  L=[];Lo=[];P(L,s10,.17,.15,.15,-.05,0,0,cG);P(L,s10,.14,.12,.12,-.22,.03,0,cG);P(L,s8,.1,.06,.12,-.1,-.04,0,cBe);P(L,dcone(6),.04,.09,.04,-.06,.15,0,cOr,0,0,.2);P(L,dcone(6),.035,.08,.035,-.2,.15,0,cAc,0,0,.3);
  OL(Lo,dsp(8,6),.17,.15,.15,-.05,0,0);OL(Lo,dsp(8,6),.14,.12,.12,-.22,.03,0);mkMesh(L,Lo,dTail,0,0,0);
  var dTail2=new T.Group();dTail2.position.set(-.32,.06,0);dTail.add(dTail2);
  L=[];Lo=[];P(L,s10,.11,.09,.09,-.08,.04,0,cG);P(L,s8,.085,.07,.07,-.19,.1,0,cG);P(L,s8,.065,.055,.055,-.29,.18,0,cG);
  P(L,dcone(6),.03,.07,.03,-.1,.14,0,cOr,0,0,.4);P(L,dcone(6),.026,.06,.026,-.21,.18,0,cAc,0,0,.6);
  var ta=Math.PI/4+.1,tdx=-Math.sin(ta),tdy=Math.cos(ta),tcx=-.37,tcy=.26;
  P(L,dcone(8),.08,.12,.022,tcx+tdx*.06,tcy+tdy*.06,0,cAc,0,0,ta);P(L,dcone(8),.08,.07,.022,tcx-tdx*.032,tcy-tdy*.032,0,cAc,0,0,ta+Math.PI);P(L,dcone(6),.03,.09,.02,tcx+tdx*.02-tdy*.08,tcy+tdy*.02+tdx*.08,0,cOr,0,0,ta+1.15);P(L,dcone(6),.03,.09,.02,tcx+tdx*.02+tdy*.08,tcy+tdy*.02-tdx*.08,0,cOr,0,0,ta-1.15);
  OL(Lo,dsp(8,6),.11,.09,.09,-.08,.04,0);OL(Lo,dsp(8,6),.085,.07,.07,-.19,.1,0);OL(Lo,dsp(8,6),.065,.055,.055,-.29,.18,0);mkMesh(L,Lo,dTail2,0,0,0);
  // ---------- wings: arm + 3 fingers + scalloped membrane (double sided) ----------
  function wingGeo(){var S=[0,0],W=[-.09,.27],TT=[[.1,.5],[-.07,.6],[-.27,.47]],B=[-.3,.02],tri=[],col=[],pos=[];
    function pt(p,k){pos.push(p[0],p[1],0);var a=k||0;col.push(1-.0*a,.55+.25*a,.28+.1*a)}
    var M1=[(TT[0][0]+TT[1][0])/2*.85+W[0]*.15,(TT[0][1]+TT[1][1])/2*.85+W[1]*.15],M2=[(TT[1][0]+TT[2][0])/2*.85+W[0]*.15,(TT[1][1]+TT[2][1])/2*.85+W[1]*.15],M3=[(TT[2][0]+B[0])/2*.8+W[0]*.2,(TT[2][1]+B[1])/2*.8+W[1]*.2];
    [[W,TT[0],M1,.9],[W,M1,TT[1],.9],[W,TT[1],M2,.9],[W,M2,TT[2],.9],[W,TT[2],M3,.8],[W,M3,B,.5],[W,B,S,.1]].forEach(function(t3){var r=t3[3];pt(t3[0],r*.3);pt(t3[1],r);pt(t3[2],r)});
    // colours: cheap tint ramp base (orange) -> tips (yellow), expressed as linear rgb
    var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    var cc=[];for(var i=0;i<pos.length/3;i++){var d=Math.min(1,Math.hypot(pos[i*3],pos[i*3+1])/.55);dcc.setHex(0xff8a3d).lerp(new T.Color(0xffd66b),d*d);cc.push(dcc.r,dcc.g,dcc.b)}
    g.setAttribute('color',new T.Float32BufferAttribute(cc,3));return g}
  var dWingG=wingGeo(),dWings=[];
  [1,-1].forEach(function(sg){var wg=new T.Group();wg.position.set(.04,.8,sg*.17);wg.scale.setScalar(.95);dB.add(wg);
    L=[];var W=[-.09,.27],bone=function(a,b,r0,r1){var d=new T.Vector3(b[0]-a[0],b[1]-a[1],0),len=d.length(),q=new T.Quaternion().setFromUnitVectors(UY,d.clone().normalize()),e=new T.Euler().setFromQuaternion(q);P(L,dCyl,r0,len,r0,(a[0]+b[0])/2,(a[1]+b[1])/2,0,cGd,e.x,e.y,e.z)};
    var dCyl=new T.CylinderGeometry(1,.7,1,6,1);
    L.push({g:dWingG,s:[1,1,1],p:[0,0,0],r:[0,0,0],c:null});
    bone([0,0],W,.022,.018);[[.1,.5],[-.07,.6],[-.27,.47]].forEach(function(t3){bone(W,t3,.014,.009)});
    P(L,s8,.03,.03,.03,W[0],W[1],0,cGd);P(L,dcone(5),.016,.06,.016,W[0]+.03,W[1]+.0,0,cHn,0,0,-1.3);
    mkMesh(L,null,wg,0,0,0,dMW);dWings.push({g:wg,sg:sg})});
  // ---------- legs: chubby, big paw with 3 claws ----------
  var dLegs=[];[[.3,.2,0],[.3,-.2,Math.PI],[-.28,.2,Math.PI],[-.28,-.2,0]].forEach(function(Lg){var hip=new T.Group();hip.position.set(Lg[0],.34,Lg[1]);dB.add(hip);
    var l=[],lo=[],sg=Lg[1]>0?1:-1;
    P(l,dsp(10,6),.12,.2,.115,0,-.1,0,cG);P(l,dsp(10,6),.15,.062,.125,.05,-.27,0,cG);
    [-.05,0,.05].forEach(function(zz){P(l,dsp(6,4),.03,.026,.03,.17,-.27,zz*1.2,cG);P(l,dcone(5),.014,.05,.014,.2,-.275,zz*1.2,cHn,0,0,-Math.PI/2)});
    OL(lo,dsp(8,5),.12,.2,.115,0,-.1,0);OL(lo,dsp(8,5),.15,.062,.125,.05,-.27,0);
    mkMesh(l,lo,hip,0,0,0);dLegs.push({hip:hip,off:Lg[2]})});
  var DS=.85;

  // child heroes v3 (kids2): chibi kids built from vertex-coloured merged parts (few draw calls), open heads with hair (no hats), back-face outline, soft rim light
  var mLip=M(0x7a2a2a,.6);
  function kMat(r){var m=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:r,metalness:0});
    try{m.onBeforeCompile=function(sh){sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n float kRim=pow(1.0-saturate(dot(normalize(vViewPosition),normal)),3.0);\n totalEmissiveRadiance+=vec3(.55,.75,1.0)*kRim*.22;\n #ifdef USE_COLOR\n totalEmissiveRadiance+=vColor.rgb*.14;\n #endif')};m.customProgramCacheKey=function(){return'kidrim'}}catch(e){}
    return m}
  var mKid=kMat(.82),mKeye=kMat(.2),mKout=new T.MeshBasicMaterial({color:0x2b1710,side:T.BackSide});
  var G6=new T.SphereGeometry(1,6,4),G8=new T.SphereGeometry(1,8,6),G12=new T.SphereGeometry(1,12,8),G16=new T.SphereGeometry(1,16,10),G24=new T.SphereGeometry(1,22,14),TOR16=new T.TorusGeometry(1,.3,4,14),ARCU=new T.TorusGeometry(1,.16,4,8,Math.PI);
  var kQ=new T.Quaternion(),kE=new T.Euler(),kM4=new T.Matrix4(),kM3=new T.Matrix3(),kV=new T.Vector3(),kS=new T.Vector3(),kP=new T.Vector3(),kC=new T.Color();
  function kB(){return{p:[],n:[],c:[],i:[],k:0}}
  function A(B,geo,col,sx,sy,sz,x,y,z,rx,ry,rz){kE.set(rx||0,ry||0,rz||0);kQ.setFromEuler(kE);kM4.compose(kP.set(x||0,y||0,z||0),kQ,kS.set(sx,sy,sz));kM3.getNormalMatrix(kM4);kC.set(col);
    var pa=geo.attributes.position,na=geo.attributes.normal,ix=geo.index,j;
    for(j=0;j<pa.count;j++){kV.fromBufferAttribute(pa,j).applyMatrix4(kM4);B.p.push(kV.x,kV.y,kV.z);kV.fromBufferAttribute(na,j).applyMatrix3(kM3).normalize();B.n.push(kV.x,kV.y,kV.z);B.c.push(kC.r,kC.g,kC.b)}
    if(ix){for(j=0;j<ix.count;j++)B.i.push(ix.getX(j)+B.k)}else{for(j=0;j<pa.count;j++)B.i.push(j+B.k)}
    B.k+=pa.count}
  function kGeo(B){var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(B.n,3));g.setAttribute('color',new T.Float32BufferAttribute(B.c,3));g.setIndex(B.i);g.computeBoundingBox();g.computeBoundingSphere();return g}
  function kMesh(B,par,x,y,z,sh,mat){var m=new T.Mesh(kGeo(B),mat||mKid);m.position.set(x||0,y||0,z||0);m.castShadow=!!sh;par.add(m);return m}
  function kOut(OB,m,s){var g=kGeo(OB),o=new T.Mesh(g,mKout),c=g.boundingBox.getCenter(new T.Vector3());o.scale.setScalar(s);o.position.copy(m.position).addScaledVector(c,1-s);m.parent.add(o);o.userData.out=1;return o}
  function kUnit(geo,col){var B=kB();A(B,geo,col,1,1,1,0,0,0);return kGeo(B)}
  function CYT(rt,rb){return new T.CylinderGeometry(rt,rb,1,10,1)}
  function makeKid(boy){var g=new T.Group();scene.add(g);g.visible=false;var b=new T.Group();g.add(b);var K={g:g,b:b,boy:boy};
    var SK=0xf6cfaa,SKD=0xe0a083,HC=boy?0x70451f:0x5a3220,HC2=boy?0x8d5d2b:0x7a4a2c,DK=0x1d1410,PI=Math.PI;
    var hy=.2,hr=.26,hz=.7,sy=.43,sz=boy?.135:.125;
    var DR=0xe8458f,DR2=0xff7bb4,WH=0xffffff,YL=0xffd23a,TE=0x23b8ae,RD=0xd8334a;
    var TEE=0xff6a4d,JN=0x3f6fc4,JN2=0x2f58a0,BAGB=0xffc42b;
    // legs (pivot at hips)
    K.legs=[];[1,-1].forEach(function(sg){var hip=new T.Group();hip.position.set(0,hy,sg*.07);b.add(hip);var B=kB(),L=hy-.045;
      if(boy){A(B,CYT(.05,.043),JN,1,L,1,0,-L/2,0);A(B,G6,JN,.054,.05,.054,0,0,0);A(B,TOR16,0x7da3e6,.045,.045,.05,0,-L+.012,0,PI/2,0,0);
        A(B,G8,WH,.1,.045,.062,.03,-hy+.045,0);A(B,G8,0xf0ece0,.105,.02,.066,.03,-hy+.02,0);A(B,G8,RD,.045,.034,.056,.1,-hy+.042,0);A(B,G8,RD,.06,.012,.066,.0,-hy+.05,0);A(B,G8,0xf3f3f3,.03,.012,.034,.05,-hy+.082,0)}
      else{A(B,CYT(.042,.035),0xf4eef6,1,L,1,0,-L/2,0);A(B,G6,0xf4eef6,.046,.046,.046,0,0,0);A(B,TOR16,0xffb3d4,.043,.043,.04,0,-L+.015,0,PI/2,0,0);
        A(B,G8,RD,.095,.042,.058,.025,-hy+.043,0);A(B,G8,0x9a2236,.098,.018,.06,.025,-hy+.018,0);A(B,TOR16,RD,.036,.036,.04,0,-hy+.07,0,PI/2,0,0);A(B,G6,YL,.012,.012,.012,.07,-hy+.055,0)}
      kMesh(B,hip,0,0,0,1);K.legs.push(hip)});
    var tr=new T.Group();tr.position.y=hy;b.add(tr);K.tr=tr;
    function At(B,geo,col,sx,sy,sz,x,y,z,rx,ry,rz){A(B,geo,col,sx,sy,sz,x,y-hy,z,rx,ry,rz)}
    // torso
    var TB=kB();
    if(boy){At(TB,G12,TEE,.125,.115,.115,0,.37,0);At(TB,G12,JN,.12,.075,.115,0,.245,0);At(TB,TOR16,0x7a4a26,.108,.108,.05,0,.3,0,PI/2,0,0);At(TB,G6,YL,.016,.014,.02,.108,.3,0);
      [1,-1].forEach(function(s){At(TB,G6,JN2,.022,.04,.04,.097,.24,s*.068,0,-s*.5,0);At(TB,G6,JN2,.022,.04,.04,-.097,.24,s*.068,0,s*.5,0);
        At(TB,G6,YL,.02,.1,.022,.05,.42,s*.065,0,0,-.2);At(TB,G6,YL,.022,.022,.05,.02,.485,s*.065)});
      At(TB,G6,SK,.047,.05,.047,0,.468,0);At(TB,TOR16,0xe64e33,.062,.062,.05,0,.462,0,PI/2,0,0);
      // star print on the chest
      var sh=new T.Shape(),k;for(k=0;k<10;k++){var rr=k%2?.02:.045,aa=k/10*PI*2+PI/2;if(k)sh.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr);else sh.moveTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}sh.closePath();
      var sg2=new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false});At(TB,sg2,YL,1,1,1,.118,.385,0,0,PI/2,0)}
    else{At(TB,G12,DR,.115,.105,.11,0,.385,0);At(TB,G6,SK,.047,.05,.047,0,.468,0);
      At(TB,TOR16,WH,.1,.1,.06,0,.455,0,PI/2,0,0);[1,-1].forEach(function(s){At(TB,G6,WH,.045,.016,.055,.078,.449,s*.052,0,-s*.5,0)});
      At(TB,G6,YL,.02,.02,.02,.108,.435,0);[1,-1].forEach(function(s){At(TB,G6,YL,.016,.03,.045,.108,.435,s*.04,s*.6,0,0)});
      At(TB,TOR16,YL,.093,.093,.05,0,.322,0,PI/2,0,0);At(TB,G6,YL,.022,.022,.022,-.104,.33,0);[1,-1].forEach(function(s){At(TB,G6,YL,.022,.035,.06,-.108,.335,s*.045,s*.3,0,0);At(TB,G6,YL,.014,.05,.02,-.108,.29,s*.02,0,0,s*.2)});
      [1,-1].forEach(function(s){At(TB,G6,TE,.02,.09,.022,.052,.42,s*.065,0,0,-.3)})}
    var torso=kMesh(TB,tr,0,0,0,1);K.torso=torso;var TO=kB();if(boy){At(TO,G12,TEE,.125,.115,.115,0,.37,0);At(TO,G12,JN,.12,.075,.115,0,.245,0)}else{At(TO,G12,DR,.115,.105,.11,0,.385,0);At(TO,G8,WH,.1,.05,.1,0,.455,0)}kOut(TO,torso,1.04);
    // girl skirt: flared lathe with two rows of scallop ruffles and flowers; pivot at the waist
    K.skirt=null;if(!boy){var pts=[[.205,-.15],[.2,-.12],[.175,-.085],[.14,-.045],[.108,-.012],[.095,0],[.02,.003]].map(function(q){return new T.Vector2(q[0],q[1])});
      var SB=kB();A(SB,new T.LatheGeometry(pts,14),DR,1,1,1,0,0,0);
      var n,rr2;for(n=0;n<12;n++){var an=n/12*PI*2;A(SB,G6,WH,.03,.022,.03,Math.cos(an)*.203,-.147,Math.sin(an)*.203,0,-an,0)}A(SB,TOR16,DR2,.186,.186,.06,0,-.1,0,PI/2,0,0);A(SB,TOR16,WH,.2,.2,.05,0,-.13,0,PI/2,0,0);
      [[0,-.075],[1.0,-.06]].forEach(function(f){var an=f[0],rad=.142-(.075+f[1])*0,cx=Math.cos(an)*.145,cz=Math.sin(an)*.145,tx=-Math.sin(an),tz=Math.cos(an),kk;A(SB,G6,YL,.014,.014,.014,cx*1.03,f[1],cz*1.03);for(kk=0;kk<4;kk++){var ca=kk/4*PI*2;A(SB,G6,WH,.012,.012,.012,cx*1.02+tx*Math.cos(ca)*.024,f[1]+Math.sin(ca)*.024,cz*1.02+tz*Math.cos(ca)*.024)}});
      K.skirt=kMesh(SB,tr,0,.33-hy,0,1);var SO=kB();A(SO,new T.LatheGeometry(pts,12),DR,1,1,1,0,0,0);A(SO,G6,WH,.215,.03,.215,0,-.145,0);kOut(SO,K.skirt,1.035)}
    // backpack (swings)
    var BG=kB(),bc=boy?BAGB:TE,bc2=boy?0xe0a100:0x178f87;A(BG,G8,bc,.07,.11,.1,0,0,0);A(BG,G6,bc2,.04,.06,.08,-.05,-.03,0);A(BG,G8,bc2,.02,.01,.06,.0,.1,0);A(BG,G6,YL,.012,.012,.012,-.04,.04,.1);A(BG,G6,YL,.012,.012,.012,-.04,.04,-.1);
    K.bag=kMesh(BG,tr,-.155,.4-hy,0,1);
    // head (pivot = head centre)
    var head=new T.Group();head.position.set(0,hz-hy,0);tr.add(head);K.head=head;
    var HB=kB();A(HB,G24,SK,hr,hr*.93,hr*1.07,0,0,0);
    [1,-1].forEach(function(s){A(HB,G6,SK,hr*.1,hr*.17,hr*.07,-hr*.05,-hr*.06,s*hr*1.03);A(HB,G6,SKD,hr*.05,hr*.1,hr*.04,-hr*.03,-hr*.06,s*hr*1.07);
      A(HB,G6,0xff8f93,hr*.04,hr*.08,hr*.15,hr*.74,-hr*.3,s*hr*.62,0,-s*.7,0)});
    A(HB,G6,0xf0b894,hr*.075,hr*.06,hr*.07,hr*.97,-hr*.2,0);
    var cz=boy?.35:.28;A(HB,new T.SphereGeometry(1,24,12,0,PI*2,0,PI*(boy?.5:.48)),HC,hr*1.075,hr*1.04,hr*1.12,-hr*.07,hr*.04,0,0,0,cz);
    A(HB,G8,HC,hr*.62,hr*.78,hr*.85,-hr*.4,-hr*.05,0);
    var k2;for(k2=0;k2<4;k2++){var ab=(k2-1.5)*.45;A(HB,G6,HC2,hr*.1,hr*.55,hr*.14,-hr*.9*Math.cos(ab)*.98,hr*.05,hr*1.0*Math.sin(ab)*.98,0,-ab,0)}
    if(boy){for(k2=-2;k2<=2;k2++){var a2=k2*.36;A(HB,G8,k2%2?HC2:HC,hr*.25,hr*.24,hr*.2,hr*.8*Math.cos(a2),hr*(.68-Math.abs(k2)*.04),hr*.92*Math.sin(a2),k2*.25,0,-.35)}
      A(HB,G8,HC2,hr*.13,hr*.32,hr*.1,hr*.12,hr*1.02,hr*.05,0,0,-.55);A(HB,G8,HC,hr*.1,hr*.24,hr*.09,-hr*.05,hr*1.0,-hr*.22,0,0,.3);
      [1,-1].forEach(function(s){A(HB,G8,HC,hr*.12,hr*.2,hr*.08,hr*.02,-hr*.02,s*hr*1.0)})}
    else{for(k2=-2;k2<=2;k2++){var a3=k2*.36;A(HB,G8,k2%2?HC2:HC,hr*.27,hr*(.24+(k2%2?0:.03)),hr*.2,hr*.82*Math.cos(a3),hr*(.62-Math.abs(k2)*.04),hr*.92*Math.sin(a3),-k2*.08,0,0)}
      [1,-1].forEach(function(s){A(HB,G6,HC,hr*.13,hr*.34,hr*.11,hr*.12,-hr*.1,s*hr*.99);A(HB,G6,HC2,hr*.07,hr*.2,hr*.05,hr*.2,-hr*.2,s*hr*.98)})}
    var hm=kMesh(HB,head,0,0,0,1);K.hm=hm;var HO=kB();A(HO,G12,SK,hr,hr*.93,hr*1.07,0,0,0);A(HO,new T.SphereGeometry(1,12,6,0,PI*2,0,PI*(boy?.5:.48)),HC,hr*1.075,hr*1.04,hr*1.12,-hr*.07,hr*.04,0,0,0,cz);A(HO,G6,HC,hr*.62,hr*.78,hr*.85,-hr*.4,-hr*.05,0);kOut(HO,hm,1.035);
    // eyes: big glossy, group so blink/surprise just scales y
    K.eyes=[];K.arcs=[];K.brows=[];var irc=boy?0x2f6fb5:0x7a4a26;
    [1,-1].forEach(function(s){var EB=kB();A(EB,G8,DK,hr*.09,hr*.27,hr*.2,0,0,0);A(EB,G8,irc,hr*.095,hr*.215,hr*.155,hr*.012,-hr*.035,0);A(EB,G8,0x120c0a,hr*.1,hr*.12,hr*.085,hr*.022,-hr*.02,0);
      A(EB,G6,WH,hr*.04,hr*.075,hr*.07,hr*.07,hr*.09,hr*.06);A(EB,G6,WH,hr*.04,hr*.05,hr*.05,hr*.075,-hr*.12,-hr*.07);
      if(!boy)A(EB,G6,DK,hr*.03,hr*.03,hr*.1,hr*.01,hr*.25,s*hr*.17,s*.8,0,0);
      var eg=new T.Group();eg.position.set(hr*.86,-hr*.06,s*hr*.42);eg.userData.s=s;head.add(eg);kMesh(EB,eg,0,0,0,0,mKeye);K.eyes.push(eg);
      var ag=new T.Group();ag.position.set(hr*.95,-hr*.05,s*hr*.42);ag.rotation.y=PI/2;head.add(ag);var arc=new T.Mesh(ARCU,new T.MeshStandardMaterial({color:DK,roughness:.5}));arc.scale.set(hr*.19,hr*.19,hr*.19);ag.add(arc);ag.visible=false;K.arcs.push(ag);
      var br=new T.Mesh(kUnit(G8,boy?0x5a3a1a:0x45281a),mKid);br.scale.set(hr*.05,hr*.035,hr*.15);br.position.set(hr*.87,hr*.33,s*hr*.42);br.userData.by=hr*.33;br.userData.s=s;head.add(br);K.brows.push(br)});
    // mouth: smile arc (idle) or open mouth (talk/surprise/joy)
    var smG=new T.Group();smG.position.set(hr*.88,-hr*.36,0);smG.rotation.y=PI/2;head.add(smG);var sm=new T.Mesh(ARCU,mLip);sm.rotation.z=PI;sm.scale.set(hr*.24,hr*.24,hr*.24);smG.add(sm);K.smile=smG;
    var MB=kB();A(MB,G8,0x8a2330,1,1,1,0,0,0);A(MB,G6,0xff7f8f,.7,.45,.75,.12,-.5,0);
    K.mouth=new T.Mesh(kGeo(MB),mKid);K.mouth.position.set(hr*.86,-hr*.4,0);K.mouth.scale.set(hr*.06,hr*.1,hr*.14);head.add(K.mouth);K.mouth.visible=false;K.hr=hr;
    // girl pigtails: two chains of two swinging segments, bows on the roots
    K.braid=[];if(!boy){[1,-1].forEach(function(s){var root=new T.Group();root.position.set(-hr*.12,hr*.5,s*hr*.97);head.add(root);var p0=new T.Group();root.add(p0);p0.userData.s=s;p0.userData.k=0;
      var PB=kB();A(PB,G8,HC,hr*.2,hr*.34,hr*.2,0,-hr*.3,0);
      A(PB,G6,YL,hr*.085,hr*.17,hr*.14,hr*.04,hr*.12,s*hr*.24,s*.8,0,0);A(PB,G6,YL,hr*.085,hr*.17,hr*.14,hr*.04,-hr*.1,s*hr*.24,-s*.8,0,0);A(PB,G6,0xffe27a,hr*.08,hr*.08,hr*.08,hr*.05,0,s*hr*.16);
      A(PB,TOR16,RD,hr*.17,hr*.17,hr*.1,0,-hr*.02,0,PI/2,0,0);kMesh(PB,p0,0,0,0,0);K.braid.push(p0);
      var p1=new T.Group();p1.position.y=-hr*.55;p1.userData.s=s;p1.userData.k=1;p0.add(p1);var QB=kB();A(QB,G8,HC,hr*.22,hr*.36,hr*.22,0,-hr*.32,0);A(QB,G6,HC2,hr*.12,hr*.2,hr*.12,0,-hr*.68,0);kMesh(QB,p1,0,0,0,0);K.braid.push(p1)})}
    // arms: sleeve puff, skin arm, fist with finger bumps and thumb
    K.arms=[];[1,-1].forEach(function(s){var sh2=new T.Group();sh2.position.set(0,sy-hy,s*sz);tr.add(sh2);var AB=kB();
      A(AB,CYT(.037,.031),SK,1,.16,1,0,-.085,0);A(AB,G8,boy?TEE:DR,.062,.056,.062,0,-.008,0);A(AB,TOR16,boy?0xe64e33:WH,.05,.05,.05,0,-.045,0,PI/2,0,0);
      A(AB,G8,SK,.043,.04,.041,.004,-.2,0);var q;for(q=0;q<4;q++)A(AB,G6,SK,.016,.016,.016,.028,-.212,(q-1.5)*.017);A(AB,G6,SK,.015,.02,.015,.016,-.19,-s*.035);
      kMesh(AB,sh2,0,0,0,0);K.arms.push(sh2)});
    // rest pose
    K.arms[0].rotation.z=.1;K.arms[1].rotation.z=-.1;K.arms[0].rotation.x=-.12;K.arms[1].rotation.x=.12;
    K.lt=null;K.pmv=0;K.stopT=-9;K.surT=-9;K.chT=-9;K.pc=0;K.pd=0;K.sur=0;K.joy=0;K.opn=0;K.sm=0;return K}
  var kGirl=makeKid(false),kBoy=makeKid(true);
  // bull/dragon emotions (same events as animKid: stop -> settle, contour closed -> surprise, cheer -> stretch/land); state is tracked every frame, so switching hero never fires a stale reaction
  var EM={init:0,pmv:0,pd:0,stopT:-9,surT:-9,stp:0,sur:0};
  function emoStep(t,mv,done){if(!EM.init){EM.init=1;EM.pmv=mv;EM.pd=done?1:0}
    if(EM.pmv>.45&&mv<=.45)EM.stopT=t;EM.pmv=mv;if(done&&!EM.pd)EM.surT=t;EM.pd=done?1:0;
    var st=t-EM.stopT,su=t-EM.surT;EM.stp=st>=0&&st<.5?Math.sin(st/.5*Math.PI):0;var sp=su>=0&&su<.7?Math.sin(Math.min(1,su/.7)*Math.PI):0;EM.sur=Math.min(1,(sp+EM.stp*.5)*1.3)}
  function esm(x){return x<0?0:x>1?1:x*x*(3-2*x)}
  function animKid(K,S,t,ph,mv,jump,cheer,talk,done,hh){K.g.visible=true;var boy=K.boy,hr=K.hr;
    var dt=K.lt==null?.016:Math.min(.1,Math.max(0,t-K.lt));K.lt=t;if(dt>.2)dt=.016;var kk=Math.min(1,dt*10);
    // events: stop (walk->idle), closing the contour (done rising), cheer start (spin)
    if(K.pmv>.45&&mv<=.45)K.stopT=t;K.pmv=mv;if(done&&!K.pd)K.surT=t;K.pd=done?1:0;if(cheer&&!K.pc)K.chT=t;K.pc=cheer?1:0;
    var st=t-K.stopT,su=t-K.surT,stp=st<.5?Math.sin(st/.5*Math.PI):0,surp=(su<.7?Math.sin(Math.min(1,su/.7)*Math.PI):0)+stp*.5,idle=1-Math.min(1,mv*2);
    // greeting wave while idle
    var wc=(t+3)%9,wv=(mv<.1&&!cheer&&!done&&wc<1.9)?Math.min(1,wc*4)*Math.min(1,(1.9-wc)*4):0;
    var joyT=cheer?1:wv*.7,surT=Math.min(1,surp*1.3),opT=Math.max(cheer?.75:0,surT*.9,talk?.35+.4*Math.abs(Math.sin(t*10)):0,wv*.2);
    K.joy+=(joyT-K.joy)*kk;K.sur+=(surT-K.sur)*kk;K.opn+=(opT-K.opn)*Math.min(1,dt*18);
    // jump squash & stretch, landing squash
    var q=Math.min(1,jump*5),land=cheer&&jump<.012?.05:0;
    var sc=(done?1.5:2.1)*hh*(boy?1.15:1.05);K.g.position.set(S.hero[0],jump*2.1*hh,S.hero[1]);K.g.rotation.y=-S.yaw;K.g.scale.set(sc*(1-q*.06+land+stp*.02),sc*(1+q*.1-land*1.2-stp*.04),sc*(1-q*.06+land+stp*.02));
    // spin of joy (1 turn, eased), finishes smoothly even if cheer ends
    var sp=(t-K.chT)/.95;K.b.rotation.y=sp>=0&&sp<1?Math.PI*2*esm(sp):0;
    var bob=Math.abs(Math.sin(ph))*.04*mv;K.b.position.y=bob+Math.sin(t*2)*.004*(1-mv);K.b.rotation.x=Math.sin(ph)*.04*mv;K.b.rotation.z=Math.sin(t*.8)*.014*idle+Math.sin(ph)*.035*mv;
    // legs and arms
    var sw=Math.sin(ph)*mv;K.legs[0].rotation.z=-sw*.7;K.legs[1].rotation.z=sw*.7;
    K.tr.rotation.z=-.07*mv+stp*.12;K.tr.rotation.y=Math.sin(ph)*.1*mv;K.tr.rotation.x=Math.sin(ph)*.03*mv;K.tr.scale.y=1+Math.sin(t*2.1)*.012*idle-stp*.03;
    var a0=sw*.85,a1=-sw*.85,x0=-.12,x1=.12;
    if(idle>.5){a0=.1+Math.sin(t*1.7)*.03;a1=-.1-Math.sin(t*1.7)*.03}
    a0+=stp*.55;a1+=stp*.55;x0-=stp*.25;x1+=stp*.25;
    if(wv>0){a0+=(2.5+Math.sin(t*11)*.2-a0)*wv;x0+=(.8-x0)*wv}
    if(K.sur>.02&&!cheer){a0+=K.sur*.95;a1+=K.sur*.95;x0-=K.sur*.35;x1+=K.sur*.35}
    if(cheer){var fl=Math.sin(t*14)*.14;a0=2.9+fl;a1=2.9-fl;x0=1.0;x1=-1.0}
    K.arms[0].rotation.z=a0;K.arms[1].rotation.z=a1;K.arms[0].rotation.x=x0;K.arms[1].rotation.x=x1;
    // head and face
    K.head.rotation.z=(talk?Math.sin(t*9)*.05:0)+(cheer?-.1:0)+wv*.1-Math.sin(ph-.9)*.04*mv;K.head.rotation.y=Math.sin(t*.9)*.2*idle*(1-wv)-wv*.15;K.head.rotation.x=-stp*.08+(cheer?-.12:0);
    var gz=(1-wv)*idle*(1-K.joy),gx=Math.sin(t*.55)*.045*gz,gy=Math.sin(t*.37+1)*.025*gz;K.eyes.forEach(function(e){e.position.z=e.userData.s*hr*.42+gx*hr*4;e.position.y=-hr*.06+gy*hr*4});
    var bl=((t%3.2)<.12||((t+1.1)%7.3)<.1)?.12:1,ey=(1+K.sur*.3)*bl,ex=1+K.sur*.15;K.eyes.forEach(function(e){e.scale.set(ex,ey,ex);e.visible=K.joy<.55});K.arcs.forEach(function(a){a.visible=K.joy>=.55});
    K.brows.forEach(function(br){br.position.y=br.userData.by+hr*(.12*K.sur+.05*K.joy);br.rotation.x=br.userData.s*(.15*K.sur-.08*K.joy)});
    var om=K.opn>.12;K.mouth.visible=om;K.smile.visible=!om;K.smile.scale.setScalar(1+K.joy*.35);
    if(om){K.mouth.scale.set(hr*.06,hr*(.03+.13*K.opn),hr*(.1+.1*K.joy*(1-K.sur)+.04*(1-K.sur)));}
    if(K.hat){K.hat.position.y=hr*.42+Math.abs(Math.sin(ph))*.012*mv+jump*.1;K.hat.rotation.z=.08-Math.sin(ph)*.04*mv}
    if(K.skirt){var s2=1+Math.sin(ph*2)*.03*mv+jump*.6;K.skirt.scale.set(s2,1-jump*.5,s2)}
    if(K.bag){K.bag.rotation.z=Math.sin(ph-.5)*.05*mv}
    K.braid.forEach(function(sg){var u=sg.userData,k=u.k,sd=u.s;sg.rotation.z=-.1*mv+Math.sin(ph-.7-k*.55)*.2*mv+Math.sin(t*2.3+k+sd)*.035*(1-mv*.5)+(cheer?Math.sin(t*12-k)*.3:0)-jump*.8+stp*.1;sg.rotation.x=-sd*(.06+jump*.9+K.joy*.12+Math.abs(Math.sin(ph))*.1*mv+Math.sin(t*1.9+k*.8+sd)*.03)})}
  // helpers: when the house is built, the other three heroes gather around it (idle clones)
  var HLP={bull:bull.clone(true),dragon:drg.clone(true),girl:kGirl.g.clone(true),boy:kBoy.g.clone(true)},HSC={bull:2.1,dragon:2.1*DS,girl:2.1*.85*1.05,boy:2.1*.85*1.15};
  Object.keys(HLP).forEach(function(k){HLP[k].visible=false;scene.add(HLP[k])});
  function placeHelpers(S,t){var P=S.pts,n=P.length,cur=S.skin||'bull',order=['bull','dragon','girl','boy'],show=S.done&&n>2&&(cur==='girl'||cur==='boy'),cx=0,cz=0,i;
    if(!show){order.forEach(function(k){HLP[k].visible=false});if(HM)HM.lt=null;return}
    P.forEach(function(q){cx+=q[0];cz+=q[1]});cx/=n;cz/=n;var ci=1;
    if(HM){HM.update(Math.min(.1,Math.max(0,t-(HM.lt==null?t:HM.lt))));HM.lt=t}
    order.forEach(function(k){var h=HLP[k];if(k===cur){h.visible=false;return}var q=P[ci%n];ci++;var dx=q[0]-cx,dz=q[1]-cz,L=Math.hypot(dx,dz)||1,px=q[0]+dx/L*1.3,pz=q[1]+dz/L*1.3;
      h.visible=true;h.position.set(px,Math.abs(Math.sin(t*3.2+ci))*.18,pz);h.rotation.y=-Math.atan2(cz-pz,cx-px);h.scale.setScalar(HSC[k]*.8)})}
  // optional real model (Quaternius Bull, CC0): falls back to procedural bull above
  var MR=new T.Group();scene.add(MR);MR.visible=false;var MD={on:false,mixer:null,act:{},cur:null,headEnd:null,headB:null,lastT:null,lastCheer:0,idleT:0,idleN:0,hatAnchor:null};
  var BGU=null,SKU=null,HM=null;
  function smooth(o){if(!BGU||!o.isMesh)return;try{var g=o.geometry.clone();g.deleteAttribute('normal');g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');var m=BGU.mergeVertices(g,1e-3);m.computeVertexNormals();o.geometry=m}catch(e){}}
  function setupModel(g){var m=g.scene,inner=new T.Group();inner.rotation.y=Math.PI/2;inner.scale.setScalar(.46);inner.position.y=.03;inner.add(m);MR.add(inner);
    var cols={Main:0x6a4430,Main_Light:0x9a7050,Muzzle:0xa07f6d,Hooves:0x1a1410,Horns:0xefe4c8};
    m.traverse(function(o){if(o.isMesh){smooth(o);o.castShadow=true;o.frustumCulled=false;var mt=o.material.clone();if(cols[mt.name]!=null)mt.color.setHex(cols[mt.name]);mt.roughness=mt.name==='Eye_Black'?.1:(mt.name==='Horns'?.4:.85);mt.metalness=0;mt.map=null;o.material=mt}});
    MD.mixer=new T.AnimationMixer(m);['Idle','Idle_2','Idle_Headlow','Walk','Gallop','Gallop_Jump','Eating'].forEach(function(n){var c=T.AnimationClip.findByName(g.animations,n);if(c)MD.act[n]=MD.mixer.clipAction(c)});
    MD.act.Gallop_Jump&&(MD.act.Gallop_Jump.setLoop(T.LoopOnce,1),MD.act.Gallop_Jump.clampWhenFinished=false);
    MD.headB=m.getObjectByName('Head');MD.headEnd=m.getObjectByName('Head_end');
    if(MD.act.Idle){MD.act.Idle.play();MD.cur='Idle'}
    MR.visible=true;MR.updateMatrixWorld(true);
    if(MD.headB){var ws=new T.Vector3();MD.headB.getWorldScale(ws);var wq=new T.Quaternion();MD.headB.getWorldQuaternion(wq);var anc=new T.Group();anc.scale.setScalar(1/ws.x);anc.quaternion.copy(wq).invert();
      var hv=new T.Vector3(),he=new T.Vector3();MD.headB.getWorldPosition(hv);if(MD.headEnd)MD.headEnd.getWorldPosition(he);var topW=hv.clone();topW.y+=.2;topW.add(he.clone().sub(hv).multiplyScalar(.15));
      anc.position.copy(MD.headB.worldToLocal(topW.clone()));MD.headB.add(anc);MD.hatAnchor=anc;
      var h2=new T.Mesh(new T.SphereGeometry(.17,24,14,0,Math.PI*2,0,Math.PI/2),mA);h2.castShadow=true;anc.add(h2);var b2=new T.Mesh(new T.CylinderGeometry(.21,.21,.03,28),mA);b2.scale.set(1.15,1,1);b2.position.y=-.005;anc.add(b2)}
    try{if(SKU){var hb=SKU.clone(m),hw=new T.Group(),hi=new T.Group();hi.rotation.y=Math.PI/2;hi.scale.setScalar(.46);hi.position.y=.03;hi.add(hb);hw.add(hi);hb.traverse(function(o){if(o.isMesh)o.frustumCulled=false});
      HM=new T.AnimationMixer(hb);var ic=T.AnimationClip.findByName(g.animations,'Idle');if(ic)HM.clipAction(ic).play();
      scene.remove(HLP.bull);HLP.bull=hw;HSC.bull=1;hw.visible=false;scene.add(hw)}}catch(e){HM=null}
    MD.on=true;bull.visible=false}
  try{Promise.all([import('./vendor/GLTFLoader.js'),import('./vendor/BufferGeometryUtils.js'),import('./vendor/SkeletonUtils.js').catch(function(){return null})]).then(function(ms){var mod=ms[0];BGU=ms[1];SKU=ms[2];new mod.GLTFLoader().load('models/bull.glb',function(g){try{setupModel(g)}catch(e){MD.on=false;bull.visible=true;MR.visible=false}},undefined,function(){})}).catch(function(){})}catch(e){}
  function playM(n,fade,once){var a=MD.act[n];if(!a||MD.cur===n&&!once)return;var from=MD.act[MD.cur];a.reset().fadeIn(fade).play();if(from&&from!==a)from.fadeOut(fade);MD.cur=n}
  // flame shader + breath
  var flMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:{value:0},uI:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUv;uniform float uT;uniform float uI;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}'+
    'void main(){vec2 uv=vUv;float x=(uv.x-.5)*2.;float y=uv.y;float w=.98*pow(max(1.-y,0.),.5)*smoothstep(0.,.1,y)+.03;float q=fbm(vec2(uv.x*3.6,uv.y*2.8-uT*3.));float wob=(fbm(vec2(uv.y*3.5-uT*1.6,uT*.7))-.5)*1.1*y;float edge=abs(x+wob)+(q-.5)*.7*y;float m=1.-smoothstep(w*.15,w,edge);float hh=m*(1.-y*.75)+(q-.5)*.9*y;hh=clamp(hh*1.15,0.,1.);'+
    'vec3 c=mix(vec3(.75,.05,0.),vec3(1.,.42,.02),smoothstep(.15,.45,hh));c=mix(c,vec3(1.,.82,.25),smoothstep(.5,.8,hh));c=mix(c,vec3(1.,.95,.7),smoothstep(.88,1.,hh));float a=smoothstep(.1,.32,hh)*uI;gl_FragColor=vec4(c*a*1.05,a);}'});
  var flames=[0,1].map(function(){var m=new T.Mesh(new T.PlaneGeometry(1,1),flMat);m.visible=false;m.renderOrder=5;scene.add(m);return m});
  var steam=[];for(var si=0;si<9;si++){var sp=new T.Sprite(new T.SpriteMaterial({map:null,transparent:true,depthWrite:false,opacity:0}));sp.visible=false;scene.add(sp);steam.push(sp)}
  function glowTex(c0,c1){var c=document.createElement('canvas');c.width=c.height=64;var g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c0);r.addColorStop(.45,c1);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
  var dtex=glowTex('rgba(235,246,238,.8)','rgba(235,246,238,.3)'),stex=glowTex('rgba(240,248,250,.9)','rgba(230,240,245,.35)');steam.forEach(function(q){q.material.map=stex});
  var dust=[];for(var i=0;i<10;i++){var d=new T.Sprite(new T.SpriteMaterial({map:dtex,transparent:true,depthWrite:false}));d.visible=false;scene.add(d);dust.push(d)}
  // path / poles / roof
  var pathG=new T.Group();scene.add(pathG);var mPath=new T.MeshBasicMaterial({color:0xffc15a}),mGlow=new T.MeshBasicMaterial({color:0xff9a1f,transparent:true,opacity:.28,depthWrite:false});
  var BOX=new T.BoxGeometry(1,1,1);
  function seg(a,b,par){var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.02)return;var m=new T.Mesh(BOX,mPath);m.scale.set(L,.03,.16);m.position.set((a[0]+b[0])/2,.03,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(dz,dx);par.add(m);var g=new T.Mesh(BOX,mGlow);g.scale.set(L,.02,.55);g.position.copy(m.position);g.position.y=.02;g.rotation.y=m.rotation.y;par.add(g)}
  var polesG=new T.Group();scene.add(polesG);var roofG=new T.Group();scene.add(roofG);
  var cache='',startP=[];var live=new T.Group();scene.add(live);var ring=new T.Mesh(new T.TorusGeometry(.6,.05,8,40),new T.MeshBasicMaterial({color:0xffb84d}));ring.rotation.x=Math.PI/2;ring.position.y=.04;scene.add(ring);
  function disposeG(g){while(g.children.length){var c=g.children.pop();if(c.geometry&&c.geometry!==BOX&&c.geometry!==SP)c.geometry.dispose&&c.geometry.dispose()}}
  var PM=new T.SphereGeometry(.14,16,12),PC=new T.CylinderGeometry(.025,.025,1,6);
  // kid mode: the measured contour turns into a toy house (walls, roof, door, windows, chimney)
  function toyHouse(P,grp,bld){var n=P.length,cx=0,cz=0,A=0,i;P.forEach(function(q){cx+=q[0];cz+=q[1]});cx/=n;cz/=n;for(i=0;i<n;i++){var a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A)/2;
    var wh=Math.max(.6,Math.min(1.6,.22*Math.sqrt(A))),ap=wh+Math.max(.4,Math.min(1.1,.13*Math.sqrt(A)));
    var mW=new T.MeshStandardMaterial({color:0xfff1c9,roughness:.8,side:T.DoubleSide,flatShading:true}),mR=new T.MeshStandardMaterial({color:0xd8553f,roughness:.7,side:T.DoubleSide,flatShading:true}),mDr=new T.MeshStandardMaterial({color:0x7a4a2a,roughness:.7}),mWn=new T.MeshStandardMaterial({color:0xfff2a8,emissive:0xffd75a,emissiveIntensity:.8,roughness:.4}),mCh=new T.MeshStandardMaterial({color:0x8a3a2a,roughness:.8});
    if(bld==='tent'){var tap=Math.max(1.3,Math.min(3,.9*Math.sqrt(A)+.4)),tp=[],tuv=[],tb=0,tl=0,ts=[];
      for(i=0;i<n;i++){var a3=P[i],b3=P[(i+1)%n];tp.push(a3[0],0,a3[1],b3[0],0,b3[1],cx,tap,cz);tuv.push(0,0,1,0,.5,1);var L3=Math.hypot(b3[0]-a3[0],b3[1]-a3[1]);ts.push([a3,b3,L3]);if(L3>tl){tl=L3;tb=i}}
      var tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tp,3));tg.setAttribute('uv',new T.Float32BufferAttribute(tuv,2));tg.computeVertexNormals();
      var tc=document.createElement('canvas');tc.width=tc.height=128;var tx=tc.getContext('2d');tx.fillStyle='#8c8196';tx.fillRect(0,0,128,128);tx.fillStyle='#ffffff';[[24,30],[80,22],[56,62],[104,70],[30,98],[76,104]].forEach(function(q){tx.beginPath();for(var k=0;k<10;k++){var rr=k%2?5:11,an=-Math.PI/2+k*Math.PI/5;tx.lineTo(q[0]+Math.cos(an)*rr,q[1]+Math.sin(an)*rr)}tx.closePath();tx.fill()});
      var tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;var tm=new T.Mesh(tg,new T.MeshStandardMaterial({map:tt,roughness:.85,side:T.DoubleSide}));tm.castShadow=true;grp.add(tm);
      var tsd=ts[tb],tdx=tsd[1][0]-tsd[0][0],tdz=tsd[1][1]-tsd[0][1],tL=tsd[2]||1,tux=tdx/tL,tuz=tdz/tL,tnx=-tuz,tnz=tux,tmx=tsd[0][0]+tdx*.5,tmz=tsd[0][1]+tdz*.5;if((tmx+tnx-cx)*(tmx+tnx-cx)+(tmz+tnz-cz)*(tmz+tnz-cz)<(tmx-cx)*(tmx-cx)+(tmz-cz)*(tmz-cz)){tnx=-tnx;tnz=-tnz}
      var fl=new T.Mesh(BOX,mDr);fl.scale.set(Math.min(.6,tL*.3),Math.min(1,tap*.45),.05);fl.position.set(tmx+tnx*.1*(tap/ tap),Math.min(1,tap*.45)/2,tmz+tnz*.1);fl.rotation.y=-Math.atan2(tuz,tux);grp.add(fl);
      var tip=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshStandardMaterial({color:0xffffff,roughness:.5}));tip.position.set(cx,tap+.03,cz);grp.add(tip);return}
    var wp=[],rp=[],best=0,bl=0,sides=[];
    for(i=0;i<n;i++){var a2=P[i],b2=P[(i+1)%n];wp.push(a2[0],0,a2[1],b2[0],0,b2[1],b2[0],wh,b2[1],a2[0],0,a2[1],b2[0],wh,b2[1],a2[0],wh,a2[1]);rp.push(a2[0],wh,a2[1],b2[0],wh,b2[1],cx,ap,cz);var L=Math.hypot(b2[0]-a2[0],b2[1]-a2[1]);sides.push([a2,b2,L]);if(L>bl){bl=L;best=i}}
    var g1=new T.BufferGeometry();g1.setAttribute('position',new T.Float32BufferAttribute(wp,3));g1.computeVertexNormals();var m1=new T.Mesh(g1,mW);m1.castShadow=true;grp.add(m1);
    var g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(rp,3));g2.computeVertexNormals();var m2=new T.Mesh(g2,mR);m2.castShadow=true;grp.add(m2);
    function onSide(sd,t,w,h,y,mat,dep){var d=[sd[1][0]-sd[0][0],sd[1][1]-sd[0][1]],L=sd[2]||1,ux=d[0]/L,uz=d[1]/L,nx=-uz,nz=ux,mx=sd[0][0]+d[0]*t,mz=sd[0][1]+d[1]*t;if((mx+nx-cx)*(mx+nx-cx)+(mz+nz-cz)*(mz+nz-cz)<(mx-cx)*(mx-cx)+(mz-cz)*(mz-cz)){nx=-nx;nz=-nz}
      var bx=new T.Mesh(BOX,mat);bx.scale.set(w,h,dep);bx.position.set(mx+nx*dep*.45,y+h/2,mz+nz*dep*.45);bx.rotation.y=-Math.atan2(uz,ux);grp.add(bx)}
    var sd=sides[best];onSide(sd,.5,Math.min(.5,sd[2]*.3),Math.min(.8,wh*.62),0,mDr,.08);
    sides.forEach(function(q,k){if(q[2]>1.6){var wy=wh*.45,ww=Math.min(.34,q[2]*.14);if(k===best){onSide(q,.18,ww,ww,wy,mWn,.06);onSide(q,.82,ww,ww,wy,mWn,.06)}else onSide(q,.5,ww,ww,wy,mWn,.06)}});
    var ch=new T.Mesh(BOX,mCh);ch.scale.set(.28,.6,.28);ch.position.set(cx+(P[0][0]-cx)*.25,ap-.05,cz+(P[0][1]-cz)*.25);ch.castShadow=true;grp.add(ch)}
  function rebuild(S){var P=S.pts,key=(S.skin==='girl'||S.skin==='boy'?'k'+(S.bld||'house'):'a')+P.length+'|'+S.done+'|'+P.map(function(q){return q[0].toFixed(2)+','+q[1].toFixed(2)}).join(';');if(key===cache)return;cache=key;disposeG(pathG);disposeG(polesG);disposeG(roofG);
    var n=P.length;for(var i=0;i<n-1+(S.done?1:0);i++)seg(P[i],P[(i+1)%n],pathG);
    P.forEach(function(q,i){var h=i?1.2:1.7,col=i?0xeef6ef:0xffb84d;var c=new T.Mesh(PC,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));c.scale.set(1,h,1);c.position.set(q[0],h/2,q[1]);polesG.add(c);if(!i)startP=[c];var b=new T.Mesh(PM,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,roughness:.3}));b.position.set(q[0],h,q[1]);b.scale.setScalar(i?1:1.3);b.castShadow=true;polesG.add(b);if(!i)startP.push(b)});
    if(S.done&&n>2){var sh=new T.Shape();P.forEach(function(q,i){i?sh.lineTo(q[0],-q[1]):sh.moveTo(q[0],-q[1])});sh.closePath();
      var fg=new T.ShapeGeometry(sh);fg.rotateX(-Math.PI/2);var f=new T.Mesh(fg,new T.MeshStandardMaterial({color:0x2fd07a,roughness:.7,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));f.position.y=.02;f.receiveShadow=true;roofG.add(f);
      if(S.skin==='girl'||S.skin==='boy'){toyHouse(P,roofG,S.bld);return}
      var eg=new T.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});eg.rotateX(-Math.PI/2);var w=new T.Mesh(eg,new T.MeshStandardMaterial({color:0xffb84d,roughness:.5,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));roofG.add(w);
      var ed=new T.LineSegments(new T.EdgesGeometry(eg,20),new T.LineBasicMaterial({color:0xffe2a8}));roofG.add(ed)}}
  var cur=new T.Mesh(BOX,mPath),curG=new T.Mesh(BOX,mGlow);scene.add(cur);scene.add(curG);
  var W0=0,H0=0,rcache=0;
  function resize(w,h,dpr){W0=w;H0=h;R.setPixelRatio(Math.min(dpr||1,dprCap));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  var tvN=new T.Vector3(),tvF=new T.Vector3(),tvH=new T.Vector3(),tvS=new T.Vector3(),tvS2=new T.Vector3(),ok=true,fireI=0,lastT=null,qLv=0,ft=0,fN=0,pT=0,dprCap=2,headLag=0;
  function adapt(){var n=performance.now();if(pT){var d=n-pT;if(d<250){ft+=d;fN++;if(fN>=60){var av=ft/fN;ft=0;fN=0;if(av>23&&qLv<3){qLv++;if(qLv===1)dprCap=1.5;else if(qLv===2){dprCap=1;if(sky){sky.visible=false;scene.background=new T.Color(PAL.hor)}}else{R.shadowMap.enabled=false;sun.castShadow=false;if(blob)blob.visible=true;scene.traverse(function(o){if(o.material)o.material.needsUpdate=true})}rcache=-1}}}}pT=n}
  // mission reward: golden star floating over the finished toy building (S.star = seconds since the party started, <0 = hidden)
  var starM=null;
  function starUpdate(S){if(!starM){var sh=new T.Shape(),k;for(k=0;k<10;k++){var a=k*Math.PI/5,r=k%2?.23:.5;if(k)sh.lineTo(Math.sin(a)*r,Math.cos(a)*r);else sh.moveTo(Math.sin(a)*r,Math.cos(a)*r)}sh.closePath();starM=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0xffd84a,side:T.DoubleSide}));starM.visible=false;scene.add(starM)}
    var on=S.done&&S.star!=null&&S.star>=0&&S.pts.length>2;starM.visible=on;if(!on)return;var P=S.pts,n=P.length,cx=0,cz=0,A=0,i;P.forEach(function(q){cx+=q[0];cz+=q[1]});cx/=n;cz/=n;for(i=0;i<n;i++){var a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A)/2;var sq=Math.sqrt(A),kid=S.skin==='girl'||S.skin==='boy',hh=kid?(S.bld==='tent'?Math.max(1.3,Math.min(3,.9*sq+.4)):Math.max(.6,Math.min(1.6,.22*sq))+Math.max(.4,Math.min(1.1,.13*sq))):1.1,k2=Math.min(1,S.star*2.2),sc=(.5+.16*Math.min(sq,6))*(k2<1?gEase(k2):1);
    starM.position.set(cx,hh+.7+sc*.5+(S.rm?0:Math.sin(S.t*2.4)*.12),cz);starM.rotation.y=S.rm?0:S.t*1.8;starM.scale.setScalar(Math.max(.01,sc))}
  function gEase(x){return 1+2.5*Math.pow(x-1,3)+1.5*Math.pow(x-1,2)}

  // speech bubble as a 3D sprite over the hero's head (S.say={text,t0,ttl,kid}); one Sprite + CanvasTexture, redrawn only when the text changes
  var BS=3,bubS=null,bubC=null,bubX=null,bubTx=null,bubKey='',bubOk=true,BUBH={bull:2.6,dragon:2.2,girl:1.95,boy:2.1};
  function bubDraw(text,kid){var W2=512,H2=256,g=bubX,fs=kid?50:38,lines,i,maxW=W2-70;g.setTransform(BS,0,0,BS,0,0);g.clearRect(0,0,W2,H2);g.imageSmoothingEnabled=true;
    for(;;){g.font='700 '+fs+'px ui-rounded,"SF Pro Rounded",system-ui,-apple-system,Segoe UI,Arial,sans-serif';var ws=String(text).split(' ');lines=[];var cu='';for(i=0;i<ws.length;i++){var tt=cu?cu+' '+ws[i]:ws[i];if(g.measureText(tt).width>maxW&&cu){lines.push(cu);cu=ws[i]}else cu=tt}lines.push(cu);if(lines.length*fs*1.22<=H2-70||fs<=18)break;fs-=2}
    var lh=fs*1.22,bw=0;lines.forEach(function(l){bw=Math.max(bw,g.measureText(l).width)});bw=Math.min(W2-8,bw+44);var bh=lines.length*lh+26,tail=30,bx=(W2-bw)/2,by=H2-tail-4-bh,r=kid?30:24,cx=W2/2;
    g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#0f3321';g.fillStyle='rgba(255,255,255,.98)';
    g.beginPath();g.moveTo(bx+r,by);g.lineTo(bx+bw-r,by);g.quadraticCurveTo(bx+bw,by,bx+bw,by+r);g.lineTo(bx+bw,by+bh-r);g.quadraticCurveTo(bx+bw,by+bh,bx+bw-r,by+bh);g.lineTo(cx+16,by+bh);g.lineTo(cx,by+bh+tail);g.lineTo(cx-16,by+bh);g.lineTo(bx+r,by+bh);g.quadraticCurveTo(bx,by+bh,bx,by+bh-r);g.lineTo(bx,by+r);g.quadraticCurveTo(bx,by,bx+r,by);g.closePath();g.fill();g.stroke();
    g.fillStyle='#0f3321';g.textAlign='center';g.textBaseline='middle';lines.forEach(function(l,k){g.fillText(l,cx,by+13+lh*(k+.5))});bubTx.needsUpdate=true}
  function bubUpdate(S){var y=S.say;
    if(!y||!y.text){if(bubS)bubS.visible=false;return}
    if(!bubS){bubC=document.createElement('canvas');bubC.width=512*BS;bubC.height=256*BS;bubX=bubC.getContext('2d');bubTx=new T.CanvasTexture(bubC);bubTx.colorSpace=T.SRGBColorSpace;bubTx.generateMipmaps=true;bubTx.minFilter=T.LinearMipmapLinearFilter;bubTx.magFilter=T.LinearFilter;try{bubTx.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())}catch(e){}
      bubS=new T.Sprite(new T.SpriteMaterial({map:bubTx,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));bubS.center.set(.5,0);bubS.renderOrder=20;scene.add(bubS)}
    var k=y.text+'|'+(y.kid?1:0);if(k!==bubKey){bubKey=k;bubDraw(y.text,y.kid)}
    var age=S.t-y.t0,rem=y.ttl-age;if(age<0||rem<=0){bubS.visible=false;return}
    var a=Math.min(1,age/.22),o=Math.min(1,rem/.25),e=S.rm?1:gEase(a),sc=(S.rm?1:Math.max(.01,e))*(o<1&&!S.rm?(.85+.15*o):1);
    var key=S.skin==='dragon'?'dragon':S.skin==='girl'?'girl':S.skin==='boy'?'boy':'bull',hh=BUBH[key]*((S.done&&key==='bull')?.72:1)+(S.jump||0)*(key==='bull'?2.1:key==='dragon'?2.1*DS:1.8);
    var ww=(y.kid?4.2:3.4)*sc;bubS.scale.set(ww,ww/2,1);bubS.position.set(S.hero[0],hh+.05,S.hero[1]);bubS.material.opacity=Math.min(a*1.6,1)*o;bubS.visible=true}
  function bubSafe(S){if(!bubOk)return;try{bubUpdate(S)}catch(e){bubOk=false;try{if(bubS)bubS.visible=false}catch(x){}}}
  function render(S){if(lost)return false;adapt();if(S.W!==W0||S.H!==H0||S.dpr!==rcache){rcache=S.dpr;resize(S.W,S.H,S.dpr)}
    cam.fov=2*Math.atan(S.H/(2*S.F))*180/Math.PI;cam.setViewOffset(S.W,S.H,0,S.H/2-S.oy,S.W,S.H);cam.position.set(S.C[0],S.C[2],S.C[1]);cam.lookAt(S.C[0]+S.fw[0],S.C[2]+S.fw[2],S.C[1]+S.fw[1]);cam.updateProjectionMatrix();
    rebuild(S);roofG.scale.y=S.grow==null?1:Math.max(.02,S.grow);starUpdate(S);
        // current (live) segment
    var P=S.pts,last=P[P.length-1];if(!S.done&&last){var a=last,b=S.hero,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);cur.visible=curG.visible=L>.02;if(L>.02){cur.scale.set(L,.03,.16);cur.position.set((a[0]+b[0])/2,.03,(a[1]+b[1])/2);cur.rotation.y=-Math.atan2(dz,dx);curG.scale.set(L,.02,.55);curG.position.set(cur.position.x,.02,cur.position.z);curG.rotation.y=cur.rotation.y}}else cur.visible=curG.visible=false;
    if(startP.length){var near=Math.hypot(S.hero[0]-P[0][0],S.hero[1]-P[0][1])<2.6;startP.forEach(function(o){o.visible=!near})}
    ring.position.x=P[0][0];ring.position.z=P[0][1];var pr=1+.12*Math.sin(S.t*4);ring.scale.set(pr,pr,pr);
    // bull
    var t=S.t,mv=S.mv,ph=S.ph,jump=S.jump;emoStep(t,mv,S.done);var eq=Math.min(1,jump*5),eland=S.cheer&&jump<.012?.05:0,ekx=1-eq*.06+eland+EM.stp*.02-EM.sur*.02,eky=1+eq*.1-eland*1.2-EM.stp*.04+EM.sur*.05,ebs=S.done?1.5:2.1;bull.scale.set(ebs*ekx,ebs*eky,ebs*ekx);bull.position.set(S.hero[0],jump*2.1,S.hero[1]);bull.rotation.y=-S.yaw;
    var bob=Math.abs(Math.sin(ph))*.03*mv+Math.sin(t*2.2)*.007*(1-mv);body.position.y=bob;body.rotation.z=Math.sin(ph)*.03*mv;body.position.z=Math.sin(ph)*.025*mv;body.rotation.x=Math.sin(ph*.5)*.02*mv;
    legs.forEach(function(L){var a=ph+L.off,sw=Math.sin(a)*.62*mv,lift=Math.max(0,Math.cos(a));L.hip.rotation.z=-sw;L.knee.rotation.z=(L.fr?-1:1)*((lift*.9*mv)+.12*(S.cheer?1:0))}); 
    var nod=(S.talk?Math.sin(t*9)*.05:0)+EM.stp*.1-EM.sur*.12;headLag+=(Math.sin(ph-.9)*.06*mv-headLag)*.2;head.rotation.z=nod+(S.cheer?.28:0)+headLag;head.rotation.y=Math.sin(t*.9)*.12*(1-mv);
    var bl=(t%3.4)<.12?.15:1,ew=1+EM.sur*.4;eyes.forEach(function(e){e.scale.set(.03*ew,.03*bl*ew,.026*ew)});
    tail.rotation.z=Math.sin(t*3+ph)*(.12+.12*mv);tail.rotation.x=Math.sin(t*2.1)*.1;
    var skin=S.skin==='dragon',kid=S.skin==='girl'||S.skin==='boy';bull.visible=!skin&&!kid&&!MD.on;MR.visible=!skin&&!kid&&MD.on;drg.visible=skin;kGirl.g.visible=false;kBoy.g.visible=false;
    var kAct=kid?(S.skin==='girl'?kGirl:kBoy):null;if(kAct)animKid(kAct,S,t,ph,mv,jump,S.cheer,S.talk,S.done,.85);
    [kGirl,kBoy].forEach(function(k){if(k!==kAct){k.pmv=mv;k.pd=S.done?1:0;k.pc=S.cheer?1:0;k.lt=null;k.sur=0;k.joy=0;k.opn=0}});
    if(skin){drg.position.set(S.hero[0],jump*2.1*DS,S.hero[1]);drg.rotation.y=-S.yaw;drg.scale.set(ebs*DS*ekx,ebs*DS*eky,ebs*DS*ekx);
      dB.position.y=Math.abs(Math.sin(ph))*.06*mv+Math.sin(t*2.2)*.008*(1-mv);dB.rotation.z=Math.sin(ph)*.04*mv;dB.rotation.x=Math.sin(ph*.5)*.03*mv;
      dLegs.forEach(function(L){L.hip.rotation.z=-Math.sin(ph+L.off)*.7*mv});
      dHead.rotation.z=(S.talk?Math.sin(t*9)*.05:0)+(S.cheer?.3:0)+EM.stp*.1-EM.sur*.12+Math.sin(ph-.9)*.06*mv;dHead.rotation.y=Math.sin(t*.9)*.15*(1-mv);
      dTail.rotation.y=Math.sin(t*3+ph)*(.14+.16*mv);dTail.rotation.z=Math.sin(t*2.1)*.05;dTail2.rotation.y=Math.sin(t*3+ph-1.1)*(.22+.22*mv);dTail2.rotation.z=Math.sin(t*2.1-.6)*.1;
      var br=Math.sin(t*1.9);dTor.scale.set(1-br*.008,1+br*.02,1+br*.012);
      dWings.forEach(function(w){var fl=S.cheer?Math.sin(t*13)*.35:Math.sin(t*8+ph)*.12*mv+Math.sin(t*2.2)*.05;w.g.rotation.x=w.sg*(.85+(S.cheer?.5:0)+fl);w.g.rotation.y=0;w.g.rotation.z=.5+EM.sur*.15});
      var dbl=(t%3.4)<.12?.15:1;var dw=1+EM.sur*.3;dHead.children.forEach(function(c){var u=c.userData;if(u&&u.lid)c.scale.y=u.lid*dbl*dw});
      dpI+=((S.cheer&&!S.rm?1:0)-dpI)*.15;dPuff.forEach(function(q,k){var sd=k<2?1:-1,a=(t*1.1+(k%2)*.5)%1;q.visible=dpI>.03;if(!q.visible)return;var sc=.02+.075*a;q.scale.set(sc,sc,sc);q.position.set(.5+.3*a,.0+.14*a,sd*(.05+.08*a));q.material.opacity=.6*(1-a)*dpI})}
    placeHelpers(S,t);
    sun.position.set(S.hero[0]-9,5,S.hero[1]+6);sun.target.position.set(S.hero[0],0,S.hero[1]);sun.target.updateMatrixWorld();
    if(MD.on&&!skin&&!kid){MR.position.set(S.hero[0],0,S.hero[1]);MR.rotation.y=-S.yaw;var mbs=S.done?.75:1;MR.scale.set(mbs*ekx,mbs*eky,mbs*ekx);var md=Math.min(.1,Math.max(0,t-(MD.lastT==null?t:MD.lastT)));MD.lastT=t;
      if(S.cheer&&!MD.lastCheer&&MD.act.Gallop_Jump){playM('Gallop_Jump',.15,true);MD.cheerEnd=t+1.5}MD.lastCheer=S.cheer?1:0;
      var inJump=MD.cheerEnd&&t<MD.cheerEnd;
      if(!inJump){if(mv>.12){playM('Walk',.25);if(MD.act.Walk)MD.act.Walk.timeScale=.85+mv*.3;MD.idleT=t}else{if(MD.cur==='Walk'||MD.cur==='Gallop_Jump'||!MD.cur)playM('Idle',.3);else if(t-MD.idleT>9&&MD.cur==='Idle'){var nx=['Idle_2','Idle_Headlow','Eating'][MD.idleN++%3];playM(nx,.4);MD.idleT=t}else if(t-MD.idleT>5&&MD.cur!=='Idle'&&MD.cur!=='Walk'){playM('Idle',.4);MD.idleT=t}}}
      MD.mixer.update(md)}
    // fire only while celebrating, breath steam otherwise
    var dtm=Math.min(.1,Math.max(0,t-(lastT==null?t:lastT)));lastT=t;fireI+=((S.cheer&&!S.rm?1:0)-fireI)*Math.min(1,dtm*6);flMat.uniforms.uT.value=t;flMat.uniforms.uI.value=fireI;
    head.updateWorldMatrix(true,false);var nose=tvN.set(.48,-.01,0),nfw=tvF.set(1,0,0);if(skin){dMouth.getWorldPosition(nose);dHead.getWorldPosition(tvH);nfw.copy(nose).sub(tvH).normalize()}else if(MD.on&&MD.headEnd){MD.headEnd.getWorldPosition(nose);MD.headB.getWorldPosition(tvH);nfw.copy(nose).sub(tvH).normalize();nose.y-=.02}else face.localToWorld(nose);
    flames.forEach(function(m,k){m.visible=fireI>.02&&k===0&&!kid;if(!m.visible)return;var sz=.6*fireI;m.scale.set(sz*1.0,sz*1.15,1);m.position.set(nose.x,nose.y+sz*.45,nose.z);m.quaternion.copy(cam.quaternion)});
    var i;for(i=0;i<steam.length;i++){var q=steam[i];if(S.rm||kid){q.visible=false;continue}var a3=((t*.55+i/steam.length)%1);q.visible=true;var hv=tvS.set(.48+a3*.45,-.01+a3*.1,(i%2?.036:-.036)+Math.sin(a3*5+i)*.05);if(MD.on||skin){hv.copy(nose).addScaledVector(nfw,a3*.9).add(tvS2.set(0,a3*.12,(i%2?.04:-.04)+Math.sin(a3*5+i)*.06))}else face.localToWorld(hv);q.position.copy(hv);var ss=(.12+a3*.5);q.scale.set(ss,ss,1);q.material.opacity=Math.sin(a3*Math.PI)*.22*(S.cheer?.4:1)}
    // dust
    var fx=S.fx||[];for(i=0;i<dust.length;i++){var dd=dust[i],f=fx[fx.length-1-i];if(!f){dd.visible=false;continue}var aa=(t-f.t)/.7;if(aa<0||aa>=1){dd.visible=false;continue}dd.visible=true;dd.position.set(f.x,.12+aa*.5,f.y);var ds=.25+aa*.7;dd.scale.set(ds,ds,1);dd.material.opacity=.45*(1-aa)}
    if(sky&&sky.visible)sky.position.copy(cam.position);
    if(blob&&blob.visible){var bk=skin?DS:(kid?.85:1),bs=(S.done?1.5:2.1)/2.1*bk;blob.position.x=S.hero[0];blob.position.z=S.hero[1];blob.rotation.y=-S.yaw;if(kid)blob.scale.set(1.5*bs,1,1.5*bs);else blob.scale.set(2.8*bs,1,1.7*bs)}
    bubSafe(S);
    R.render(scene,cam);return true}
  return{render:render,bubbleOk:function(){return bubOk},isLost:function(){return lost},dispose:function(){try{if(bubTx)bubTx.dispose();if(bubS)bubS.material.dispose()}catch(e){}R.dispose()}}
}
