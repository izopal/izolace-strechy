import*as T from './vendor/three.module.js';
/* 3D scene for the "Hra" tool. Plan coords: x east, y south (metres). Three: X=x, Y=up, Z=y. */
export function create(canvas){
  var R=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  var lost=false;canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();lost=true},false);
  var scene=new T.Scene();scene.background=new T.Color(0x0b2a3a);scene.fog=new T.Fog(0x0b2a3a,20,80);
  var cam=new T.PerspectiveCamera(50,1,.2,200);
  // environment (soft sky/ground gradient for reflections)
  (function(){try{var c=document.createElement('canvas');c.width=16;c.height=256;var g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#9fd8ff');gr.addColorStop(.45,'#dff3ea');gr.addColorStop(.5,'#6a8f7c');gr.addColorStop(1,'#10382a');g.fillStyle=gr;g.fillRect(0,0,16,256);var tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;var es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.MeshBasicMaterial({map:tx,side:T.BackSide})));var pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.04).texture;scene.environmentIntensity=.55;pm.dispose()}catch(e){}})();
  // lights
  scene.add(new T.HemisphereLight(0xcfeede,0x06201a,.55));
  var sun=new T.DirectionalLight(0xffe4b8,2.0);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);var sc=sun.shadow.camera;sc.left=-5;sc.right=5;sc.top=5;sc.bottom=-5;sc.near=1;sc.far=30;sun.shadow.bias=-.0004;sun.shadow.radius=3;scene.add(sun);scene.add(sun.target);
  var rim=new T.DirectionalLight(0x6cffd0,1.1);rim.position.set(6,5,-8);scene.add(rim);
  // ground
  var gtex=(function(){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),r=g.createRadialGradient(128,128,10,128,128,128);r.addColorStop(0,'#1d6a4c');r.addColorStop(1,'#07241a');g.fillStyle=r;g.fillRect(0,0,256,256);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
  var ground=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({map:gtex,roughness:.95,metalness:0}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  var grid1=new T.GridHelper(120,120,0x7fe8c0,0x7fe8c0);grid1.material.transparent=true;grid1.material.opacity=.07;grid1.position.y=.01;scene.add(grid1);
  var grid5=new T.GridHelper(120,24,0xbff5df,0xbff5df);grid5.material.transparent=true;grid5.material.opacity=.2;grid5.position.y=.012;scene.add(grid5);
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

  // second hero: green rubber dragon (original toy-like design), chosen by S.skin==='dragon'
  var mDg=M(0x3f8f2e,.5),mDd=M(0x2f7424,.55),mRd=M(0xb8312a,.5),mCy=M(0x4fc3d8,.5),mWh=M(0xffffff,.3),mBk=M(0x0b0b0b,.15),mPk=M(0xe9b3c4,.6),mHt=mA;
  var drg=new T.Group();scene.add(drg);drg.visible=false;var dB=new T.Group();drg.add(dB);
  function D(sx,sy,sz,x,y,z,mat,par,rz,rx){return E(SP,mat,sx,sy,sz,x,y,z,par||dB,rz,rx)}
  D(.5,.34,.31,0,.5,0,mDg);D(.32,.26,.3,.16,.46,0,mDg);D(.3,.2,.27,-.3,.46,0,mDg);
  var dHead=new T.Group();dHead.position.set(.42,.72,0);dB.add(dHead);
  D(.12,.14,.1,.22,-.1,0,mDg,dB);
  D(.26,.24,.26,0,.08,0,mDg,dHead);D(.2,.13,.2,.27,-.03,0,mDg,dHead);D(.09,.06,.12,.43,.02,0,mDg,dHead);
  [1,-1].forEach(function(sg){D(.034,.034,.034,.44,.045,sg*.085,mWh,dHead);
    var ew=D(.04,.08,.065,.205,.15,sg*.115,mWh,dHead);ew.rotation.y=-sg*.55;var pu=D(.03,.06,.045,.222,.15,sg*.118,mBk,dHead);pu.rotation.y=-sg*.55;pu.userData.pupil=1;var hl=D(.012,.014,.014,.247,.175,sg*.1,mWh,dHead);
    var ear=D(.075,.17,.07,-.04,.28,sg*.19,mDg,dHead,-.5,sg*.35);D(.045,.1,.035,-.045,.285,sg*.2,mDd,dHead,-.5,sg*.35)});
  D(.04,.09,.13,.445,-.065,0,mPk,dHead);
  [[0,.3,.07],[-.08,.31,.06],[-.16,.29,.05]].forEach(function(b,i){D(b[2],b[2]*.8,b[2],b[0]+.1-.1*i*0,b[1]-.02,0,mRd,dHead)});
  [[.16,.21,.1],[.02,.3,.075]].forEach(function(b){[1,-1].forEach(function(sg){D(b[2]*.55,b[2]*.55,b[2]*.55,b[0],b[1]-.02,sg*.07,mRd,dHead)})});
  var dHat=new T.Mesh(new T.SphereGeometry(.12,24,14,0,Math.PI*2,0,Math.PI/2),mHt);dHat.position.set(.06,.28,0);dHat.castShadow=true;dHead.add(dHat);var dBr=new T.Mesh(new T.CylinderGeometry(.15,.15,.02,28),mHt);dBr.position.set(.07,.275,0);dBr.scale.set(1.15,1,1);dHead.add(dBr);
  var dMouth=new T.Object3D();dMouth.position.set(.5,-.06,0);dHead.add(dMouth);
  // spine bumps (green ridge + red on the neck) and tail
  for(var bi=0;bi<7;bi++){var bx=.3-bi*.13,by=.8-(bi>2?0:0)+.0;var top=.5+.3*Math.sqrt(Math.max(.02,1-(bx/.5)*(bx/.5)));D(.04,.06-bi*.003,.04,bx,top+.01,0,bi<2?mRd:mDd)}
  var dTail=new T.Group();dTail.position.set(-.42,.5,0);dB.add(dTail);taper([[0,0,0],[-.2,.03,0],[-.38,.16,0],[-.5,.36,0]],.15,.03,mDg,dTail);
  for(var ti=0;ti<4;ti++){var tx=-.14-ti*.1,ty=.03+ti*ti*.02+ti*.03;D(.035,.055,.035,tx,ty+.13-ti*.02,0,mDd,dTail)}
  // legs: short, thick, green with red soles
  var dLegs=[];[[.3,.2,0],[.3,-.2,Math.PI],[-.28,.2,Math.PI],[-.28,-.2,0]].forEach(function(L){var hip=new T.Group();hip.position.set(L[0],.34,L[1]);dB.add(hip);
    taper([[0,0,0],[0,-.2,0]],.13,.12,mDg,hip);D(.15,.09,.13,.03,-.22,0,mDg,hip);D(.15,.035,.135,.035,-.28,0,mRd,hip);dLegs.push({hip:hip,off:L[2]})});
  // side swirls
  [[.22,.5],[-.2,.5]].forEach(function(c){[1,-1].forEach(function(sg){var m=D(.085,.06,.012,c[0],c[1],sg*.265,mCy);m.rotation.y=sg*.1;var m2=D(.04,.03,.014,c[0]+.015,c[1]+.005,sg*.267,mDg);m2.rotation.y=sg*.1})});
  var DS=.85;

  // child heroes: generic cartoon girl and toddler boy (no real likeness; names are set by the user locally)
  // v2: chibi proportions, low-poly spheres, expressive face (blink/brows/mouth), braid chain, hard hat + head lamp, backpack
  var mSk=M(0xf6cfaa,.6,0x7a4328,.35),mSkD=M(0xe9a98a,.7),mHrD=M(0x4b2e20,.65),mHrL=M(0x7a4a26,.65),mBlush=M(0xff8f93,.8),mEyeK=M(0x1d1410,.2),mMouth=M(0x8a2330,.5),mLip=M(0x7a2a2a,.6);
  var mGDr=M(0xe8458f,.6),mGWh=M(0xffffff,.6),mGYl=M(0xffd23a,.5),mGHat=M(0xffd23a,.35,0x4a3a00,.3),mGBag=M(0x23b8ae,.6),mGSh=M(0xd8334a,.5),mGSock=M(0xffffff,.7);
  var mBTee=M(0xff6a4d,.65),mBOv=M(0x3a74da,.65),mBBag=M(0xffc42b,.6),mBSh=M(0xffffff,.5),mBSole=M(0xd8334a,.5),mLamp=M(0xffffff,.3,0xfff2b0,.9);
  var SPS=new T.SphereGeometry(1,8,6),SPM=new T.SphereGeometry(1,10,7),SPH=new T.SphereGeometry(1,20,14),HDOME=new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2);
  var ARCU=new T.TorusGeometry(1,.16,4,8,Math.PI),CYL8=new T.CylinderGeometry(1,1,1,10);
  function makeKid(boy){var g=new T.Group();scene.add(g);g.visible=false;var b=new T.Group();g.add(b);var K={g:g,b:b,boy:boy};
    function Q(geo,sx,sy,sz,x,y,z,mat,par,sh){var m=new T.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=!!sh;(par||b).add(m);return m}
    var hy=boy?.2:.22,hr=boy?.235:.21,hz=boy?.6:.74,sy=boy?.46:.56,sz=boy?.14:.15;
    var mShoe=boy?mBSh:mGSh,mSole=boy?mBSole:mGSh;
    // legs (pivot at hips), chubby, big round shoes
    K.legs=[];[1,-1].forEach(function(sg){var hip=new T.Group();hip.position.set(0,hy,sg*.075);b.add(hip);
      var lg=Q(CYL8,.045,hy-.03,.045,0,-(hy-.03)/2,0,boy?mSk:mGSock,hip,1);
      Q(SPM,.1,.05,.07,.03,-hy+.03,0,mShoe,hip,0);if(boy)Q(SPS,.1,.018,.07,.03,-hy+.005,0,mSole,hip,0);K.legs.push(hip)});
    var tr=new T.Group();tr.position.y=hy;b.add(tr);K.tr=tr;
    function QT(geo,sx,sy,sz,x,y,z,mat,sh){return Q(geo,sx,sy,sz,x,y-hy,z,mat,tr,sh)}
    if(boy){QT(SPM,.155,.13,.155,0,.26,0,mBOv,1);QT(SPM,.145,.15,.135,0,.4,0,mBTee,1);
      QT(SPS,.04,.1,.1,.115,.37,0,mBOv,0);[1,-1].forEach(function(s){QT(SPS,.04,.17,.03,.04,.42,s*.075,mBOv,0);QT(SPS,.014,.014,.014,.15,.43,s*.06,mGYl,0)});
      // backpack
      K.bag=QT(SPM,.07,.12,.1,-.15,.4,0,mBBag,1);QT(SPS,.03,.06,.07,-.2,.36,0,mBBag,0)}
    else{K.skirt=new T.Mesh(new T.CylinderGeometry(.11,.215,.26,16),mGDr);K.skirt.position.y=.38-hy;K.skirt.castShadow=true;tr.add(K.skirt);
      QT(new T.CylinderGeometry(.218,.218,.03,16),1,1,1,0,.27,0,mGWh,0);
      QT(SPM,.125,.12,.115,0,.52,0,mGDr,1);QT(SPS,.07,.03,.1,0,.6,0,mGWh,0);QT(SPS,.04,.025,.04,.12,.49,0,mGYl,0);QT(SPS,.03,.045,.045,.125,.49,.05,mGYl,0);QT(SPS,.03,.045,.045,.125,.49,-.05,mGYl,0);
      K.bag=QT(SPM,.065,.11,.095,-.14,.5,0,mGBag,1);QT(SPS,.03,.05,.06,-.19,.46,0,mGBag,0);[1,-1].forEach(function(s){QT(SPS,.03,.1,.025,.05,.54,s*.06,mGBag,0)})}
    // head group (pivot at neck), sits on the torso
    var head=new T.Group();head.position.set(0,hz-hy,0);tr.add(head);K.head=head;
    Q(SPH,hr*1.0,hr*.95,hr*1.05,0,0,0,mSk,head,1);
    [1,-1].forEach(function(s){Q(SPS,hr*.1,hr*.16,hr*.12,0,-hr*.05,s*hr*1.0,mSkD,head,0)});
    // eyes: big glossy, group so blink/surprise just scales y
    K.eyes=[];K.arcs=[];[1,-1].forEach(function(s){var eg=new T.Group();eg.position.set(hr*.9,-hr*.08,s*hr*.42);head.add(eg);
      Q(SPM,hr*.11,hr*.26,hr*.19,0,0,0,mEyeK,eg,0);Q(SPS,hr*.05,hr*.1,hr*.1,hr*.07,hr*.1,-s*hr*.05,mWh,eg,0);Q(SPS,hr*.035,hr*.05,hr*.05,hr*.08,-hr*.12,s*hr*.07,mWh,eg,0);K.eyes.push(eg);
      var ag=new T.Group();ag.position.set(hr*.95,-hr*.05,s*hr*.42);ag.rotation.y=Math.PI/2;head.add(ag);var arc=new T.Mesh(ARCU,mEyeK);arc.scale.set(hr*.19,hr*.19,hr*.19);ag.add(arc);ag.visible=false;K.arcs.push(ag);
      var br=Q(SPS,hr*.05,hr*.035,hr*.15,hr*.84,hr*.25,s*hr*.42,boy?mHrL:mHrD,head,0);br.userData.by=hr*.25;br.userData.s=s;(K.brows=K.brows||[]).push(br);
      Q(SPS,hr*.06,hr*.09,hr*.14,hr*.7,-hr*.3,s*hr*.62,mBlush,head,0)});
    Q(SPS,hr*.07,hr*.06,hr*.07,hr*.97,-hr*.2,0,mSkD,head,0);
    // mouth: smile arc (idle) or open mouth (talk/surprise/joy)
    var smG=new T.Group();smG.position.set(hr*.86,-hr*.36,0);smG.rotation.y=Math.PI/2;head.add(smG);var sm=new T.Mesh(ARCU,mLip);sm.rotation.z=Math.PI;sm.scale.set(hr*.24,hr*.24,hr*.24);smG.add(sm);K.smile=smG;
    K.mouth=Q(SPM,hr*.06,hr*.1,hr*.14,hr*.84,-hr*.4,0,mMouth,head,0);K.mouth.visible=false;K.hr=hr;
    // hair under the hard hat (fringe + back volume)
    var hairM=boy?mHrL:mHrD;var hair=new T.Mesh(new T.SphereGeometry(hr*1.0,16,10,0,Math.PI*2,0,Math.PI*.6),hairM);hair.position.set(-hr*.1,hr*.0,0);hair.rotation.z=.12;hair.castShadow=true;head.add(hair);
    Q(SPM,hr*.2,hr*.11,hr*.9,hr*.78,hr*.37,0,hairM,head,0);
    if(boy){Q(SPS,hr*.16,hr*.16,hr*.16,-hr*.55,hr*1.05,0,hairM,head,0)}
    // braid (girl): chain of swinging segments + bow
    K.braid=[];if(!boy){var par=head,py=-hr*.1;var root=new T.Group();root.position.set(-hr*.78,py,hr*.55);head.add(root);par=root;
      for(var k=0;k<4;k++){var sg2=new T.Group();sg2.position.y=k?-hr*.36:0;par.add(sg2);Q(SPM,hr*.2-k*hr*.025,hr*.22,hr*.2-k*hr*.025,0,-hr*.2,0,mHrD,sg2,k<1);K.braid.push(sg2);par=sg2}
      Q(SPS,hr*.12,hr*.08,hr*.1,0,-hr*.45,0,mGDr,par,0);Q(SPS,hr*.07,hr*.17,hr*.15,0,-hr*.5,hr*.14,mGDr,par,0);Q(SPS,hr*.07,hr*.17,hr*.15,0,-hr*.5,-hr*.14,mGDr,par,0);
      var bw=new T.Group();bw.position.set(hr*.25,hr*.55,hr*.82);head.add(bw);Q(SPS,hr*.1,hr*.18,hr*.12,0,0,0,mGDr,bw,0);Q(SPS,hr*.1,hr*.18,hr*.12,0,0,hr*.3,mGDr,bw,0)}
    // hard hat (orange boy / yellow girl) with ridge and head lamp
    var hm=boy?mA:mGHat,hat=new T.Group();hat.position.set(0,hr*.42,0);hat.rotation.z=.08;head.add(hat);K.hat=hat;
    var dome=Q(HDOME,hr*1.1,hr*.85,hr*1.1,0,0,0,hm,hat,1);Q(SPS,hr*.7,hr*.05,hr*.95,hr*.62,-hr*.02,0,hm,hat,0);Q(SPS,hr*.85,hr*.09,hr*.13,0,hr*.83,0,hm,hat,0);
    Q(SPS,hr*.1,hr*.12,hr*.15,hr*.93,hr*.34,0,mWh,hat,0);Q(SPS,hr*.05,hr*.08,hr*.1,hr*1.0,hr*.34,0,mLamp,hat,0);
    // arms: skin cylinder + sleeve ball + round hand
    K.arms=[];[1,-1].forEach(function(s){var sh=new T.Group();sh.position.set(0,sy-hy,s*sz);tr.add(sh);
      Q(CYL8,.034,.2,.034,0,-.105,0,mSk,sh,0);QT0(sh,.055,boy?mBTee:mGDr);Q(SPM,.048,.048,.048,0,-.23,0,mSk,sh,0);K.arms.push(sh)});
    function QT0(par,r,mat){Q(SPM,r,r*.9,r,0,0,0,mat,par,0)}
    // rest pose
    K.arms[0].rotation.z=.1;K.arms[1].rotation.z=-.1;K.arms[0].rotation.x=-.12;K.arms[1].rotation.x=.12;
    K.lt=null;K.pmv=0;K.stopT=-9;K.surT=-9;K.chT=-9;K.pc=0;K.pd=0;K.sur=0;K.joy=0;K.opn=0;K.sm=0;return K}
  var kGirl=makeKid(false),kBoy=makeKid(true);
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
    var bob=Math.abs(Math.sin(ph))*.04*mv;K.b.position.y=bob+Math.sin(t*2)*.004*(1-mv);K.b.rotation.x=Math.sin(ph)*.04*mv;
    // legs and arms
    var sw=Math.sin(ph)*mv;K.legs[0].rotation.z=-sw*.7;K.legs[1].rotation.z=sw*.7;
    K.tr.rotation.z=-.07*mv+stp*.12;K.tr.rotation.y=Math.sin(ph)*.1*mv;K.tr.rotation.x=Math.sin(ph)*.03*mv;K.tr.scale.y=1+Math.sin(t*2.1)*.012*idle-stp*.03;
    var a0=sw*.85,a1=-sw*.85,x0=-.12,x1=.12;
    if(idle>.5){a0=.1+Math.sin(t*1.7)*.03;a1=-.1-Math.sin(t*1.7)*.03}
    a0+=stp*.55;a1+=stp*.55;x0-=stp*.25;x1+=stp*.25;
    if(wv>0){a0+=(2.5+Math.sin(t*11)*.2-a0)*wv;x0+=(.8-x0)*wv}
    if(cheer){var fl=Math.sin(t*14)*.14;a0=2.9+fl;a1=2.9-fl;x0=1.0;x1=-1.0}
    K.arms[0].rotation.z=a0;K.arms[1].rotation.z=a1;K.arms[0].rotation.x=x0;K.arms[1].rotation.x=x1;
    // head and face
    K.head.rotation.z=(talk?Math.sin(t*9)*.05:0)+(cheer?-.1:0)+wv*.1-Math.sin(ph-.9)*.04*mv;K.head.rotation.y=Math.sin(t*.9)*.2*idle*(1-wv)-wv*.15;K.head.rotation.x=-stp*.08+(cheer?-.12:0);
    var bl=(t%3.2)<.12?.12:1,ey=(1+K.sur*.3)*bl,ex=1+K.sur*.15;K.eyes.forEach(function(e){e.scale.set(ex,ey,ex);e.visible=K.joy<.55});K.arcs.forEach(function(a){a.visible=K.joy>=.55});
    K.brows.forEach(function(br){br.position.y=br.userData.by+hr*(.12*K.sur+.05*K.joy);br.rotation.x=br.userData.s*(.15*K.sur-.08*K.joy)});
    var om=K.opn>.12;K.mouth.visible=om;K.smile.visible=!om;K.smile.scale.setScalar(1+K.joy*.35);
    if(om){K.mouth.scale.set(hr*.06,hr*(.03+.13*K.opn),hr*(.1+.1*K.joy*(1-K.sur)+.04*(1-K.sur)));}
    if(K.hat){K.hat.position.y=hr*.42+Math.abs(Math.sin(ph))*.012*mv+jump*.1;K.hat.rotation.z=.08-Math.sin(ph)*.04*mv}
    if(K.skirt){var s2=1+Math.sin(ph*2)*.03*mv+jump*.6;K.skirt.scale.set(s2,1-jump*.5,s2)}
    if(K.bag){K.bag.rotation.z=Math.sin(ph-.5)*.05*mv}
    K.braid.forEach(function(sg,i){sg.rotation.z=-.12*mv*.5+Math.sin(ph-.7-i*.55)*.16*mv+Math.sin(t*2.3+i)*.03+(cheer?Math.sin(t*12-i)*.25:0)-jump*.8})}
  // helpers: when the house is built, the other three heroes gather around it (idle clones)
  var HLP={bull:bull.clone(true),dragon:drg.clone(true),girl:kGirl.g.clone(true),boy:kBoy.g.clone(true)},HSC={bull:2.1,dragon:2.1*DS,girl:2.1*.85*1.05,boy:2.1*.85*1.15};
  Object.keys(HLP).forEach(function(k){HLP[k].visible=false;scene.add(HLP[k])});
  function placeHelpers(S,t){var P=S.pts,n=P.length,cur=S.skin||'bull',order=['bull','dragon','girl','boy'],show=S.done&&n>2&&(cur==='girl'||cur==='boy'),cx=0,cz=0,i;
    if(!show){order.forEach(function(k){HLP[k].visible=false});return}
    P.forEach(function(q){cx+=q[0];cz+=q[1]});cx/=n;cz/=n;var ci=1;
    order.forEach(function(k){var h=HLP[k];if(k===cur){h.visible=false;return}var q=P[ci%n];ci++;var dx=q[0]-cx,dz=q[1]-cz,L=Math.hypot(dx,dz)||1,px=q[0]+dx/L*1.3,pz=q[1]+dz/L*1.3;
      h.visible=true;h.position.set(px,Math.abs(Math.sin(t*3.2+ci))*.18,pz);h.rotation.y=-Math.atan2(cz-pz,cx-px);h.scale.setScalar(HSC[k]*.8)})}
  // optional real model (Quaternius Bull, CC0): falls back to procedural bull above
  var MR=new T.Group();scene.add(MR);MR.visible=false;var MD={on:false,mixer:null,act:{},cur:null,headEnd:null,headB:null,lastT:null,lastCheer:0,idleT:0,idleN:0,hatAnchor:null};
  var BGU=null;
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
    MD.on=true;bull.visible=false}
  try{Promise.all([import('./vendor/GLTFLoader.js'),import('./vendor/BufferGeometryUtils.js')]).then(function(ms){var mod=ms[0];BGU=ms[1];new mod.GLTFLoader().load('models/bull.glb',function(g){try{setupModel(g)}catch(e){MD.on=false;bull.visible=true;MR.visible=false}},undefined,function(){})}).catch(function(){})}catch(e){}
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
  var ok=true,fireI=0,lastT=null,qLv=0,ft=0,fN=0,pT=0,dprCap=2,headLag=0;
  function adapt(){var n=performance.now();if(pT){var d=n-pT;if(d<250){ft+=d;fN++;if(fN>=60){var av=ft/fN;ft=0;fN=0;if(av>23&&qLv<3){qLv++;if(qLv===1)dprCap=1.5;else if(qLv===2){dprCap=1;}else{R.shadowMap.enabled=false;sun.castShadow=false;scene.traverse(function(o){if(o.material)o.material.needsUpdate=true})}rcache=-1}}}}pT=n}
  function render(S){if(lost)return false;adapt();if(S.W!==W0||S.H!==H0||S.dpr!==rcache){rcache=S.dpr;resize(S.W,S.H,S.dpr)}
    cam.fov=2*Math.atan(S.H/(2*S.F))*180/Math.PI;cam.setViewOffset(S.W,S.H,0,S.H/2-S.oy,S.W,S.H);cam.position.set(S.C[0],S.C[2],S.C[1]);cam.lookAt(S.C[0]+S.fw[0],S.C[2]+S.fw[2],S.C[1]+S.fw[1]);cam.updateProjectionMatrix();
    rebuild(S);
    // current (live) segment
    var P=S.pts,last=P[P.length-1];if(!S.done&&last){var a=last,b=S.hero,dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);cur.visible=curG.visible=L>.02;if(L>.02){cur.scale.set(L,.03,.16);cur.position.set((a[0]+b[0])/2,.03,(a[1]+b[1])/2);cur.rotation.y=-Math.atan2(dz,dx);curG.scale.set(L,.02,.55);curG.position.set(cur.position.x,.02,cur.position.z);curG.rotation.y=cur.rotation.y}}else cur.visible=curG.visible=false;
    if(startP.length){var near=Math.hypot(S.hero[0]-P[0][0],S.hero[1]-P[0][1])<2.6;startP.forEach(function(o){o.visible=!near})}
    ring.position.x=P[0][0];ring.position.z=P[0][1];var pr=1+.12*Math.sin(S.t*4);ring.scale.set(pr,pr,pr);
    // bull
    var t=S.t,mv=S.mv,ph=S.ph,jump=S.jump;bull.scale.setScalar(S.done?1.5:2.1);bull.position.set(S.hero[0],jump*2.1,S.hero[1]);bull.rotation.y=-S.yaw;
    var bob=Math.abs(Math.sin(ph))*.03*mv+Math.sin(t*2.2)*.007*(1-mv);body.position.y=bob;body.rotation.z=Math.sin(ph)*.03*mv;body.position.z=Math.sin(ph)*.025*mv;body.rotation.x=Math.sin(ph*.5)*.02*mv;
    legs.forEach(function(L){var a=ph+L.off,sw=Math.sin(a)*.62*mv,lift=Math.max(0,Math.cos(a));L.hip.rotation.z=-sw;L.knee.rotation.z=(L.fr?-1:1)*((lift*.9*mv)+.12*(S.cheer?1:0))}); 
    var nod=S.talk?Math.sin(t*9)*.05:0;headLag+=(Math.sin(ph-.9)*.06*mv-headLag)*.2;head.rotation.z=nod+(S.cheer?.28:0)+headLag;head.rotation.y=Math.sin(t*.9)*.12*(1-mv);
    var bl=(t%3.4)<.12?.15:1;eyes.forEach(function(e){e.scale.y=.03*bl});
    tail.rotation.z=Math.sin(t*3+ph)*(.12+.12*mv);tail.rotation.x=Math.sin(t*2.1)*.1;
    var skin=S.skin==='dragon',kid=S.skin==='girl'||S.skin==='boy';bull.visible=!skin&&!kid&&!MD.on;MR.visible=!skin&&!kid&&MD.on;drg.visible=skin;kGirl.g.visible=false;kBoy.g.visible=false;
    if(kid)animKid(S.skin==='girl'?kGirl:kBoy,S,t,ph,mv,jump,S.cheer,S.talk,S.done,.85);
    if(skin){drg.position.set(S.hero[0],jump*2.1*DS,S.hero[1]);drg.rotation.y=-S.yaw;drg.scale.setScalar((S.done?1.5:2.1)*DS);
      dB.position.y=Math.abs(Math.sin(ph))*.06*mv+Math.sin(t*2.2)*.008*(1-mv);dB.rotation.z=Math.sin(ph)*.04*mv;dB.rotation.x=Math.sin(ph*.5)*.03*mv;
      dLegs.forEach(function(L){L.hip.rotation.z=-Math.sin(ph+L.off)*.7*mv});
      dHead.rotation.z=(S.talk?Math.sin(t*9)*.05:0)+(S.cheer?.3:0)+Math.sin(ph-.9)*.06*mv;dHead.rotation.y=Math.sin(t*.9)*.15*(1-mv);dTail.rotation.y=Math.sin(t*3+ph)*(.18+.2*mv);dTail.rotation.z=Math.sin(t*2.1)*.05;
      var dbl=(t%3.4)<.12?.15:1;dHead.children.forEach(function(c){if(c.userData&&c.userData.pupil)c.scale.y=.06*dbl})}
    placeHelpers(S,t);
    sun.position.set(S.hero[0]-5,9,S.hero[1]+6);sun.target.position.set(S.hero[0],0,S.hero[1]);sun.target.updateMatrixWorld();
    if(MD.on&&!skin&&!kid){MR.position.set(S.hero[0],0,S.hero[1]);MR.rotation.y=-S.yaw;MR.scale.setScalar(S.done?.75:1);var md=Math.min(.1,Math.max(0,t-(MD.lastT==null?t:MD.lastT)));MD.lastT=t;
      if(S.cheer&&!MD.lastCheer&&MD.act.Gallop_Jump){playM('Gallop_Jump',.15,true);MD.cheerEnd=t+1.5}MD.lastCheer=S.cheer?1:0;
      var inJump=MD.cheerEnd&&t<MD.cheerEnd;
      if(!inJump){if(mv>.12){playM('Walk',.25);if(MD.act.Walk)MD.act.Walk.timeScale=.85+mv*.3;MD.idleT=t}else{if(MD.cur==='Walk'||MD.cur==='Gallop_Jump'||!MD.cur)playM('Idle',.3);else if(t-MD.idleT>9&&MD.cur==='Idle'){var nx=['Idle_2','Idle_Headlow','Eating'][MD.idleN++%3];playM(nx,.4);MD.idleT=t}else if(t-MD.idleT>5&&MD.cur!=='Idle'&&MD.cur!=='Walk'){playM('Idle',.4);MD.idleT=t}}}
      MD.mixer.update(md)}
    // fire only while celebrating, breath steam otherwise
    var dtm=Math.min(.1,Math.max(0,t-(lastT==null?t:lastT)));lastT=t;fireI+=((S.cheer&&!S.rm?1:0)-fireI)*Math.min(1,dtm*6);flMat.uniforms.uT.value=t;flMat.uniforms.uI.value=fireI;
    head.updateWorldMatrix(true,false);var nose=new T.Vector3(.48,-.01,0);var nfw=new T.Vector3(1,0,0);if(skin){dMouth.getWorldPosition(nose);var hp1=new T.Vector3();dHead.getWorldPosition(hp1);nfw.copy(nose).sub(hp1).normalize()}else if(MD.on&&MD.headEnd){MD.headEnd.getWorldPosition(nose);var hp0=new T.Vector3();MD.headB.getWorldPosition(hp0);nfw.copy(nose).sub(hp0).normalize();nose.y-=.02}else face.localToWorld(nose);var up=new T.Vector3(0,1,0);
    flames.forEach(function(m,k){m.visible=fireI>.02&&k===0&&!kid;if(!m.visible)return;var sz=.6*fireI;m.scale.set(sz*1.0,sz*1.15,1);m.position.set(nose.x,nose.y+sz*.45,nose.z);m.quaternion.copy(cam.quaternion)});
    var i;for(i=0;i<steam.length;i++){var q=steam[i];if(S.rm||kid){q.visible=false;continue}var a3=((t*.55+i/steam.length)%1);q.visible=true;var hv=new T.Vector3(.48+a3*.45,-.01+a3*.1,(i%2?.036:-.036)+Math.sin(a3*5+i)*.05);if(MD.on||skin){hv.copy(nose).addScaledVector(nfw,a3*.9).add(new T.Vector3(0,a3*.12,(i%2?.04:-.04)+Math.sin(a3*5+i)*.06))}else face.localToWorld(hv);q.position.copy(hv);var ss=(.12+a3*.5);q.scale.set(ss,ss,1);q.material.opacity=Math.sin(a3*Math.PI)*.22*(S.cheer?.4:1)}
    // dust
    var fx=S.fx||[];for(i=0;i<dust.length;i++){var dd=dust[i],f=fx[fx.length-1-i];if(!f){dd.visible=false;continue}var aa=(t-f.t)/.7;if(aa<0||aa>=1){dd.visible=false;continue}dd.visible=true;dd.position.set(f.x,.12+aa*.5,f.y);var ds=.25+aa*.7;dd.scale.set(ds,ds,1);dd.material.opacity=.45*(1-aa)}
    R.render(scene,cam);return true}
  return{render:render,isLost:function(){return lost},dispose:function(){R.dispose()}}
}
