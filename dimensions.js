/* ============================================================
   DIMENSIONS — portal worlds beyond the cozy room.
   All words she reads live in TEXT below: edit them freely.
   ============================================================ */
(function(){
"use strict";

var TEXT={
  planets:[
    ["Planet of Your Smile","Scientists measured it. It is bright enough to be seen from here."],
    ["Planet of Kindness","You are gentle with people, even when nobody is keeping score."],
    ["Planet of Late Talks","My favourite hours are the ones that disappear while talking to you."],
    ["Planet of Courage","You have carried hard days more bravely than you give yourself credit for."],
    ["Planet of Us","Out of everything out here, I still would have looked for you."]
  ],
  sentence:"IN EVERY WORLD I WOULD STILL CHOOSE YOU",
  stars:[
    "A star for every time you made me laugh. I ran out of sky.",
    "A star for your patience with me.",
    "A star for the way you care about everyone.",
    "A star for all the days I hope we still get.",
    "And this one is simply because you are you."
  ],
  heart:"Four worlds, and every one of them led back to the same person. Merry Christmas, Prashu. You are my favourite dimension.",
  from:"— Samman"
};

var $=function(s){return document.querySelector(s)};
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var G=null;               /* bridge to the main page: sfx, chime, burst ... */
var R=null;               /* shared WebGL renderer */
var cur=null,busy=false,cache={},clockT=0,loader=null;
var shards={};
try{shards=JSON.parse(localStorage.getItem("prashu-shards")||"{}")||{}}catch(e){}
function saveShards(){try{localStorage.setItem("prashu-shards",JSON.stringify(shards))}catch(e){}}
function count(){return ["galaxy","ocean","forest","sky"].filter(function(k){return shards[k]}).length}

/* ---------- DOM ---------- */
var css=document.createElement("style");
css.textContent=
"#portalBtn{position:fixed;right:14px;top:calc(var(--safe-t) + 114px);z-index:61;width:47px;height:47px;border-radius:50%;display:none;place-items:center;font-size:22px;"+
"background:conic-gradient(from 0deg,#e56b7f,#b388eb,#4fc3d9,#7fe3c0,#e8c476,#e56b7f);box-shadow:0 0 20px rgba(179,136,235,.8);animation:portalHue 5s linear infinite}"+
"#portalBtn.on{display:grid}#portalBtn i{position:absolute;inset:4px;border-radius:50%;background:#0d2a20;display:grid;place-items:center;font-style:normal}"+
"@keyframes portalHue{to{filter:hue-rotate(360deg)}}"+
".portal-cta{margin-top:12px;background:linear-gradient(100deg,#7b5cd6,#c95f9a,#e8a35c)!important;color:#fff!important}"+
"body.in-dim main,body.in-dim #dots,body.in-dim #creditsBtn,body.in-dim #previewTag,body.in-dim #snow,body.in-dim #dim,body.in-dim #dragLayer,body.in-dim .orn,body.in-dim #portalBtn{display:none!important}"+
"body.in-dim{overflow:hidden}"+
"#dimUI{position:fixed;inset:0;z-index:50;display:none;touch-action:none}body.in-dim #dimUI{display:block}"+
"#dimLabels{position:absolute;inset:0;overflow:hidden;pointer-events:none}"+
".dlabel{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;font-weight:700;font-size:12.5px;padding:6px 12px;border-radius:99px;background:rgba(12,10,32,.66);border:1px solid rgba(255,255,255,.3);color:#fff}"+
".dlabel.done{border-color:#e8c476;color:#f6dfae}"+
"#dimHead{position:absolute;left:0;right:0;top:calc(var(--safe-t) + 66px);text-align:center;padding:0 16px;pointer-events:none;text-shadow:0 2px 14px rgba(0,0,0,.85)}"+
"#dimTitle{font-family:'Great Vibes',cursive;font-size:clamp(36px,10vw,56px);color:#fff2cf;line-height:1.05}"+
"#dimSub{font-size:14px;font-weight:600;margin-top:4px}"+
"#dimBack{position:absolute;left:12px;top:calc(var(--safe-t) + 12px);min-height:44px;padding:0 16px;border-radius:99px;background:rgba(12,10,32,.66);border:1px solid rgba(255,255,255,.3);font-weight:700}"+
"#dimFoot{position:absolute;left:0;right:0;bottom:calc(var(--safe-b) + 18px);display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 14px;pointer-events:none;text-align:center}"+
"#dimFoot>*{pointer-events:auto}"+
".dcard{max-width:520px;background:rgba(12,10,32,.74);border:1px solid rgba(232,196,118,.5);border-radius:20px;padding:14px 20px;font-family:'Playfair Display',serif;font-size:17px;line-height:1.5;animation:panelIn .5s both}"+
".dcard b{display:block;font-family:'Great Vibes',cursive;font-weight:400;font-size:30px;color:#f6dfae}"+
".dword{display:inline-block;margin:0 4px;color:rgba(255,255,255,.25);transition:color .4s,text-shadow .4s}.dword.on{color:#fff;text-shadow:0 0 12px #9fd8ff}"+
"#wishIn{width:min(86vw,360px);min-height:48px;border-radius:99px;border:1px solid #e8c476;background:rgba(12,10,32,.8);color:#fff;font:600 16px Quicksand,sans-serif;padding:0 18px;text-align:center}"+
"#warp{position:fixed;inset:0;z-index:95;pointer-events:none;display:none}"+
"#dimUI,#dimUI *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#dimUI input{-webkit-user-select:text;user-select:text}"+
".dcard{max-height:34vh;overflow:auto}"+
"@media(max-height:520px){#dimHead{top:calc(var(--safe-t) + 8px);padding:0 120px}#dimTitle{font-size:30px}#dimSub{font-size:12px}.dcard{font-size:14px;padding:8px 14px;max-height:30vh}.dcard b{font-size:22px}#dimFoot{bottom:calc(var(--safe-b) + 8px);gap:6px}#dimFoot .btn{min-height:44px;padding:9px 20px;font-size:14px}#wishIn{min-height:44px}}";
css.textContent+=".ripple{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:2px solid #fff;pointer-events:none;animation:rip .45s ease-out forwards}@keyframes rip{from{transform:scale(.3);opacity:.9}to{transform:scale(1.3);opacity:0}}";
document.head.appendChild(css);

var portalBtn=document.createElement("button");
portalBtn.id="portalBtn";portalBtn.setAttribute("aria-label","Open the portal to other dimensions");portalBtn.innerHTML="<i>✨</i>";
document.body.appendChild(portalBtn);
var ui=document.createElement("div");ui.id="dimUI";
ui.innerHTML='<div id="dimLabels"></div><div id="dimHead"><div id="dimTitle"></div><div id="dimSub" aria-live="polite"></div></div><button id="dimBack"></button><div id="dimFoot" aria-live="polite"></div>';
document.body.appendChild(ui);
var warpC=document.createElement("canvas");warpC.id="warp";document.body.appendChild(warpC);

function title(t,s){$("#dimTitle").textContent=t;$("#dimSub").textContent=s||"";}
function sub(s){$("#dimSub").textContent=s;}
function foot(html){$("#dimFoot").innerHTML=html||"";}
function card(head,body){foot('<div class="dcard"><b></b><span></span></div>');$("#dimFoot b").textContent=head;$("#dimFoot span").textContent=body;}
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}

/* ---------- warp transition ---------- */
function warp(mid){
  if(reduced){mid();busy=false;return;}
  var c=warpC,x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;c.style.display="block";
  var cx=c.width/2,cy=c.height/2,m=Math.hypot(cx,cy),lines=[],t0=performance.now(),done=false;
  var cols=["#fff","#b388eb","#9fd8ff","#f28ba0","#f6dfae"];
  for(var i=0;i<170;i++)lines.push({a:Math.random()*6.283,d:Math.random(),c:cols[i%5],w:1+Math.random()*2.5});
  G.sparkle();G.sfx("max",.6);
  (function step(){
    var p=(performance.now()-t0)/1500,cover=p<.45?p/.45:p<.6?1:Math.max(0,1-(p-.6)/.4);
    x.clearRect(0,0,c.width,c.height);x.globalAlpha=Math.min(1,cover*1.1);x.fillStyle="#0b0720";x.fillRect(0,0,c.width,c.height);
    lines.forEach(function(l){
      var d=((l.d+p*1.7)%1),r=d*d*m*1.2,r2=r+d*m*.28*Math.min(1,p*2.5);
      x.strokeStyle=l.c;x.lineWidth=l.w*d*1.6;x.globalAlpha=cover*d;
      x.beginPath();x.moveTo(cx+Math.cos(l.a)*r,cy+Math.sin(l.a)*r);x.lineTo(cx+Math.cos(l.a)*r2,cy+Math.sin(l.a)*r2);x.stroke();
    });
    if(!done&&p>=.5){done=true;try{mid()}catch(e){console.error(e)}}
    if(p<1)requestAnimationFrame(step);else{c.style.display="none";busy=false;}
  })();
}

/* ---------- helpers ---------- */
function V(x,y,z){return new THREE.Vector3(x,y,z)}
function rand(a,b){return a+Math.random()*(b-a)}
function model(name,cb){
  var url="assets/dim/"+name+".glb";
  loader.load(url,cb,undefined,function(e){console.error("model failed",name,e)});
}
/* centre a model inside a wrapper and scale it so its biggest side equals `size` */
function fit(gltf,size,ground){
  var o=gltf.scene;o.updateMatrixWorld(true);
  var b=new THREE.Box3().setFromObject(o),s=b.getSize(V()),c=b.getCenter(V());
  var k=size/Math.max(s.x,s.y,s.z,1e-3);
  var inner=new THREE.Group();inner.add(o);o.position.set(o.position.x-c.x,o.position.y-(ground?b.min.y:c.y),o.position.z-c.z);
  inner.scale.setScalar(k);
  o.traverse(function(m){if(m.isMesh){m.frustumCulled=false;if(m.material&&"metalness" in m.material)m.material.metalness=Math.min(m.material.metalness,.25);}});
  var w=new THREE.Group();w.add(inner);return w;
}
function animate(w,gltf,obj,name){
  var mix=new THREE.AnimationMixer(gltf.scene),acts={};
  gltf.animations.forEach(function(a){acts[a.name.split("|").pop()]=mix.clipAction(a)});
  obj.mixers.push(mix);
  w.userData.play=function(n){
    var a=acts[n];if(!a||w.userData.cur===a)return;
    if(w.userData.cur)w.userData.cur.fadeOut(.25);
    a.reset().fadeIn(.25).play();w.userData.cur=a;
  };
  w.userData.play(name);
}
var glowCache={};
function glowTex(col){
  if(glowCache[col])return glowCache[col];
  var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,col);g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;x.fillRect(0,0,128,128);
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return glowCache[col]=t;
}
function glow(col,s,op){
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(col),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op==null?1:op,fog:false}));
  sp.scale.setScalar(s);return sp;
}
function points(n,fn,size,color,op){
  var a=new Float32Array(n*3);for(var i=0;i<n;i++){var p=fn(i);a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2];}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(a,3));
  var m=new THREE.PointsMaterial({color:color,size:size,map:glowTex("rgba(255,255,255,.7)"),transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  var pts=new THREE.Points(g,m);pts.frustumCulled=false;return pts;
}
function stars(scene,n,r){
  scene.add(points(n,function(){var v=V(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(r*rand(.8,1.2));return [v.x,v.y,v.z]},.5,0xffffff,.9));
}
function gradientSky(top,mid,bot){
  var c=document.createElement("canvas");c.width=8;c.height=512;var x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,512);
  g.addColorStop(0,top);g.addColorStop(.55,mid);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,8,512);
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function lights(s,sky,gnd,hi,sun,si){
  s.add(new THREE.HemisphereLight(sky,gnd,hi));
  var d=new THREE.DirectionalLight(sun,si);d.position.set(4,8,5);s.add(d);
}
function world(){
  var o={scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(60,1,.1,400),taps:[],labels:[],mixers:[],tick:[],yaw:0,pitch:0,
    look:true,pos:V(0,0,0),drag:null,down:null};
  o.tappable=function(obj,radius,fn){
    var hit=new THREE.Mesh(new THREE.SphereGeometry(radius,8,8),new THREE.MeshBasicMaterial({visible:false}));
    obj.add(hit);hit.userData.tap=fn;o.taps.push(hit);return hit;
  };
  o.label=function(obj,text,dy){
    var el=document.createElement("div");el.className="dlabel";el.textContent=text;
    var l={el:el,obj:obj,dy:dy||0};o.labels.push(l);return l;
  };
  return o;
}
function win(key){
  if(!shards[key]){shards[key]=1;saveShards();G.sparkle();G.buzz([30,60,30]);G.burst(innerWidth/2,innerHeight*.4,70,true);}
  var n=count();
  foot($("#dimFoot").innerHTML+'<button class="btn" id="winBtn">'+(n>=4?"The secret door is open 💗":"Portal shard "+n+" of 4 ✓ Choose next world")+"</button>");
  $("#winBtn").onclick=function(){travel("hub")};
}

/* ================= HUB ================= */
var WORLDS=[
  ["galaxy","Starlight Galaxy",0xb388eb,"rgba(179,136,235,.8)"],
  ["ocean","Sea of Wishes",0x4fc3d9,"rgba(79,195,217,.8)"],
  ["forest","Snow Forest",0x7fe3c0,"rgba(127,227,192,.8)"],
  ["sky","Lantern Sky",0xf2a65a,"rgba(242,166,90,.8)"]
];
function buildHub(){
  var o=world();o.look=false;
  o.scene.background=new THREE.Color(0x0b0720);stars(o.scene,900,80);
  var n=count();
  title("The Portal Room",n>=4?"All four shards found. Touch the heart.":"Tap a portal to step through · "+n+" of 4 shards");
  var gates=[];
  WORLDS.forEach(function(w,i){
    var g=new THREE.Group();o.scene.add(g);gates.push(g);
    var gate=portalGate(w[2]);g.add(gate);
    var halo=glow(w[3],3.8,.4);halo.position.z=-.5;g.add(halo);
    var sparks=points(50,function(k){var a=k/50*6.283,r=rand(1.28,1.5);return [Math.cos(a)*r,Math.sin(a)*r,0]},.12,w[2],.9);g.add(sparks);
    o.tappable(g,1.2,function(){travel(w[0])});
    o.label(g,(shards[w[0]]?"✓ ":"")+w[1],-1.72).el.classList.toggle("done",!!shards[w[0]]);
    o.tick.push(function(t){gate.userData.tick(t+i);sparks.rotation.z=t*.4;gate.rotation.y=Math.sin(t*.7+i*1.7)*.16;});
  });
  var heart=heartMesh(.55,n>=4?0xff6f8f:0x8a4a75);heart.position.set(0,.1,.3);o.scene.add(heart);
  var hg=glow("rgba(255,110,140,.9)",2,n>=4?.8:0);heart.add(hg);
  o.tappable(heart,.6,function(){if(count()>=4)travel("heart");else{G.sfx("question",.5);sub("Locked. Collect all 4 shards first — "+count()+" so far.");}});
  o.scene.add(new THREE.HemisphereLight(0xffffff,0x221144,2));
  o.tick.push(function(t){var s=1+(n>=4?Math.sin(t*4)*.12:0);heart.scale.setScalar(s*.55);heart.rotation.y=Math.sin(t)*.5;
    var a=innerWidth/innerHeight,wide=a>1.15,k=Math.tan(o.camera.fov*Math.PI/360);
    gates.forEach(function(g,i){
      if(wide)g.position.set((i-1.5)*3.15,-.2,0);else g.position.set(i%2?1.45:-1.45,i<2?1.95:-1.85,0);
      g.position.y+=Math.sin(t*1.3+i)*.06;
    });
    heart.position.y=wide?-2.75:.05;
    var z=wide?Math.max(4.4/k,6.5/(k*a)):Math.max(5.3/k,2.8/(k*a));
    o.camera.position.set(Math.sin(t*.3)*.25,0,z);o.camera.lookAt(0,wide?.1:.75,0);});
  return o;
}
/* a stone gateway: wedge stones, glowing runes, crystal keystone, live vortex */
function portalGate(color){
  var g=new THREE.Group(),tints=[0x9a93b8,0x877fa6,0xa9a1c4];
  for(var i=0;i<14;i++){
    var a0=i/14*6.2832+.014,a1=(i+1)/14*6.2832-.014,sh=new THREE.Shape(),out=1.17+(i%2)*.035;
    sh.absarc(0,0,out,a0,a1,false);sh.absarc(0,0,.9,a1,a0,true);
    var st=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.26,bevelEnabled:true,bevelSize:.028,bevelThickness:.045,bevelSegments:2,curveSegments:5}),
      new THREE.MeshStandardMaterial({color:tints[i%3],roughness:.85,flatShading:true}));
    st.position.z=-.13;g.add(st);
    if(i%2===0){
      var am=(a0+a1)/2,rune=new THREE.Mesh(new THREE.PlaneGeometry(.21,.21),
        new THREE.MeshBasicMaterial({map:runeTex(i/2,color),transparent:true,depthWrite:false,toneMapped:false}));
      rune.position.set(Math.cos(am)*1.04,Math.sin(am)*1.04,.19);g.add(rune);
    }
  }
  var uni={t:{value:0},c:{value:new THREE.Color(color).convertLinearToSRGB()}};
  var vortex=new THREE.Mesh(new THREE.CircleGeometry(.92,64),new THREE.ShaderMaterial({uniforms:uni,
    vertexShader:"varying vec2 v;void main(){v=uv*2.0-1.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform float t;uniform vec3 c;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x);"+
      "float s=.5+.5*sin(a*4.0+r*13.0-t*3.2),s2=.5+.5*sin(a*7.0-r*21.0+t*2.1);"+
      "vec3 col=mix(vec3(.03,.02,.10),c,pow(s,2.0)*.9+.12)+c*pow(s2,6.0)*.45;"+
      "col+=vec3(1.0)*exp(-r*r*14.0)+c*smoothstep(.72,1.0,r)*.7;gl_FragColor=vec4(col,1.0);}"}));
  g.add(vortex);
  var gem=new THREE.Mesh(new THREE.OctahedronGeometry(.19),new THREE.MeshStandardMaterial({color:color,emissive:color,emissiveIntensity:.7,roughness:.15,flatShading:true}));
  gem.position.set(0,1.27,.08);gem.scale.y=1.35;g.add(gem);
  [[1.9,.16,-1.22],[2.35,.16,-1.37]].forEach(function(b){
    var step=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],.62),new THREE.MeshStandardMaterial({color:0x6f688c,roughness:.9,flatShading:true}));
    step.position.y=b[2];g.add(step);
  });
  g.userData.tick=function(t){uni.t.value=t;gem.rotation.y=t*1.4;};
  return g;
}
function runeTex(n,color){
  var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d");
  var col="#"+new THREE.Color(color).getHexString();
  x.strokeStyle="#fff";x.shadowColor=col;x.shadowBlur=20;x.lineWidth=10;x.lineCap="round";x.lineJoin="round";
  var R=[[[64,20,64,108],[20,64,108,64],[36,36,92,92],[92,36,36,92]],[[64,22,104,98],[104,98,24,98],[24,98,64,22]],
    [[64,18,106,64],[106,64,64,110],[64,110,22,64],[22,64,64,18]],[[34,24,94,104],[94,24,34,104],[34,24,94,24]],
    [[64,20,64,108],[64,20,100,50],[64,62,100,92]],[[30,100,64,26],[64,26,98,100],[44,70,84,70]],[[28,34,100,34],[64,34,64,104],[28,104,100,104]]];
  for(var k=0;k<2;k++)R[n%R.length].forEach(function(l){x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke();});
  var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function heartMesh(s,color){
  var h=new THREE.Shape();h.moveTo(0,-1);h.bezierCurveTo(-1.6,0,-1.1,1.3,0,.55);h.bezierCurveTo(1.1,1.3,1.6,0,0,-1);
  var g=new THREE.ExtrudeGeometry(h,{depth:.35,bevelEnabled:true,bevelSize:.14,bevelThickness:.14,bevelSegments:4});g.center();
  var m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:color,roughness:.3,metalness:.2,emissive:color,emissiveIntensity:.35}));
  m.scale.setScalar(s);return m;
}

/* ================= GALAXY ================= */
function buildGalaxy(){
  var o=world();o.scene.background=new THREE.Color(0x07041a);stars(o.scene,1800,120);
  lights(o.scene,0xbfd0ff,0x30204a,1.4,0xfff0d8,2.4);
  ["rgba(120,70,200,.6)","rgba(200,70,140,.5)","rgba(50,120,200,.5)"].forEach(function(c,i){
    for(var k=0;k<5;k++){var s=glow(c,rand(30,55),.22);var a=i*2.1+k*.5;s.position.set(Math.sin(a)*70,rand(-20,20),Math.cos(a)*70);o.scene.add(s);}
  });
  title("Starlight Galaxy","Drag to look around · tap a planet to fly there");
  var seen={},nseen=0,flyTo=null,home=V(0,0,0);
  [1,3,5,7,9].forEach(function(id,i){
    var at=[[0,0],[-.22,.4],[.24,-.36],[-.85,-.08],[.9,.18]][i],g=new THREE.Group();
    g.position.set(Math.sin(at[0])*13,Math.tan(at[1])*13,-Math.cos(at[0])*13);o.scene.add(g);
    model("Planet_"+id,function(m){g.userData.m=fit(m,3);g.add(g.userData.m)});
    var aura=glow("rgba(160,140,255,.7)",4.6,.22);aura.position.z=-1;g.add(aura);
    var lab=o.label(g,TEXT.planets[i][0],-2.1);
    o.tappable(g,2.2,function(){
      flyTo=g.position.clone().multiplyScalar(.52);o.yaw=Math.atan2(-g.position.x,-g.position.z);o.pitch=Math.atan2(g.position.y,Math.hypot(g.position.x,g.position.z));
      G.chime(i);G.sfx("open",.5);card(TEXT.planets[i][0],TEXT.planets[i][1]);
      if(!seen[i]){seen[i]=1;nseen++;lab.el.classList.add("done");lab.el.textContent="★ "+TEXT.planets[i][0];}
      sub(nseen<5?nseen+" of 5 planets visited":"You visited every planet ✨");
      if(nseen===5){nseen=6;win("galaxy");}
    });
    o.tick.push(function(t,dt){if(g.userData.m)g.userData.m.rotation.y+=dt*.25;});
  });
  var astro=new THREE.Group();o.scene.add(astro);
  model("Astronaut_RaeTheRedPanda",function(m){var w=fit(m,1.6);animate(w,m,o,"Wave");astro.add(w);});
  o.tappable(astro,1,function(){G.sfx("pluck",.6);G.sparkle();card("A tiny traveller","“I was sent to tell you: somebody on Earth thinks you are out of this world.”");});
  var ship=new THREE.Group();o.scene.add(ship);
  model("Spaceship_RaeTheRedPanda",function(m){ship.add(fit(m,1.6))});
  var comet=glow("rgba(255,230,170,1)",1.1,1);o.scene.add(comet);var ct=0,cdir=V(),cfrom=V();
  function newComet(){var a=rand(0,6.28);cfrom.set(Math.sin(a)*14,rand(3,8),Math.cos(a)*14);cdir.set(rand(-8,8),rand(-6,-2),rand(-8,8));ct=0;}
  newComet();
  o.tappable(comet,1.6,function(){G.sparkle();G.burst(innerWidth/2,innerHeight*.35,40,false);card("You caught a shooting star","Make a wish. I already made mine, and it has your name on it.");newComet();});
  o.tick.push(function(t,dt){
    astro.position.set(Math.sin(t*.22+.3)*4.5,-1+Math.sin(t*.9)*.35,-Math.cos(t*.22+.3)*4.5);astro.lookAt(o.camera.position);
    var sx=Math.sin(-t*.35)*7,sz=Math.cos(-t*.35)*7;ship.position.set(sx,3+Math.sin(t*.6),sz);ship.rotation.y=-t*.35-Math.PI/2;ship.rotation.z=.2;
    ct+=dt*.4;comet.position.copy(cfrom).addScaledVector(cdir,ct);if(ct>1.8)newComet();
    o.pos.lerp(flyTo||home,1-Math.pow(.06,dt));
  });
  o.onEmptyTap=function(){flyTo=null;foot(shards.galaxy?'<button class="btn" id="winBtn">Back to the portals</button>':"");var b=$("#winBtn");if(b)b.onclick=function(){travel("hub")};};
  return o;
}

/* ================= OCEAN ================= */
function buildOcean(){
  var o=world(),deep=new THREE.Color(0x04395c);
  o.scene.background=gradientSky("#2a93b5","#06486e","#021d33");o.scene.fog=new THREE.FogExp2(deep.getHex(),.055);
  lights(o.scene,0x9fe8ff,0x0b3040,1.5,0xcff6ff,2);
  var time={value:0};
  /* water surface seen from below, rippled with the three.js water normal map */
  var wn=new THREE.TextureLoader().load((window.ASSETS&&window.ASSETS["assets/img/waternormals.jpg"])||"assets/img/waternormals.jpg");
  wn.wrapS=wn.wrapT=THREE.RepeatWrapping;
  var surf=new THREE.Mesh(new THREE.PlaneGeometry(140,140),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{t:time,n:{value:wn}},
    vertexShader:"varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.0)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}",
    fragmentShader:"uniform float t;uniform sampler2D n;varying vec3 w;void main(){"+
      "vec2 p=w.xz*.06;vec3 a=texture2D(n,p+t*vec2(.012,.008)).rgb,b=texture2D(n,p*1.7-t*vec2(.01,.014)).rgb;"+
      "vec2 s=a.xy+b.xy-1.0;float g=pow(clamp(1.0-length(s)*2.2,0.0,1.0),3.0);"+
      "float sun=exp(-dot(w.xz-vec2(0.0,-12.0),w.xz-vec2(0.0,-12.0))*.004);"+
      "vec3 c=mix(vec3(.04,.33,.47),vec3(.45,.85,.92),g*.7+sun*.5)+vec3(.8,1.0,1.0)*pow(g,3.0)*(.3+sun);"+
      "float fade=exp(-length(w.xz)*.028);gl_FragColor=vec4(c,fade);}"}));
  surf.rotation.x=Math.PI/2;surf.position.y=7;o.scene.add(surf);
  /* rippled sand with moving caustic light */
  var sc=document.createElement("canvas");sc.width=sc.height=256;var sx=sc.getContext("2d");
  sx.fillStyle="#bfa877";sx.fillRect(0,0,256,256);
  for(var i=0;i<9000;i++){sx.fillStyle=Math.random()<.5?"rgba(255,240,200,.25)":"rgba(90,70,40,.22)";sx.fillRect(Math.random()*256,Math.random()*256,2,2);}
  var sand=new THREE.CanvasTexture(sc);sand.colorSpace=THREE.SRGBColorSpace;sand.wrapS=sand.wrapT=THREE.RepeatWrapping;sand.repeat.set(24,24);
  function ground(x,z){return -5+Math.sin(x*.4)*.3+Math.cos(z*.3)*.4+Math.sin(x*2.1+z*1.3)*.06;}
  var fg=new THREE.PlaneGeometry(90,90,160,160);fg.rotateX(-Math.PI/2);
  var pa=fg.attributes.position;for(var i=0;i<pa.count;i++)pa.setY(i,ground(pa.getX(i),pa.getZ(i)));
  fg.computeVertexNormals();
  var fm=new THREE.MeshStandardMaterial({map:sand,roughness:1});
  fm.onBeforeCompile=function(s){
    s.uniforms.ct=time;
    s.vertexShader="varying vec3 wp;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.0)).xyz;");
    s.fragmentShader="uniform float ct;varying vec3 wp;\n"+s.fragmentShader.replace("#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\nvec2 q=wp.xz*.9,k=q;float l=0.0;for(int n=1;n<4;n++){float f=float(n);k=q+vec2(cos(ct*.5/f+k.x)+sin(ct*.4-k.y),sin(ct*.45-k.y)+cos(ct*.35+k.x));l+=1.0/length(vec2(sin(k.x+ct*.3),cos(k.y+ct*.25)));}\ntotalEmissiveRadiance+=vec3(.45,.75,.7)*pow(clamp(l/6.0,0.0,1.0),3.0)*.9;");
  };
  o.scene.add(new THREE.Mesh(fg,fm));
  /* reef: branching coral, brain coral and swaying weed */
  var cc=[0xe0566f,0xe8894a,0x8f6bc4,0xd9b44a,0xc94b4b].map(function(c){return new THREE.MeshStandardMaterial({color:c,roughness:.85,emissive:c,emissiveIntensity:.12})});
  var seg=new THREE.CylinderGeometry(.6,1,1,6);seg.translate(0,.5,0);
  var tip=new THREE.SphereGeometry(.6,6,5);
  function branch(parent,len,rad,depth,mat){
    var m=new THREE.Mesh(seg,mat);m.scale.set(rad,len,rad);parent.add(m);
    var end=new THREE.Group();end.position.y=len*.95;parent.add(end);
    if(!depth){var s=new THREE.Mesh(tip,mat);s.scale.setScalar(rad);end.add(s);return;}
    for(var i=0;i<2+(Math.random()<.35);i++){var g=new THREE.Group();g.rotation.set(rand(-.7,.7),rand(0,6.28),rand(-.7,.7));end.add(g);branch(g,len*.75,rad*.65,depth-1,mat);}
  }
  var brain=new THREE.IcosahedronGeometry(1,4),bp=brain.attributes.position,bv=V();
  for(var i=0;i<bp.count;i++){bv.fromBufferAttribute(bp,i);bv.multiplyScalar(1+Math.sin(bv.x*11)*Math.sin(bv.y*11+bv.z*7)*.09);bp.setXYZ(i,bv.x,bv.y,bv.z);}
  brain.computeVertexNormals();
  var weedGeo=new THREE.PlaneGeometry(.22,1,1,8);weedGeo.translate(0,.5,0);
  var wm=new THREE.MeshStandardMaterial({color:0x2f8f5b,roughness:.8,side:THREE.DoubleSide,emissive:0x0f3a24});
  wm.onBeforeCompile=function(s){s.uniforms.ct=time;
    s.vertexShader="uniform float ct;\n"+s.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed.x*=1.0-position.y*.75;transformed.x+=sin(ct*1.3+position.y*3.0+modelMatrix[3].x+modelMatrix[3].z)*.3*position.y;");};
  var patches=[[-2.6,-7],[3,-8],[-5,-11],[6,-12],[0,-13],[-8,-3],[8,-4],[-7,7],[7,8],[0,10],[11,-1],[-11,-9],[3,-4.6]];
  patches.forEach(function(p,i){
    var x=p[0],z=p[1];
    var c=new THREE.Group();c.position.set(x,ground(x,z),z);o.scene.add(c);branch(c,rand(.6,1),rand(.1,.16),3,cc[i%5]);
    var br=new THREE.Mesh(brain,cc[(i+2)%5]),bx=x+rand(-1.4,1.4),bz=z+rand(-1,1),rr=rand(.3,.6);
    br.position.set(bx,ground(bx,bz)+rr*.4,bz);br.scale.set(rr,rr*.75,rr);o.scene.add(br);
    for(var k=0;k<9;k++){var w=new THREE.Mesh(weedGeo,wm),wx=x+rand(-1.8,1.8),wz=z+rand(-1.2,1.2);
      w.position.set(wx,ground(wx,wz),wz);w.scale.y=rand(1,3);w.rotation.y=rand(0,3.14);o.scene.add(w);}
  });
  ["Rock_Moss_1","Rock_Moss_4"].forEach(function(n,k){model(n,function(m){var proto=fit(m,1,true);patches.forEach(function(p,i){
    if(i%2!==k)return;var c=proto.clone(true),x=p[0]+(k?1.4:-1.4),z=p[1]-.6;c.position.set(x,ground(x,z)-.15,z);c.scale.setScalar(rand(1,2.4));c.rotation.y=i;o.scene.add(c);});});});
  /* schools of tiny fish (Quaternius models, frozen pose, instanced) */
  ["Tetra","YellowTang"].forEach(function(n,kind){
    model(n,function(m){
      m.scene.updateMatrixWorld(true);
      var parts=[];m.scene.traverse(function(s){
        if(!s.isMesh)return;var g=s.geometry.clone(),p=g.attributes.position,v=V();
        for(var i=0;i<p.count;i++){v.fromBufferAttribute(s.geometry.attributes.position,i);if(s.isSkinnedMesh){s.applyBoneTransform(i,v);}v.applyMatrix4(s.matrixWorld);p.setXYZ(i,v.x,v.y,v.z);}
        g.deleteAttribute("skinIndex");g.deleteAttribute("skinWeight");g.computeVertexNormals();parts.push([g,s.material]);
      });
      var box=new THREE.Box3();parts.forEach(function(q){q[0].computeBoundingBox();box.union(q[0].boundingBox)});
      var c=box.getCenter(V()),sz=box.getSize(V()),k=.38/Math.max(sz.x,sz.y,sz.z);
      parts.forEach(function(q){q[0].translate(-c.x,-c.y,-c.z);q[0].scale(k,k,k);});
      for(var sch=0;sch<2;sch++)(function(sch){
        var N=22,off=[],meshes=parts.map(function(q){var mt=q[1].clone();mt.metalness=0;mt.roughness=.6;mt.emissive=mt.color.clone();mt.emissiveMap=mt.map;mt.emissiveIntensity=.35;var im=new THREE.InstancedMesh(q[0],mt,N);im.frustumCulled=false;o.scene.add(im);return im;});
        for(var i=0;i<N;i++)off.push([rand(-1.3,1.3),rand(-.7,.7),rand(-1.3,1.3),rand(0,6.28)]);
        var dm=new THREE.Object3D(),R0=6+kind*1.5+sch*2.5,sp=(sch?-1:1)*(.17+kind*.04),base=kind*2.2+sch*3.6+2.4;
        o.tick.push(function(t){
          var an=base+t*sp;
          for(var i=0;i<N;i++){var f=off[i],a=an+f[0]/R0;
            dm.position.set(Math.sin(a)*(R0+f[2]*.6),(sch?1.6:-1.4)+kind*.8+f[1]+Math.sin(t*1.8+f[3])*.15,Math.cos(a)*(R0+f[2]*.6));
            dm.rotation.set(0,a+(sp>0?Math.PI/2:-Math.PI/2)+Math.sin(t*9+f[3])*.14,0);dm.updateMatrix();
            meshes.forEach(function(x){x.setMatrixAt(i,dm.matrix)});}
          meshes.forEach(function(x){x.instanceMatrix.needsUpdate=true});
        });
      })(sch);
    });
  });
  /* soft shafts of sunlight, faded at every edge */
  var rayMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:time},
    vertexShader:"varying vec2 v;varying float s;void main(){v=uv;s=modelMatrix[3].x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
    fragmentShader:"uniform float t;varying vec2 v;varying float s;void main(){float a=pow(sin(v.x*3.14159),3.0)*smoothstep(0.0,.6,v.y)*smoothstep(1.0,.8,v.y);a*=.1+.05*sin(t*.7+s*3.0);gl_FragColor=vec4(.6,.92,1.0,a);}"});
  for(var r=0;r<10;r++){
    var beam=new THREE.Mesh(new THREE.PlaneGeometry(rand(1,3),14),rayMat),an=r/10*6.283,rd=rand(9,16);
    beam.position.set(Math.sin(an)*rd,1,Math.cos(an)*rd);beam.rotation.set(0,an,rand(.15,.35),"YXZ");o.scene.add(beam);
  }
  var motes=points(500,function(){return [rand(-15,15),rand(-5,6),rand(-15,15)]},.06,0xcff8ff,.45);o.scene.add(motes);
  o.pitch=-.05;
  o.tick.push(function(t){time.value=t;});
  title("Sea of Wishes","Pop the glowing bubbles · tap a fish to say hello");
  var names=["Clownfish","BlueTang","Koi","Puffer","ButterflyFish"],lines=["Blub. (Translation: you look lovely today.)","This little one followed you all the way here.","Koi are for luck. You are mine.","Even the puffer fish is shy around you.","It does a happy spin just for you."];
  for(var f=0;f<16;f++)(function(f){
    var g=new THREE.Group(),r=rand(5,10),y=rand(-3,3),pop=0,sp=rand(.12,.3)*(f%2?1:-1),ph=f/16*6.28,spin=0;o.scene.add(g);
    model(names[f%5],function(m){var w=fit(m,rand(.9,1.4));animate(w,m,o,"Swimming_Normal");g.add(w)});
    o.tappable(g,.85,function(){spin=6.283;pop=1;G.chime(f);G.burst(innerWidth/2,innerHeight*.45,16,false);card(names[f%5].replace(/([a-z])([A-Z])/,"$1 $2"),lines[f%5]);});
    o.tick.push(function(t,dt){
      var an=ph+t*sp;g.position.set(Math.sin(an)*r,y+Math.sin(t+ph)*.3,Math.cos(an)*r);
      spin=Math.max(0,spin-dt*7);pop=Math.max(0,pop-dt*3);g.scale.setScalar(1+Math.sin(pop*Math.PI)*.35);g.rotation.y=an+(sp>0?Math.PI/2:-Math.PI/2)+spin;
    });
  })(f);
  [["Whale",9,6,17,.07],["Manta_ray",3.4,2,11,-.13],["Dolphin",2.6,3.5,8,.3]].forEach(function(c,i){
    var g=new THREE.Group();o.scene.add(g);
    model(c[0],function(m){var w=fit(m,c[1]);if(m.animations.length)animate(w,m,o,m.animations[0].name.split("|").pop());g.add(w)});
    o.tick.push(function(t){var an=i*2+t*c[4]+2.6;g.position.set(Math.sin(an)*c[3],c[2]+Math.sin(t*.4+i)*.6,Math.cos(an)*c[3]);g.rotation.y=an+(c[4]>0?Math.PI/2:-Math.PI/2);});
  });
  var words=TEXT.sentence.split(" "),found=0;
  function showSentence(){
    foot('<div class="dcard">'+words.map(function(w,i){return '<span class="dword'+(i<found?" on":"")+'">'+esc(w)+"</span>"}).join(" ")+"</div>");
  }
  showSentence();
  var bubbleGeo=new THREE.SphereGeometry(.42,20,16);
  words.forEach(function(w,i){
    var g=new THREE.Group(),a=i/words.length*6.283+.2,r=rand(4,6.5),base=rand(-4,4),popped=false;o.scene.add(g);
    g.add(new THREE.Mesh(bubbleGeo,new THREE.MeshStandardMaterial({color:0xbff6ff,transparent:true,opacity:.32,roughness:.05,metalness:.1,emissive:0x5fd0e0,emissiveIntensity:.5,depthWrite:false})));
    g.add(glow("rgba(160,240,255,.9)",1.5,.55));
    var hit=o.tappable(g,.75,function(){
      if(popped)return;popped=true;g.visible=false;found++;G.sfx("pluck",.7);G.chime(found);G.buzz(20);showSentence();
      G.burst(innerWidth/2,innerHeight*.4,22,false);
      sub(found<words.length?(words.length-found)+" bubbles left — look all around you":"The sea has spoken 🌊");
      if(found===words.length)win("ocean");
    });
    hit.userData.live=function(){return !popped};
    o.tick.push(function(t){var y=((base+t*.28+5)%9)-4.2;g.position.set(Math.sin(a)*r,y,-Math.cos(a)*r);g.scale.setScalar(1+Math.sin(t*2+i)*.06);});
  });
  o.tick.push(function(t){motes.position.y=Math.sin(t*.3)*.5;o.pos.y=Math.sin(t*.5)*.25;});
  return o;
}

/* ================= SNOW FOREST (walkable) ================= */
function buildForest(){
  var o=world();o.scene.background=gradientSky("#0a1640","#27457a","#8fb0d0");o.scene.fog=new THREE.Fog(0x6f8fb8,14,46);
  lights(o.scene,0xcfe0ff,0x6a7fa0,1.6,0xdde8ff,1.5);
  var ground=new THREE.Mesh(new THREE.CircleGeometry(60,64),new THREE.MeshStandardMaterial({color:0xe8f1fb,roughness:1}));
  ground.rotation.x=-Math.PI/2;o.scene.add(ground);
  var moon=glow("rgba(210,230,255,.9)",14,1);moon.position.set(-20,22,-45);o.scene.add(moon);
  var trees=[];
  for(var i=0;i<44;i++){var a=rand(0,6.28),r=i<30?rand(7,19):rand(19,26);trees.push([Math.sin(a)*r,Math.cos(a)*r,rand(3,6)]);}
  ["PineTree_Snow_1","PineTree_Snow_2"].forEach(function(n,k){
    model(n,function(m){var proto=fit(m,1,true);trees.forEach(function(p,i){if(i%2!==k)return;var c=proto.clone(true);c.position.set(p[0],0,p[1]);c.scale.setScalar(p[2]);c.rotation.y=i;o.scene.add(c);});});
  });
  model("Rock_Snow_1",function(m){var proto=fit(m,1,true);for(var i=0;i<14;i++){var c=proto.clone(true),a=rand(0,6.28),r=rand(3,16);c.position.set(Math.sin(a)*r,0,Math.cos(a)*r);c.scale.setScalar(rand(.4,1.1));o.scene.add(c);}});
  var snow=points(900,function(){return [rand(-25,25),rand(0,14),rand(-25,25)]},.13,0xffffff,.9);o.scene.add(snow);
  title("Snow Forest","Tap the snow to walk · find 5 fallen stars");
  var target=V(0,0,0),player=V(0,0,0),got=0;
  var marker=new THREE.Mesh(new THREE.RingGeometry(.3,.42,32),new THREE.MeshBasicMaterial({color:0x4f7fd0,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
  marker.rotation.x=-Math.PI/2;marker.position.y=.03;o.scene.add(marker);

  var dog=new THREE.Group();dog.position.set(.6,0,-4);o.scene.add(dog);var dogW=null;
  model("ShibaInu",function(m){dogW=fit(m,1.3,true);animate(dogW,m,o,"Idle");dog.add(dogW)});
  o.tappable(dog,.6,function(){G.sfx("confirm",.5);G.burst(innerWidth/2,innerHeight*.55,30,false);card("Your snow puppy","*happy tail* He will walk with you as far as you like.");});
  o.label(dog,"pet me",1.6);
  [["Deer",-6,-8,2.4,"A shy deer","She only comes close to gentle people. So of course she came to you."],
   ["Fox",7,-5,1.6,"A winter fox","He says the warmest thing in this forest just walked in."]].forEach(function(d){
    var g=new THREE.Group(),w=null,walk=0,goal=V(d[1],0,d[2]),wait=rand(2,5);g.position.copy(goal);o.scene.add(g);
    model(d[0],function(m){w=fit(m,d[3],true);animate(w,m,o,"Idle");g.add(w)});
    o.tappable(g,1.3,function(){G.chime(2);G.buzz(15);card(d[4],d[5]);});
    o.tick.push(function(t,dt){
      var v=goal.clone().sub(g.position),dist=v.length();
      if(dist>.2){g.position.addScaledVector(v.normalize(),dt*.9);g.rotation.y=Math.atan2(v.x,v.z);if(w)w.userData.play("Walk");}
      else{if(w)w.userData.play("Idle");wait-=dt;if(wait<0){wait=rand(3,7);goal.set(d[1]+rand(-3,3),0,d[2]+rand(-3,3));}}
    });
  });
  var spots=[[0,-6.5],[8,-9],[-10,-3],[9,6],[-5,10]],pickups=[];
  var starGeo=(function(){var s=new THREE.Shape();for(var i=0;i<10;i++){var a=i*Math.PI/5+Math.PI/2,r=i%2?.2:.46;s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r);}
    var g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});g.center();return g;})();
  spots.forEach(function(p,i){
    var g=new THREE.Group();g.position.set(p[0],.9,p[1]);o.scene.add(g);
    var s=new THREE.Mesh(starGeo,new THREE.MeshStandardMaterial({color:0xffd34d,emissive:0xffb400,emissiveIntensity:.8,fog:false}));g.add(s);
    g.add(glow("rgba(255,200,70,.9)",2.4,.7));
    var beam=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,12,8,1,true),new THREE.MeshBasicMaterial({color:0xffd97a,transparent:true,opacity:.3,depthWrite:false,fog:false}));beam.position.y=6;g.add(beam);
    var item={g:g,got:false};pickups.push(item);
    o.tappable(g,1,function(){if(!item.got){target.set(p[0],0,p[1]);G.sfx("select",.4);}});
    o.tick.push(function(t){s.rotation.y=t*1.6+i;g.position.y=.9+Math.sin(t*2+i)*.15;});
  });
  o.onEmptyTap=function(ray){
    var plane=new THREE.Plane(V(0,1,0),0),p=V();
    if(ray.ray.intersectPlane(plane,p)&&p.distanceTo(player)<40){if(p.length()>18)p.setLength(18);target.copy(p);marker.position.set(p.x,.03,p.z);marker.material.opacity=1;G.sfx("select",.25);foot("");}
  };
  o.tick.push(function(t,dt){
    var v=target.clone().sub(player),dist=v.length();
    if(dist>.1){var step=Math.min(dist,dt*4.2);player.addScaledVector(v.normalize(),step);
      var want=Math.atan2(-v.x,-v.z),df=Math.atan2(Math.sin(want-o.yaw),Math.cos(want-o.yaw));if(!o.down&&dist>2)o.yaw+=df*Math.min(1,dt*1.3);}
    o.pos.set(player.x,2.1+(dist>.1&&!reduced?Math.abs(Math.sin(t*9))*.06:0),player.z);
    marker.material.opacity=Math.max(0,marker.material.opacity-dt*.6);
    /* puppy trots just ahead and to the side */
    var side=V(player.x-Math.sin(o.yaw)*4+Math.cos(o.yaw)*.6,0,player.z-Math.cos(o.yaw)*4-Math.sin(o.yaw)*.6);
    var d=side.sub(dog.position),dl=d.length();
    if(dl>.35){dog.position.addScaledVector(d.normalize(),Math.min(dl,dt*(dl>2?5:2.4)));dog.rotation.y=Math.atan2(d.x,d.z);if(dogW)dogW.userData.play(dl>1.5?"Gallop":"Walk");}
    else{dog.rotation.y=Math.atan2(player.x-dog.position.x,player.z-dog.position.z);if(dogW)dogW.userData.play("Idle");}
    pickups.forEach(function(it){
      if(it.got||Math.hypot(player.x-it.g.position.x,player.z-it.g.position.z)>2.2)return;
      it.got=true;it.g.visible=false;G.chime(got);G.sparkle();G.buzz(30);G.burst(innerWidth/2,innerHeight*.45,40,false);
      card("Star "+(got+1)+" of 5",TEXT.stars[got]);got++;sub(got<5?(5-got)+" still hiding — look for golden light":"Every star found ⭐");
      if(got===5)win("forest");
    });
    var sp=snow.geometry.attributes.position;
    for(var i=0;i<sp.count;i++){var y=sp.getY(i)-dt*(.7+(i%5)*.12);if(y<0)y=14;sp.setY(i,y);sp.setX(i,sp.getX(i)+Math.sin(t+i)*dt*.2);}
    sp.needsUpdate=true;
  });
  o.pos.set(0,2.1,0);o.pitch=-.12;
  return o;
}

/* ================= LANTERN SKY ================= */
function buildSky(){
  var o=world();o.scene.background=gradientSky("#0b0b35","#5a2f6e","#f08a5d");
  lights(o.scene,0xffd0b0,0x301c44,1.3,0xffc890,1.4);
  stars(o.scene,500,150);
  /* snow-capped mountain ring */
  function range(dist,h,body,n,off){
    for(var i=0;i<n;i++){var a=i/n*6.283+off,H=h*rand(.6,1.35),Rr=H*rand(1,1.35);
      var g=new THREE.Group();g.position.set(Math.sin(a)*dist,-9+H/2,Math.cos(a)*dist);o.scene.add(g);
      g.add(new THREE.Mesh(new THREE.ConeGeometry(Rr,H,7),new THREE.MeshStandardMaterial({color:body,roughness:1,flatShading:true})));
      var cap=new THREE.Mesh(new THREE.ConeGeometry(Rr*.32,H*.32,7),new THREE.MeshStandardMaterial({color:0xfff0ee,roughness:.9,flatShading:true,emissive:0x503040}));cap.position.y=H*.345;g.add(cap);}
  }
  range(95,30,0x3b2a5c,16,0);range(70,17,0x241a40,14,.2);
  var lake=new THREE.Mesh(new THREE.CircleGeometry(110,48),new THREE.MeshStandardMaterial({color:0x4a3570,roughness:.4,metalness:.2,emissive:0x1c1238}));lake.rotation.x=-Math.PI/2;lake.position.y=-9;o.scene.add(lake);
  model("Cloud1",function(m){var proto=fit(m,6);proto.traverse(function(c){if(c.isMesh)c.material=new THREE.MeshStandardMaterial({color:0xffd9e6,roughness:1,emissive:0x6a3a60,flatShading:true});});for(var i=0;i<10;i++){var c=proto.clone(true),a=i*.63,r=rand(30,45);c.position.set(Math.sin(a)*r,rand(8,20),Math.cos(a)*r);c.scale.setScalar(rand(.6,1.3));o.scene.add(c);
    (function(c,a,r){o.tick.push(function(t){var an=a+t*.012;c.position.x=Math.sin(an)*r;c.position.z=Math.cos(an)*r;});})(c,a,r);}});
  var lanternGeo=new THREE.CylinderGeometry(.34,.24,.62,10,1,true);
  var lanternMat=new THREE.MeshBasicMaterial({color:0xffb45a,side:THREE.DoubleSide,transparent:true,opacity:.93});
  function lantern(x,y,z,s,speed){
    var g=new THREE.Group();g.add(new THREE.Mesh(lanternGeo,lanternMat));
    var gl=glow("rgba(255,150,60,.95)",1.9,.6);g.add(gl);g.position.set(x,y,z);g.scale.setScalar(s);o.scene.add(g);
    var ph=rand(0,6.28);o.tick.push(function(t,dt){g.position.y+=speed*dt;g.position.x+=Math.sin(t*.6+ph)*dt*.18;if(!g.userData.wish&&g.position.y>18)g.position.y=-7;});
    return g;
  }
  for(var i=0;i<70;i++){var a=rand(0,6.28),r=rand(9,34);lantern(Math.sin(a)*r,rand(-7,18),Math.cos(a)*r,rand(.6,1.2),rand(.25,.55));}
  title("Lantern Sky","Make a wish · then tap the sky for fireworks");
  var wishes=[];try{wishes=JSON.parse(localStorage.getItem("prashu-wishes")||"[]")}catch(e){}
  var sent=0;
  function form(){
    foot('<input id="wishIn" maxlength="80" placeholder="Write your wish, Prashu…" aria-label="Your wish"><button class="btn rose" id="sendWish">Release my lantern 🏮</button>');
    var inp=$("#wishIn"),go=function(){
      var w=inp.value.trim()||"(a secret wish)";wishes.push(w);try{localStorage.setItem("prashu-wishes",JSON.stringify(wishes.slice(-20)))}catch(e){}
      var fx=-Math.sin(o.yaw),fz=-Math.cos(o.yaw);var l=lantern(fx*4.5,-1.6,fz*4.5,1.3,.85);l.userData.wish=true;o.pitch=.12;
      var lab=o.label(l,"“"+(w.length>34?w.slice(0,33)+"…":w)+"”",-.75);$("#dimLabels").appendChild(lab.el);
      o.tappable(l,.6,function(){card("Your wish",w)});
      G.sparkle();G.sfx("confirm",.6);G.buzz(30);sent++;inp.blur();
      sub("Your wish is on its way ✨");
      card("Sent to the sky","I hope it comes true. If I can help it come true, I will.");
      if(sent===1)win("sky");else foot($("#dimFoot").innerHTML);
      var again=document.createElement("button");again.className="btn ghost";again.textContent="Make another wish";again.onclick=form;$("#dimFoot").appendChild(again);
      var wb=$("#winBtn");if(wb)wb.onclick=function(){travel("hub")};
    };
    $("#sendWish").onclick=go;inp.onkeydown=function(e){if(e.key==="Enter")go()};
  }
  form();
  var works=[];
  o.onEmptyTap=function(ray){
    var p=ray.ray.origin.clone().addScaledVector(ray.ray.direction,16),col=new THREE.Color().setHSL(Math.random(),.9,.65),vel=[];
    var pts=points(110,function(){var v=V(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(rand(3,5));vel.push(v);return [0,0,0]},.55,col,1);
    pts.position.copy(p);o.scene.add(pts);works.push({p:pts,v:vel,life:0});G.sfx("glass",.6);G.chime(works.length);G.buzz(10);
  };
  o.tick.push(function(t,dt){
    for(var i=works.length-1;i>=0;i--){var w=works[i];w.life+=dt;var at=w.p.geometry.attributes.position,d=(1-Math.exp(-w.life*2.4))/2.4*1.6;
      for(var k=0;k<w.v.length;k++)at.setXYZ(k,w.v[k].x*d,w.v[k].y*d-w.life*w.life*.5,w.v[k].z*d);
      at.needsUpdate=true;w.p.material.opacity=Math.max(0,1-w.life/1.8);
      if(w.life>1.8){o.scene.remove(w.p);w.p.geometry.dispose();w.p.material.dispose();works.splice(i,1);}}
  });
  o.pitch=.08;
  return o;
}

/* ================= THE HEART (secret) ================= */
function buildHeart(){
  var o=world();o.look=false;o.scene.background=new THREE.Color(0x12051c);stars(o.scene,900,80);
  title("The Heart of It All","Press and hold anywhere");
  /* sample her name from a 2D canvas into particle targets */
  var c=document.createElement("canvas");c.width=420;c.height=120;var x=c.getContext("2d");
  x.fillStyle="#fff";x.font="96px 'Great Vibes', cursive";x.textAlign="center";x.textBaseline="middle";x.fillText("Prashu",210,58);
  var d=x.getImageData(0,0,420,120).data,name=[];
  for(var yy=0;yy<120;yy+=3)for(var xx=0;xx<420;xx+=3)if(d[(yy*420+xx)*4+3]>120)name.push([(xx-210)/60,(60-yy)/60+.2,rand(-.08,.08)]);
  var N=Math.max(name.length,600),heart=[],from=[];
  for(var i=0;i<N;i++){var u=Math.random()*6.283,s=.14*(i%3?1:Math.sqrt(Math.random()));
    heart.push([16*Math.pow(Math.sin(u),3)*s,(13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u))*s+.3,rand(-.3,.3)]);
    from.push([rand(-9,9),rand(-9,9),rand(-6,3)]);}
  var cloud=points(N,function(i){return from[i]},.14,0xff9ab5,1);o.scene.add(cloud);
  var hold=0,done=false,pulse=0;
  foot('<div class="dcard">Hold your finger on the screen…</div>');
  o.tick.push(function(t,dt){
    if(!done){hold=Math.max(0,Math.min(1,hold+(o.down?dt/3:-dt/4)));
      if(o.down){pulse+=dt;if(pulse>.75-hold*.45){pulse=0;G.tone(110+hold*110,0,.35,.14);G.buzz(20);}}
      if(hold>=1){done=true;G.sparkle();G.sfx("max",.7);G.burst(innerWidth/2,innerHeight*.45,120,true);
        sub("");card("For Prashu",TEXT.heart+" "+TEXT.from);
        foot($("#dimFoot").innerHTML+'<button class="btn" id="winBtn">Back to the portals</button>');$("#winBtn").onclick=function(){travel("hub")};}
      else sub(hold>.02?Math.round(hold*100)+"% … don't let go":"Press and hold anywhere");}
    var at=cloud.geometry.attributes.position,k=done?Math.min(1,(o.doneT=(o.doneT||0)+dt)/2.5):0,e=hold*hold*(3-2*hold),beat=1+Math.max(0,Math.sin(t*5))*.04*hold;
    for(var i=0;i<N;i++){
      var h=heart[i],f=from[i],nm=name[i%name.length];
      var px=f[0]+(h[0]*beat-f[0])*e+(1-e)*Math.sin(t*.5+i)*.3,py=f[1]+(h[1]*beat-f[1])*e+(1-e)*Math.cos(t*.4+i)*.3,pz=f[2]+(h[2]-f[2])*e;
      if(k>0){var ke=k*k*(3-2*k);px+=(nm[0]-px)*ke;py+=(nm[1]-py)*ke;pz+=(nm[2]-pz)*ke;}
      at.setXYZ(i,px,py,pz);
    }
    at.needsUpdate=true;cloud.material.size=done?.11:.14;
    var a=innerWidth/innerHeight,z=Math.max(7,3.6/(Math.tan(o.camera.fov*Math.PI/360)*a));
    o.camera.position.set(Math.sin(t*.3)*.25,0,z);o.camera.lookAt(0,0,0);
  });
  return o;
}

var BUILD={hub:buildHub,galaxy:buildGalaxy,ocean:buildOcean,forest:buildForest,sky:buildSky,heart:buildHeart};

/* ---------- travel ---------- */
function dispose(o){
  if(!o)return;
  o.scene.traverse(function(m){if(m.geometry)m.geometry.dispose();});
}
function show(name){
  dispose(cur);
  $("#dimLabels").innerHTML="";foot("");
  document.body.classList.add("in-dim");
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));sized="";
  cur=BUILD[name]();cur.name=name;
  cur.labels.forEach(function(l){$("#dimLabels").appendChild(l.el)});
  $("#dimBack").textContent=name==="hub"?"‹ Back home":"‹ Portals";
  G.startRender();
}
function travel(name){
  if(busy||!G)return;
  R=G.renderer();
  if(!R){G.error("This device cannot open the 3D portals.");return;}
  busy=true;G.startMusic();
  warp(function(){show(name)});
}
function home(){
  if(busy)return;busy=true;
  warp(function(){dispose(cur);cur=null;document.body.classList.remove("in-dim");$("#dimLabels").innerHTML="";foot("");G.resize();});
}
$("#dimBack").addEventListener("click",function(){G.sfx("close",.4);if(cur&&cur.name!=="hub")travel("hub");else home();});
portalBtn.addEventListener("click",function(){travel("hub")});

/* ---------- input ---------- */
ui.addEventListener("contextmenu",function(e){if(e.target.id!=="wishIn")e.preventDefault()});
/* keep the wish box above the on-screen keyboard */
if(window.visualViewport)["resize","scroll"].forEach(function(ev){visualViewport.addEventListener(ev,function(){
  var hidden=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop);
  $("#dimFoot").style.bottom=hidden>80?(hidden+10)+"px":"";
});});
var ray=null;
/* nearest target within a finger's width, so small moving things are easy to hit */
function pick(x,y){
  var best=null,bd=1e9,p=V(),c=cur.camera;
  c.updateMatrixWorld();cur.scene.updateMatrixWorld();
  var f=innerHeight/2/Math.tan(c.fov*Math.PI/360);
  cur.taps.forEach(function(h){
    if(!h.parent.visible||(h.userData.live&&!h.userData.live()))return;
    h.getWorldPosition(p);var dist=p.distanceTo(c.position);p.project(c);if(p.z>1)return;
    var r=Math.max(44,h.geometry.parameters.radius*h.parent.scale.x*f/dist);
    var s=Math.hypot((p.x*.5+.5)*innerWidth-x,(-p.y*.5+.5)*innerHeight-y)/r;
    if(s<1&&s<bd){bd=s;best=h;}
  });
  return best;
}
function ripple(x,y){
  var r=document.createElement("i");r.className="ripple";r.style.left=x+"px";r.style.top=y+"px";
  ui.appendChild(r);setTimeout(function(){r.remove()},450);
}
ui.addEventListener("pointerdown",function(e){
  if(!cur||e.target!==ui||busy)return;
  cur.down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,used:false,id:e.pointerId};
  try{ui.setPointerCapture(e.pointerId)}catch(err){}
  ripple(e.clientX,e.clientY);
  var hit=pick(e.clientX,e.clientY);
  if(hit){cur.down.used=true;hit.userData.tap();}
});
ui.addEventListener("pointermove",function(e){
  var d=cur&&cur.down;if(!d||d.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>14)d.moved=true;
  if(d.moved&&cur.look){cur.yaw+=(e.clientX-d.lx)*.0055;cur.pitch=Math.max(-.8,Math.min(.8,cur.pitch+(e.clientY-d.ly)*.004));}
  d.lx=e.clientX;d.ly=e.clientY;
});
function up(e){
  var d=cur&&cur.down;if(!d||d.id!==e.pointerId)return;
  cur.down=null;
  if(d.used||d.moved||e.type==="pointercancel"||busy||!cur.onEmptyTap)return;
  ray=ray||new THREE.Raycaster();cur.camera.updateMatrixWorld();
  ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1),cur.camera);
  cur.onEmptyTap(ray);
}
ui.addEventListener("pointerup",up);ui.addEventListener("pointercancel",up);
addEventListener("keydown",function(e){
  if(!cur||!cur.look||e.target.tagName==="INPUT")return;
  if(e.key==="ArrowLeft")cur.yaw+=.15;else if(e.key==="ArrowRight")cur.yaw-=.15;
});

/* ---------- per-frame, called by the main render loop ---------- */
var pv=null,sized="";
function frame(dt){
  var o=cur;if(!o)return false;
  clockT+=dt;
  var key=innerWidth+"x"+innerHeight;
  var a=innerWidth/innerHeight;o.camera.aspect=a;o.camera.fov=a<1?72:58;o.camera.updateProjectionMatrix();
  if(sized!==key){sized=key;R.setSize(innerWidth,innerHeight);}
  o.mixers.forEach(function(m){m.update(dt)});
  o.tick.forEach(function(f){f(clockT,dt)});
  if(o.look){o.camera.position.copy(o.pos);o.camera.rotation.set(o.pitch,o.yaw,0,"YXZ");}
  o.camera.updateMatrixWorld();
  pv=pv||V();
  o.labels.forEach(function(l){
    l.obj.getWorldPosition(pv);pv.y+=l.dy;pv.project(o.camera);
    var vis=pv.z<1&&Math.abs(pv.x)<1.2&&Math.abs(pv.y)<1.2&&l.obj.visible;
    l.el.style.display=vis?"":"none";
    if(vis){l.el.style.left=(pv.x*.5+.5)*innerWidth+"px";l.el.style.top=(-pv.y*.5+.5)*innerHeight+"px";}
  });
  R.render(o.scene,o.camera);
  return true;
}

window.DIM={
  init:function(bridge){G=bridge;loader=new THREE.GLTFLoader();},
  frame:frame,travel:travel,
  unlock:function(){portalBtn.classList.add("on")},
  get active(){return !!cur},
  get world(){return cur}
};
})();
