'use strict';
(()=>{
const tr=GardenText.t;
const T=THREE, V=T.Vector3, PI=Math.PI, tau=2*PI, {sin,cos}=Math;
const $=s=>document.querySelector(s),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.08,160);
const compact=innerWidth<780;
const gfx=new T.WebGLRenderer({antialias:true});
const canvas=gfx.domElement;
document.body.prepend(canvas);
gfx.shadowMap.enabled=true;gfx.toneMapping=T.ACESFilmicToneMapping;gfx.toneMappingExposure=1.13;gfx.shadowMap.type=T.PCFSoftShadowMap;
scene.background=new T.Color(0xffebca);
scene.fog=new T.FogExp2(0xffe4bf,.0045);
const sun=new T.DirectionalLight(0xffdd99,3.16),sky=new T.HemisphereLight(0xe1eeff,0x9c9993,1.38);
sun.position.set(-24,20,-9);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:.2,far:70});
sun.shadow.mapSize.setScalar(compact?1024:2048);sun.shadow.normalBias=.022;sun.shadow.bias=-.00025;
const fill=new T.DirectionalLight(0xffe3be,.84);
fill.position.set(6,7,16);
scene.add(sun,sky,fill);
let seed=829;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const land=new T.Group();scene.add(land);
const sx=1.24,sz=1.62;
const grounds=new T.Group();grounds.scale.set(sx,1,sz);land.add(grounds);
const crossing=new T.Group();crossing.scale.set(.67,1,1);crossing.rotation.y=.2;land.add(crossing);
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14),rock=new T.DodecahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,12);
const mats=new Map(),wood=0x793c22,oak=0xb26936,tile=0x35424c,gold=0xefad46,stone=0xdec8a8,cream=0xffedc9;
const lamp=new T.MeshBasicMaterial({color:0xffda81,toneMapped:false});
function add(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z);
function shape(p,g,c,x,y,z,w=1,h=1,d=1){
 if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));
 const m=add(p,new T.Mesh(g,c.isMaterial?c:mats.get(c)),x,y,z);
 m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;return m;
}
const box=(p,c,x,y,z,w,h,d)=>shape(p,cube,c,x,y,z,w,h,d);
const ball=(p,c,x,y,z,w,h=w,d=w)=>shape(p,sphere,c,x,y,z,w,h,d);
const cyl=(p,c,x,y,z,r,h)=>shape(p,tube,c,x,y,z,r,h,r);
function rod(p,c,a,b,r){
 const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5);
 const m=cyl(p,c,...mid.toArray(),r,A.distanceTo(B));
 m.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());return m;
}
function ring(p,c,x,y,z,r,t){return shape(p,new T.TorusGeometry(r,t,8,48),c,x,y,z)}
function lantern(p,x,y,z){
 glow(p,x,y,z,1.96);
 cyl(p,wood,x,y+.44,z,.013,.44);
 ball(p,lamp,x,y,z,.18,.29,.18);
 for(const dy of [-.18,-.09,0,.09,.18])cyl(p,0xcd772b,x,y+dy,z,.185*Math.sqrt(1-(dy/.29)**2),.009);
 for(const i of [-1,1])cyl(p,wood,x,y+i*.26,z,.13,.075);
 cyl(p,0xb6411c,x,y-.4,z,.025,.23);
}
// Materials are embedded locally, including the split stone, moss, timber and tile atlas.
const loader=new T.TextureLoader();
function texture(key,u=1,v=1){
 const tex=loader.load(gardenTextures[key]);
 tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
 tex.repeat.set(u,v);tex.anisotropy=4;
 return tex;
}
const timber=texture('wood'),grass=texture('moss',9,7),slates=texture('roof'),pavers=texture('path');
function finish(map,colour,relief,roughness=.8){
 return new T.MeshStandardMaterial({map,color:colour,bumpMap:map,bumpScale:relief,roughness});
}
mats.set(wood,finish(timber,0xdbccbc,.025,.46));
mats.set(oak,finish(timber,0xfff3e5,.018,.48));
mats.set(gold,new T.MeshStandardMaterial({color:gold,metalness:.26,roughness:.32}));
const paper=texture('screen',2,1);
const lattice=finish(paper,0xffdfaa,.024);
lattice.emissiveMap=paper;lattice.emissive.set(0xffbb67);lattice.emissiveIntensity=.56;
const silk=finish(texture('screen',1,1),0xecd7af,.012);
silk.emissiveMap=silk.map;silk.emissive.set(0xffca82);silk.emissiveIntensity=.24;
const carving=finish(texture('frieze',3,1),0xffebc4,.032,.46);
const granite=finish(texture('crag'),0xfff4dd,.11);
mats.set(stone,finish(texture('lime'),0xfff8ed,.045));
mats.set(0x5c3821,finish(texture('wood',3,1),0xb79a88,.07));
const moss=finish(grass,0xe4d59b,.07);
const paving=finish(pavers,0xffecd0,.055);
// Align paving across adjacent slabs, including their bevels and vertical risers.
paving.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 vec3 pavingPos=(instanceMatrix*vec4(position,1.)).xyz;
 vMapUv=(pavingPos.xz+vec2(.27,.83)*pavingPos.y)/2.8;
 vBumpMapUv=vMapUv;
 `);
};
const ceramic=finish(slates,0xe0e6f2,.028,.48);
ceramic.side=T.DoubleSide;
const roofEdge=new T.MeshStandardMaterial({color:0x485161,roughness:.43});
const mist=new T.MeshBasicMaterial({map:texture('hills',3,1),side:T.BackSide,fog:false});
const backdrop=add(scene,new T.Mesh(new T.CylinderGeometry(68,68,66,160,1,true),mist),0,-5,0);
const outerPond=new T.MeshStandardMaterial({color:0x658f86,roughness:.39});
const shore=add(scene,new T.Mesh(new T.CircleGeometry(69,128),outerPond),0,-32,0);
shore.rotation.x=-PI/2;
const glowData=new Uint8Array(64*64*4);
for(let i=0;i<4096;i++){
 const radius=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
 glowData.set([255,193,83,Math.round(190*Math.max(0,1-radius)**3)],4*i);
}
const halo=new T.DataTexture(glowData,64,64);
halo.needsUpdate=true;halo.magFilter=T.LinearFilter;
const bloom=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,opacity:1.1,depthWrite:false});
function glow(p,x,y,z,size){
 const sprite=add(p,new T.Sprite(bloom),x,y,z);
 sprite.scale.setScalar(size);
}
box(grounds,0x756044,0,-1.25,0,34,1.5,26);
box(grounds,moss,0,-.365,0,33.95,.14,25.95);
// Project a mirrored camera onto the pond and perturb the reflection in world space.
const lake=new T.MeshStandardMaterial({color:0x136563,roughness:.29,metalness:.05});
const disk=new T.CylinderGeometry(1,1,1,128);
const waterTime={value:0},mirror=new T.PerspectiveCamera(),reflection=new T.WebGLRenderTarget(compact?400:768,compact?400:512);
const projection=new T.Matrix4(),clip=new T.Plane(new V(0,1,0),.28);
let surfaceBatch,lastMirror=-1;
const mirrorOrigin=new V(),mirrorFocus=new V();
function reflect(){
 const moving=mirrorOrigin.distanceToSquared(cam.position)>.0001||mirrorFocus.distanceToSquared(focus)>.0001;
 if(elapsed-lastMirror<(moving?1/24:compact?1/6:1/10))return;
 mirrorOrigin.copy(cam.position);mirrorFocus.copy(focus);
 lastMirror=elapsed;
 mirror.copy(cam);
 mirror.position.y=-.57-cam.position.y;
 mirror.up.set(0,-1,0);mirror.lookAt(focus.x,-.57-focus.y,focus.z);mirror.updateMatrixWorld();
 projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 surfaceBatch.visible=false;
 const old=gfx.shadowMap.autoUpdate;
 gfx.shadowMap.autoUpdate=false;
 gfx.clippingPlanes=[clip];gfx.setRenderTarget(reflection);
 gfx.render(scene,mirror);
 gfx.setRenderTarget(null);gfx.clippingPlanes=[];
 gfx.shadowMap.autoUpdate=old;surfaceBatch.visible=true;
}
lake.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{lakeTime:waterTime,reflectedMap:{value:reflection.texture},mirrorVP:{value:projection}});
 shader.vertexShader='varying vec2 waterPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n waterPoint=position.xz*vec2(10.2672,9.2664);');
 shader.fragmentShader='varying vec2 waterPoint; uniform float lakeTime;uniform sampler2D reflectedMap;uniform mat4 mirrorVP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 p=waterPoint;
 float wave=sin(23.0*p.y+1.6*sin(p.x*4.0+lakeTime)+lakeTime*1.5)
          +.72*sin(8.0*p.x+1.5*sin(19.0*p.y)+lakeTime*1.2)
          +.41*sin(56.0*p.y-p.x*4.0-lakeTime);
 vec4 projected=mirrorVP*vec4(p.x,-.285,p.y,1.);
 vec2 uvWater=projected.xy/projected.w*.5+.5;
 uvWater+=vec2(.002*sin(p.y*35.+lakeTime),.006*wave);
 vec3 reflectionColor=texture2D(reflectedMap,clamp(uvWater,.002,.998)).rgb;
 float deep=1.-smoothstep(.73,1.,length(p/vec2(10.2672,9.2664)));
 outgoingLight=mix(outgoingLight*(.63+.37*deep+.09*wave),reflectionColor,.37);
 outgoingLight+=smoothstep(1.68,2.12,wave)*vec3(.32,.29,.14);
 #include <opaque_fragment>
 `);
};
shape(grounds,disk,lake,0,-.4,0,8.28,.23,5.72);
const N=64, nodes=[],edges=[];
function node(x,z,y=.05){edges.push([]);return nodes.push(new V(x,y,z))-1}
function link(a,b){edges[a].push(b);edges[b].push(a)}
for(let i=0;i<N;i++){
 const a=i*tau/N;
 node(sx*9.5*sin(a),sz*6.9*cos(a));
 for(let j=0;j<3;j++){
 const x=(8.76+.74*j)*sin(a),z=(6.17+.74*j)*cos(a);
 const len=Math.hypot((8.76+.74*j)*cos(a),(6.17+.74*j)*sin(a))*tau/N;
 box(grounds,paving,x,-.23,z,len+.04,.46,.78).rotation.y=Math.atan2(6.9*sin(a),9.5*cos(a));
 }
 for(let j=0;j<4;j++){
 const b=a+j*tau/(4*N);
 if(Math.abs(cos(b))>.15&&!(sin(b)>.39&&sin(b)<.68&&cos(b)>0))shape(grounds,rock,[0x7b7765,0x99958b,0x637348][j%3],8.15*sin(b),-.21,5.6*cos(b),.19+rand()*.33,.15+rand()*.32,.36);
 }
}
for(let i=0;i<N;i++)link(i,(i+1)%N);
// Arched stone fascia and two rows of handrails.
for(const z of [-1.09,1.09])for(let j=0;j<64;j++){
 const x=(j-31.5)*.275,t=1-(x/8.8)**2,y=1.65*t;
 const depth=.36+1.4*(1-t)**2;
 box(crossing,j%2?0xc4ae90:0xd3bea0,x,y-.12-depth/2,z,.274,depth,.12).rotation.z=Math.atan(-3.3*x/77.44);
}
const bridge=[];
for(let i=0;i<=32;i++){
 const x=-8.8+i*.55,y=1.65*(1-(x/8.8)**2);
 const n=node(.67*x*cos(.2),-.67*x*sin(.2),y+.06);bridge.push(n);link(i? n-1:48,n);
 const slab=box(crossing,stone,x,y-.14,0,.565,.29,2.22);
 slab.rotation.z=Math.atan(-3.3*x/(8.8**2));
 if(i%2===0)for(const z of [-1,1]){
 box(crossing,cream,x,y+.36,z,.145,.87,.145);
 box(crossing,stone,x,y+.12,z,.218,.24,.218);
 box(crossing,stone,x,y+.74,z,.178,.08,.178);
 if(i){
 const py=nodes[n-2].y-.06;
 for(let k=1;k<=4;k++)box(crossing,stone,x-1.1+k*.22,py+(y-py)*k*.2+.42,z,.052,.44,.065);
 }
 ball(crossing,cream,x,y+.84,z,.115);
 if(i)for(const h of [.26,.7])rod(crossing,stone,[x-1.1,nodes[n-2].y+h-.06,z],[x,y+h,z],.067);
 }
}
link(bridge[32],16);
// Garden promontories narrow the water beneath the short stone arch.
for(const sign of [-1,1]){
 const bank=group(land,sign*9,-.31,-sign*.66);
 shape(bank,disk,moss,0,0,0,4.15,.44,2.73);
 for(let j=0;j<26;j++){
  const a=tau*j/26;
  shape(bank,rock,j%3?0x878572:0x737858,4.03*sin(a),.06,2.68*cos(a),.53,.28,.46);
 }
 for(let j=0;j<=10;j++){
  const t=j/10;
  box(bank,paving,sign*(2.81-6*t),.24,sign*(.66-1.18*t),.68,.139,2.16).rotation.y=.19;
 }
 for(let j=0;j<10;j++)for(const side of [-1,1]){
  shape(bank,rock,0x61793e,j*.52-2.5,.26,side*1.73,.47,.26,.45);
 }
}
// Rear garden wall with a pierced circular moon gate
for(const side of [-1,1]){
 box(grounds,cream,side*9.56,1,-12.5,14.86,3,.36);
 box(grounds,tile,side*9.56,2.56,-12.5,15.1,.17,.65);
 box(grounds,cream,side*16.65,.44,-2,.3,1.9,21);
 box(grounds,tile,side*16.65,1.46,-2,.6,.16,21);
}
const gate=new T.Shape();gate.moveTo(-2.25,-2.3);gate.lineTo(2.25,-2.3);gate.lineTo(2.25,2.15);gate.lineTo(-2.25,2.15);gate.closePath();
const opening=new T.Path();opening.absarc(0,0,1.71,0,tau,true);gate.holes.push(opening);
shape(grounds,new T.ExtrudeGeometry(gate,{depth:.42,bevelEnabled:false}),cream,0,1.6,-12.7);
ring(grounds,tile,0,1.6,-12.22,1.73,.105);
box(grounds,tile,0,3.8,-12.5,4.8,.2,.78);
// Carved screens on the garden wall and a tiled coping above the moon gate.
for(let j=-15;j<=15;j++){
 const x=j*.155,h=3.86+.28*(j/15)**4;
 rod(grounds,tile,[x,h,-13.04],[x,h+.18,-12.5],.091);
 rod(grounds,tile,[x,h+.18,-12.5],[x,h,-11.96],.091);
 ball(grounds,0x25323a,x,h,-11.96,.078);
}
for(const s of [-1,1]){
 lantern(grounds,s*2.036,2.44,-11.9);
 box(grounds,tile,s*9.5,.04,-12.27,14.65,.42,.14);
 for(const x of [s*3.45,s*7.4,s*10.25,s*14.49]){
  cyl(grounds,0x374637,x,1.48,-12.275,.79,.09).rotation.x=PI/2;
  ring(grounds,stone,x,1.48,-12.18,.758,.068);
  ring(grounds,wood,x,1.48,-12.17,.659,.041);
  for(let i=0;i<8;i++){
   const a=tau*i/8;
   rod(grounds,oak,[x+.24*sin(a),1.48+.24*cos(a),-12.16],[x+.66*sin(a),1.48+.66*cos(a),-12.16],.026);
  }
  ring(grounds,oak,x,1.48,-12.16,.233,.036);
 }
 for(let i=0;i<73;i++){
  const x=s*(2.29+i*.2);
  rod(grounds,tile,[x,2.58,-12.03],[x,2.83,-12.51],.106);
  rod(grounds,tile,[x,2.58,-12.99],[x,2.83,-12.51],.106);
 }
}
for(let i=0;i<9;i++)box(grounds,paving,0,-.24,-7.8-i*.55,2.9,.45,.53);
for(let i=0;i<8;i++)box(grounds,stone,0,-.24,7.95+i*.66,3.4,.45,.64);
// Curved tiled eaves. A shared profile gives each roof an upturned silhouette.
function roof(p,w,d,y,h){
 for(const s of [-1,1]){
 const rows=22,cols=36,pts=[],idx=[],uv=[];
 function pt(i,j){
 const a=i/cols*2-1,b=h<1?.73+.27*j/rows:j/rows;
 return [a*w*(.66+.34*b),y+h*(1-b)**2+.54*a**6*(.42+.58*b),s*d*b];
 }
 for(let i=0;i<=cols;i++){
 for(let j=0;j<=rows;j++){
 const k=pts.length/3,v=pt(i,j);pts.push(...v);uv.push(3*i/cols,1-j/rows);
 if(i*j)idx.push(k,k-1,k-rows-2,k,k-rows-2,k-rows-1);
 if(j%4===0&&j<rows-1)rod(p,roofEdge,v,pt(i,Math.min(j+4,rows)),.031);
 }
 
 if(i)rod(p,wood,pt(i-1,rows),pt(i,rows),.078);
 const [ex,ey,ez]=pt(i,rows);
 cyl(p,roofEdge,ex,ey+.012,ez+s*.045,.073,.18).rotation.x=PI/2;
 cyl(p,0x252d34,ex,ey+.012,ez+s*.143,.055,.023).rotation.x=PI/2;
 if(i%2===0)ball(p,oak,ex,ey-.098,ez,.046);
 
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 shape(p,g,ceramic,0,0,0);
 for(const i of [0,cols])for(let j=0;j<rows;j+=2)rod(p,tile,pt(i,j),pt(i,j+2),.095);
 }
 if(h<1)return;
 box(p,tile,0,y+h+.04,0,w*1.48,.17,.17);
 for(const sign of [-1,1]){
  for(let k=0;k<8;k++){
   const finial=t=>[sign*w*(.66+t*.139),y+h+.05+.41*t*t,0];
   rod(p,tile,finial(k/8),finial((k+1)/8),.115-.04*k/8);
  }
  ball(p,roofEdge,sign*w*.8,y+h+.46,0,.087);
 }
}
// Eight curved tile fields meet along raised hip rafters.
function pavilion(p,y){
 for(let i=0;i<8;i++){
  const face=group(p);face.rotation.y=i*PI/4;
  const roofPoint=(u,v)=>{
   const a=2*u-1,r=.09+3.25*v;
   return [a*r*Math.tan(PI/8),y+1.92*(1-v)**2+.63*a**4*v**3,r];
  };
  sweep(roofPoint,20,18,ceramic,face);
  for(let k=0;k<16;k++){
   const u=k/16;
   for(let j=0;j<8;j++)rod(face,roofEdge,roofPoint(u,j/8),roofPoint(u,(j+1)/8),k===0 ? .091 :.026);
   rod(face,wood,roofPoint(u,1),roofPoint(u+1/16,1),.088);
   const [x,h,z]=roofPoint(u,1);ball(face,tile,x,h+.02,z+.054,.075);
  }
  const corner=roofPoint(0,1);
  rod(face,tile,corner,[-1.5,y+.94,3.58],.068);
  ball(face,gold,-1.5,y+.94,3.58,.072);
  if(i%2===1)lantern(face,0,y-.58,2.68);
 }
 for(const [dy,r] of [[1.91,.27],[2.09,.17],[2.27,.09]])ball(p,gold,0,y+dy,0,r);
}
const gears=[];
function gear(p,x,y,r){
 const a=group(p,x,y,-1.17);gears.push(a);
 ring(a,oak,0,0,0,r*.79,.019);ring(a,gold,0,0,0,r*.35,.018);
 for(let i=0;i<8;i++)ball(a,0x413427,r*sin(i*PI/4),r*cos(i*PI/4),.061,.022);
 cyl(a,0x37504e,0,0,.094,.067,.042).rotation.x=PI/2;
 ring(a,gold,0,0,0,r,.039);cyl(a,gold,0,0,0,.11,.18).rotation.x=PI/2;
 for(let i=0;i<16;i++){
 const t=tau*i/16;
 box(a,gold,r*sin(t),r*cos(t),0,.076,.146,.08).rotation.z=-t;
 if(i%4===0)rod(a,oak,[0,0,0],[r*sin(t),r*cos(t),0],.036);
 }
}
// Keep the tabletop reachable on narrow screens and cap the vertical crop on wide ones.
const interiors={
 0:{distance:3.22,height:2.025,tilt:.176,halfWidth:1.89,x:-1.09,scale:.78,lift:.25},
 2:{distance:3.39,height:1.94,tilt:.159,halfWidth:1.94,x:-1.21,scale:.795,lift:.363},
 4:{distance:3.18,height:2.18,tilt:.231,halfWidth:1.82,x:-1.12,scale:.775,lift:.296},
 6:{distance:3.39,height:1.91,tilt:.154,halfWidth:1.94,x:-1.14,scale:.775,lift:.31}
};
let teaTable;
const houses={},tableOffset=-.43;
function house(x,z,rot,kind){
 const p=group(land,x*sx,0,z*sz);houses[kind]=p;p.rotation.y=rot;p.scale.setScalar(1.12);
 box(p,0x98856b,0,-.29,0,5.04,.47,3.8);
 const library=kind==='library',open=kind==='chess';
 for(let floor=0;floor<1+Number(library);floor++){
 const y=floor*3.12;
 box(p,wood,0,y+.06,0,5,.34,3.7);
 for(const side of [-1,1]){
 for(const b of [-1,1]){
 cyl(p,wood,side*2.22,y+1.43,b*1.55,.122,2.95);
 cyl(p,stone,side*2.22,y+.25,b*1.55,.205,.35);
 }
 if(!open){
 // Open side bays give the seated view a sightline into the garden.
 box(p,silk,side*2.19,y+1.5,-1.07,.12,2.6,.89);
 for(const dy of [.84,2.28])box(p,wood,side*2.19,y+dy,.46,.124,.065,2.12);
 for(const j of [-.62,1.46])box(p,wood,side*2.19,y+1.5,j,.13,2.4,.07);
 box(p,silk,side*2.19,y+2.47,.41,.07,.32,2.1);
 box(p,wood,side*2.25,y+.47,0,.18,.52,3.04);
 box(p,carving,side*2.32,y+2.61,0,.09,.32,3.15);
 box(p,lattice,side*1.81,y+1.44,1.49,.72,2.1,.05);
 for(let j=0;j<3;j++)box(p,oak,side*2.27,y+1.55,j*.38-1.36,.09,2.52,.05);
 }
 
 for(let k=0;k<3;k++){
  box(p,wood,side*2.22,y+2.29+k*.145,1.55,.39+k*.27,.124,.53+k*.15);
  box(p,oak,side*2.22,y+2.36+k*.145,1.55,.43+k*.27,.034,.57+k*.15);
 }
 if(!open){
  for(const dy of [.65,2.42])box(p,wood,side*2.31,y+dy,0,.092,.066,3.1);
  for(let j=0;j<7;j++)box(p,oak,side*(1.5+j*.102),y+1.45,1.53,.037,2.22,.048);
  for(let j=0;j<5;j++)box(p,oak,side*1.81,y+.51+j*.48,1.53,.68,.038,.05);
 }
 if(!open)lantern(p,side*1.68,y+2.09,1.92);
 for(const b of [-1,1]){
  for(const dy of [.45,2.24,2.52])cyl(p,gold,side*2.22,y+dy,b*1.55,.144,.045);
  rod(p,oak,[side*2.22,y+1.94,b*1.55],[side*1.55,y+2.64,b*1.55],.064);
 }
 if(open){
  for(const dy of [.39,.93])box(p,wood,side*2.21,dy,0,.11,.106,3.1);
  for(let j=-3;j<=3;j++)box(p,oak,side*2.21,.66,j*.41,.064,.52,.058);
  cyl(p,wood,side*1.68,.46,.6,.29,.47);
  cyl(p,oak,side*1.68,.72,.6,.34,.08);
 }
 }
 box(p,wood,0,y+2.68,1.6,4.9,.26,.23);
 box(p,carving,0,y+2.69,1.728,4.83,.265,.024);
 box(p,gold,0,y+2.56,1.74,4.8,.035,.03);
 if(kind==='shop'||floor)box(p,wood,0,y+1.5,-1.52,4.45,2.72,.19);
 if(library){
 // Keep the central reading bay open between two banks of shelves.
 if(!floor){
  for(const side of [-1,1]){
   box(p,wood,side*1.585,1.5,-1.52,1.17,2.72,.19);
   box(p,oak,side*1.055,1.5,-1.25,.065,2.56,.55);
   for(let k=0;k<4;k++)box(p,wood,side*(.784+.075*k),1.81,-1.39,.025,1.69,.035);
   lantern(p,side*1.82,2.23,-.51);
  }
  box(p,wood,0,.64,-1.48,2.17,.86,.15);
  box(p,carving,0,.806,-1.38,2.12,.25,.07);
  box(p,oak,0,1.024,-1.26,2.19,.068,.55);
  for(let j=0;j<4;j++)box(p,wood,0,2.42+.08*j,-1.41,2.1,.026,.052);
 }
 for(let r=0;r<5;r++){
 if(floor||r===0)box(p,oak,0,y+.36+r*.46,-1.23,4.4,.07,.56);
 else for(const side of [-1,1])box(p,oak,side*1.59,y+.36+r*.46,-1.23,1.13,.07,.56);
 for(let k=0;k<29;k++){
 const h=.26+rand()*.12;
 if(!floor&&k>=7&&k<=21){rand();continue}
 if(!floor&&(r+k)%7===0&&k!==0&&k!==28){rand();continue}
 const spine=group(p,k*.145-2.04,y+.39+r*.46,-1.028);
 for(const dy of [.038,h-.03])box(spine,gold,0,dy,0,.122,.008,.005);
 if(k%3!==1){
  box(spine,cream,0,h*.58,0,.055,.129,.005);
  for(let l=-1;l<=1;l++)box(spine,wood,0,h*.58+l*.033,.004,.022,.009,.004);
 }
 box(p,[0xbb663d,0xeac591,0x52615d,0x935337,0x334456][Math.floor(rand()*5)],k*.145-2.04,y+.39+r*.46+h/2,-1.19,.128,h,.32);
 }
 }
 for(let k=-2;k<=2;k++)if(k||floor)box(p,wood,k*1.055,y+1.5,-.99,.05,2.5,.12);
 }
 if(floor){
 box(p,wood,0,y+.95,1.61,4.6,.09,.12);
 for(let k=-10;k<=10;k++)box(p,oak,k*.21,y+.55,1.61,.05,.8,.05);
 }
 if(open)pavilion(p,2.88);
 else{
  const height=floor||!library?1.34:.57;
  if(height<1)box(p,wood,0,y+2.91,0,4.65,.29,3.47);
  roof(p,3.02,2.22,y+2.88,height);
  for(const side of [-1,1]){
   for(let k=-10;k<=10;k++){
    const h=.46+height*(1-Math.abs(k)/13)**2;
    box(p,wood,side*2.14,y+2.7+h/2,k*.154,.14,h,.157);
   }
   box(p,carving,side*2.24,y+2.89,0,.09,.21,3.21);
  }
 }
 }
 for(let k=0;k<3;k++)box(p,stone,0,-.18-k*.09,2+k*.28,2.5+k*.26,.68-k*.035,.31);
 const chair=interiors[{library:0,shop:2,chess:4,tea:6}[kind]];
 const stool=group(p,chair.x,.23,-.603);
 cyl(stool,wood,0,chair.lift/2,0,.35,chair.lift);
 cyl(stool,gold,0,chair.lift-.057,0,.356,.014);
 cyl(stool,0x26534d,0,chair.lift-.013,0,.389,.045);
 const table=group(p,0,0,tableOffset);
 box(table,oak,0,.91,.7,2.76,.16,1.29);
 box(table,wood,0,.815,.7,2.56,.082,1.13);
 box(table,gold,0,.883,1.347,2.69,.006,.005);
 for(const side of [-1,1]){
  box(table,wood,side*1.318,.993,.7,.034,.009,1.25);
  box(table,gold,side*1.289,.994,.7,.005,.004,1.245);
  for(const h of [.33,.744])box(table,oak,side*1.03,h,.7,.168,.046,.95);
 }
 box(table,carving,0,.755,1.1,2.05,.099,.061);
 for(const i of [-1,1])for(const j of [-1,1])box(table,wood,i*1.03,.54,.7+j*.4,.13,.78,.13);
 if(kind==='shop'){
 box(p,0x224440,0,1.57,-1.39,2.72,2.09,.084);
 for(const side of [-1,1]){
  box(p,oak,side*1.32,1.57,-1.318,.086,2.13,.077);
  box(p,gold,0,1.57+side*1.012,-1.335,2.6,.012,.014);
 }
 gear(p,-.44,1.76,.52);gear(p,.56,1.99,.352);gear(p,.943,1.31,.263);
 for(let k=0;k<60;k++){
  const a=tau*k/60;
  box(p,0xbb9252,-.44+.73*sin(a),1.76+.73*cos(a),-1.324,.012,k%5 ? .032 :.084,.02).rotation.z=-a;
 }
 for(const s of [-1,1]){
  const kit=group(p,s*1.74,0,-.88);
  box(kit,wood,0,1.39,0,.71,2.28,.48);
  for(let k=0;k<6;k++){
   box(kit,oak,0,.53+k*.294,.275,.65,.267,.084);
   box(kit,gold,0,.53+k*.294,.32,.166,.072,.013);
   ball(kit,wood,0,.53+k*.294,.334,.039);
  }
  box(kit,carving,0,2.287,.26,.69,.218,.081);
  lantern(p,s*1.79,2.35,-.23);
 }
 for(let j=0;j<3;j++){
  const sheet=group(table,-.7+j*.65,1.013,.69);sheet.rotation.y=j*.18;
  box(sheet,0x345361,0,0,0,.55,.028,.75);
  for(let k=-5;k<=5;k++){
   box(sheet,0x70969a,k*.046,.015,0,.001,.001,.7);
   box(sheet,0x70969a,0,.015,k*.06,.52,.001,.001);
  }
  for(let k=0;k<3;k++)ring(sheet,cream,0,.016,0,.071+k*.046,.002).rotation.x=PI/2;
 }
 }
 if(open){
 // Turned ebonised and ivory pieces, with separate crowns for each rank.
 const ivory=new T.MeshStandardMaterial({color:0xffe6af,roughness:.33});
 const ebony=new T.MeshStandardMaterial({color:0x29222a,roughness:.27});
 box(table,wood,0,1.018,.7,1.236,.058,1.236);
 box(table,carving,0,1.016,1.32,1.231,.049,.008);
 for(const s of [-1,1]){
  box(table,gold,s*.58,1.049,.7,.006,.004,1.17);
  box(table,gold,0,1.049,.7+s*.58,1.17,.004,.006);
  for(let k=0;k<8;k++){
   box(table,gold,s*.595,1.049,.7+(k-3.5)*.14,.011,.004,.011).rotation.y=.785;
   box(table,gold,(k-3.5)*.14,1.049,.7+s*.595,.011,.004,.011).rotation.y=.785;
  }
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(table,(i+j)%2?wood:cream,(i-3.5)*.14,1.052,.7+(j-3.5)*.14,.14,.01,.14);
 const turned=new T.LatheGeometry([[0,0],[.05,0],[.054,.009],[.052,.018],[.041,.023],[.044,.03],[.036,.038],[.025,.052],[.019,.082],[.019,.098],[.033,.105],[.033,.112],[.024,.117],[0,.117]].map(v=>new T.Vector2(...v)),24);
 for(let i=0;i<8;i++)for(const j of [0,1,6,7]){
  const c=j>4?ivory:ebony,piece=group(table,(i-3.5)*.14,1.057,.7+(j-3.5)*.14);
  const type=j===1||j===6?'p':'rnbqkbnr'[i];
  const h={p:.072,r:.09,n:.074,b:.124,q:.147,k:.156}[type];
  shape(piece,turned,c,0,0,0,1,h/.117,1);
  cyl(piece,gold,0,h*.18,0,.05,.004);
  if(type==='r'){
   cyl(piece,c,0,h+.018,0,.046,.042);
   for(let k=0;k<6;k++)box(piece,c,.035*sin(k*PI/3),h+.047,.035*cos(k*PI/3),.023,.022,.018).rotation.y=k*PI/3;
  }else if(type==='n'){
   piece.rotation.y=j?-.41:2.73;
   ball(piece,c,0,h+.041,0,.033,.064,.027).rotation.z=-.35;
   ball(piece,c,.024,h+.082,0,.052,.023,.024).rotation.z=-.42;
   for(const s of [-1,1]){
    ball(piece,c,.007,h+.105,s*.013,.009,.023,.008);
    ball(piece,gold,.03,h+.089,s*.023,.005);
   }
   for(let k=0;k<6;k++)ball(piece,gold,-.036+k*.004,h+.021+k*.012,0,.012,.012,.013);
  }else if(type==='q'||type==='k'){
   ball(piece,c,0,h+.019,0,.037,.033,.037);cyl(piece,gold,0,h+.043,0,.035,.007);
   if(type==='k'){
    box(piece,c,0,h+.072,0,.012,.062,.014);box(piece,c,0,h+.08,0,.048,.012,.014);
   }else{
    for(let k=0;k<8;k++)ball(piece,c,.032*sin(k*.785),h+.052,.032*cos(k*.785),.008);
    ball(piece,gold,0,h+.057,0,.014);
   }
  }else{
   ball(piece,c,0,h+.026,0,.031,type==='b' ? .046 :.031,.031);
   if(type==='b')ball(piece,gold,0,h+.076,0,.01);
  }
 }
 }else if(kind==='tea'){teaTable=table;
 }else if(library)box(table,cream,0,1.02,.73,1.15,.08,.67);
}
house(-11.25,-6.5,.68,'library');house(-11.8,6,.76,'tea');
house(5.65,-9.7,-.25,'shop');house(12.35,4.75,-1.04,'chess');
// Court, net and boundary lines
const court=group(land,13.2*sx,-.12,-5.9*sz);court.rotation.y=-.16;
box(court,0x706854,0,-.24,0,6.03,.38,10.1);
box(court,0x317a83,0,0,0,5.9,.36,10);
for(const x of [-2.6,-2.22,0,2.22,2.6])box(court,cream,x,.19,0,.054,.015,9.2);
for(const z of [-4.6,-4,-1.55,1.55,4,4.6])box(court,cream,0,.19,z,5.2,.015,.055);
for(const s of [-1,1])cyl(court,wood,s*2.75,.98,0,.056,1.72);
for(let i=0;i<10;i++)box(court,i===9?cream:tile,0,.72+i*.096,0,5.52,i===9 ? .045 :.008,.01);
for(let i=-27;i<=27;i++)box(court,tile,i*.1,1.15,0,.008,.87,.009);
// Cabin dimensions use Lulu's standing height (2.45) and shoulder span (1.47).
const boat=group(scene,4.95,-.14,5.27);
boat.rotation.y=.38;
const cabinLamp=add(boat,new T.PointLight(0xffcd83,2.4,5.6,1.7),-.55,2.49,1.68);
const dockX=5.46,dockZ=6.49;
const deck=.31, seat=.26;
// Swept hull with a continuous gunwale and an opening at the pier.
function sweep(fn,rows,cols,material,parent=boat){
 const v=[],uv=[],index=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const k=v.length/3;
  v.push(...fn(i/rows,j/cols));uv.push(i/rows,j/cols);
  if(i*j)index.push(k,k-1,k-cols-2,k,k-cols-2,k-cols-1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();
 shape(parent,g,material,0,0,0);
}
function trim(fn,c,r){
 const curve=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>new V(...fn(i/32))));
 shape(boat,new T.TubeGeometry(curve,48,r,8,false),c,0,0,0);
}
const planks=finish(timber,0xffc491,.008,.64);planks.side=T.DoubleSide;
const hull=finish(timber,0xcd9c81,.012,.59);hull.side=T.DoubleSide;
const beam=f=>1.22-1.18*f**4;
const bow=f=>.51*f**4;
sweep((u,v)=>[6.2*(u-.5),deck+bow(2*u-1),(2*v-1)*beam(2*u-1)],72,2,planks);
for(const side of [-1,1]){
 sweep((u,v)=>[6.2*(u-.5),deck+bow(2*u-1)-v*.8,side*beam(2*u-1)*(1-.31*v*v)],72,8,hull);
 trim(u=>[6.2*(u-.5),deck+bow(2*u-1),side*beam(2*u-1)],oak,.047);
 for(const [a,b] of side===1?[[0,.35],[.65,1]]:[[0,1]]){
  const edge=(u,v)=>{const f=2*(a+(b-a)*u)-1;return [3.1*f,deck+bow(f)+.22*v,side*beam(f)]};
  sweep(edge,32,2,planks);
  trim(u=>edge(u,1),oak,.046);
  trim(u=>edge(u,.76),gold,.012);
 }
}
const rim=3.035;
for(const i of [-1,1])for(const s of [-1,1]){
 cyl(boat,wood,i*1.62,(rim+deck)/2,s*1.105,.067,rim-deck);
 for(const h of [.54,rim-.17])cyl(boat,gold,i*1.62,h,s*1.105,.076,.067);
}
const woven=new T.MeshStandardMaterial({color:0x202f39,roughness:.72,side:T.DoubleSide});
const arch=(x,u,r=0)=>[x,rim+(.76+r)*sin(PI*u),(1.29+r)*cos(PI*u)];
sweep((u,v)=>arch(3.72*(u-.5),v),2,48,woven);
for(let i=0;i<=24;i++)rod(boat,0x35444a,arch(-1.87,i/24,.008),arch(1.87,i/24,.008),.018);
for(const x of [-1.86,-1.54,0,1.54,1.86])trim(u=>arch(x,u,.03),wood,.043);
for(const z of [-1.17,1.17])box(boat,oak,0,rim,z,3.84,.1,.13);
for(const h of [.62,1.25])box(boat,oak,0,h,-1.11,3.29,.092,.09);
for(let k=-8;k<=8;k++)box(boat,wood,k*.19,.92,-1.11,.043,.63,.04);
box(boat,wood,0,deck+.09,-.26,1.75,.18,.94);
box(boat,0x28505a,0,deck+.216,-.26,1.65,.088,.88);
lantern(boat,-1.86,rim-.52,1.04);
lantern(boat,1.86,rim-.52,1.04);
const pier=group(land,dockX,0,dockZ);
for(let i=0;i<15;i++)box(pier,oak,0,.096,i*.242,1.82,.14,.231);
for(const x of [-.86,.86])for(const z of [.42,1.65,3.23]){
 cyl(pier,wood,x,-.05,z,.098,1.12);
 cyl(pier,stone,x,.425,z,.106,.105);
}
for(const post of [-.86,.86]){
 for(let i=0;i<2;i++)rod(pier,oak,[post,.32,i?1.65:.42],[post,.32,i?3.23:1.65],.035);
}
const green=[0x3d683b,0x73943c,0x8ea545,0x527635],autumn=[0xe98c12,0xffbf22,0xe8a11c,0xffda44];
// Thin silk wishes tied under the ginkgo canopy.
for(const [x,y,z] of [[-2.15,3.83,.6],[-1.66,3.76,.51],[-1.42,3.69,.5],[1.06,3.24,.49],[1.55,3.51,.49],[2.09,3.7,.56]]){
 const silkTag=group(land,-4.6*sx+x,y,-9*sz+z);
 silkTag.rotation.z=.1*sin(x*4);silkTag.rotation.y=.28*cos(x*5);
 rod(silkTag,0xa33322,[0,0,0],[0,.94,-.38],.011);
 ball(silkTag,gold,0,-.02,0,.045);
 const h=.52+.13*sin(x*11);
 box(silkTag,0xab3020,0,-h/2,0,.118,h,.017);
 for(const u of [.08,.14,h-.043])box(silkTag,gold,0,-u,.01,.079,.014,.004);
 for(let i=-1;i<=1;i++)rod(silkTag,0xcd4b24,[0,-h,0],[i*.027,-h-.135,.016],.009);
}
const leaves=[];
for(let i=0;i<32;i++){
 const leaf=shape(scene,rock,autumn[i%4],0,0,0,.076,.014,.062);
 leaves.push(leaf);
}
const fish=[];
for(let i=0;i<9;i++){
 const koi=group(scene);fish.push(koi);
 ball(koi,i%2?0xff832c:cream,0,0,0,.105,.06,.33);
 ball(koi,0xfa4820,0,.03,.085,.1,.05,.122);
 for(const s of [-1,1])ball(koi,cream,s*.06,0,-.36,.05,.024,.12).rotation.y=-s*.56;
}
for(let i=0;i<115;i++){
 const a=rand()*tau,r=.67+rand()*.28,x=8*r*sin(a),z=5.4*r*cos(a);
 if(Math.abs(z)<1.65||x>.14&&z>1)continue;
 cyl(grounds,i%2?0x699548:0x468155,x,-.258,z,.16+rand()*.23,.025);
 if(i%4===0){
 const flower=group(grounds,x,-.172,z);
 cyl(flower,0x567538,0,-.046,0,.022,.18);
 ball(flower,gold,0,.084,0,.062);
 for(let k=0;k<14;k++){
  const b=k*tau/7+k*.41,r=k<7 ? .105 :.063;
  const petal=ball(flower,k<7?0xf28399:0xffcfce,r*sin(b),k<7 ? .045 :.08,r*cos(b),.061,.139,.037);
  petal.rotation.set(k<7?1.03:.55,b,0,'YXZ');
 }
 }
}

// Small curved sprays of leaves, instanced instead of solid polygonal crowns.
const twig=new T.CylinderGeometry(.18,.86,1,9);
function limb(p,a,b,r){
 const from=new V(...a),to=new V(...b),mid=from.clone().lerp(to,.5);
 const m=shape(p,twig,0x5c3821,...mid.toArray(),r,from.distanceTo(to),r);
 m.quaternion.setFromUnitVectors(new V(0,1,0),to.sub(from).normalize());
}
function spray(count,fan){
 const points=[],indices=[];
 for(let j=0;j<count;j++){
  const a=rand()*tau,r=Math.sqrt(rand()),xx=cos(a)*r,zz=sin(a)*r;
  const y=rand()*.46-.28*r*r,b=rand()*tau,w=(.10+rand()*.095)*(fan?1:.77);
  const tilt=rand()*1.7-.7;
  const start=points.length/3;
  for(const [u,v,h] of [[0,0,0],[-1,1.38,.18],[-.65,fan?2.1:1.85,0],[0,fan?1.92:2.6,.29],[.7,fan?2.15:1.85,0],[1,1.38,.18]]){
   points.push(xx+w*(u*cos(b)+v*sin(b)*cos(tilt)),y+w*(h+v*sin(tilt)),zz+w*(-u*sin(b)+v*cos(b)*cos(tilt)));
  }
  for(let k=1;k<5;k++)indices.push(start,start+k+1,start+k);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();
 return geo;
}
const fanLeaves=spray(44,true),sprigs=spray(32,false);
const leafPaint=new Map();
function foliage(color){
 if(!leafPaint.has(color))leafPaint.set(color,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.9,emissive:color,emissiveIntensity:.09}));
 return leafPaint.get(color);
}
function tree(x,z,h,palette){
 const base=group(land,x*sx,-.32,z*sz),ginkgo=palette===autumn;
 const bark=0x5c3821;
 const stem=[[0,0,0],[-.05*h,.22*h,.02*h],[-.036*h,.4*h,-.015*h],[.023*h,.61*h,0]];
 const trunk=new T.TubeGeometry(new T.CatmullRomCurve3(stem.map(a=>new V(...a))),20,h*.048,14,false);
 const pos=trunk.attributes.position;
 for(let i=0;i<pos.count;i++){
  const v=new V().fromBufferAttribute(pos,i),c=trunk.parameters.path.getPointAt(Math.floor(i/15)/20);
  v.sub(c).multiplyScalar(1.45-c.y/h*1.46+.09*sin(i%15*PI*6/14)).add(c);
  pos.setXYZ(i,v.x,v.y,v.z);
 }
 trunk.computeVertexNormals();shape(base,trunk,bark,0,0,0);
 for(let j=0;j<7;j++)limb(base,[-.02*h,.09*h,0],[.15*h*sin(j),0,.15*h*cos(j)],h*.083);
 for(let i=0;i<19;i++){
  const a=i*2.4,r=h*(.42-.013*i),y=h*(.54+.023*i+rand()*.09);
  const joint=[r*.54*cos(a),y*.79,r*.54*sin(a)];
  rod(base,bark,stem[i>9?3:2],joint,h*.017);
  const end=[r*cos(a),y,r*sin(a)];
  limb(base,joint,end,h*.017);
  for(let k=0;k<7;k++){
   const u=k*2.4+i,d=rand()*.16*h;
   const t=[end[0]+cos(u)*d,y+rand()*.14*h,end[2]+sin(u)*d];
   if(k%2===0)limb(base,end,t,h*.013);
   const size=h*(.086+rand()*.055);
   const leaf=shape(base,ginkgo?fanLeaves:sprigs,foliage(palette[k%4]),...t,size,size,size);
   leaf.rotation.set(rand()*.55-.28,u,rand()*.7-.35);
  }
 }
}
tree(-4.6,-9,8.65,autumn);tree(-14,0,4.8,[0xc74a22,0xb72a18,0xff8535,0xb9411e]);
tree(15,-.1,4.9,green);tree(-14.5,-10.6,5.6,green);
tree(-13,8.9,3.4,green);tree(14,9,3.7,autumn);
for(let i=0;i<760;i++){
 const a=rand()*tau,r=rand()*4.3;
 const x=(10.95+r)*sin(a),z=(8.44+r)*cos(a);
 if(Math.abs(x)<2||x>9&&z<0||Math.abs(z)<1.35||z>0&&x>2.1&&x<6.8)continue;
 const size=.16+rand()*.42;
 if([[12.35,4.75],[-11.8,6],[-11.25,-6.5],[5.65,-9.7]].some(([bx,bz])=>Math.hypot((x-bx)*sx,(z-bz)*sz)<3.85)){
  rand();rand();continue;
 }
 shape(grounds,rock,green[i%4],x,-.31,z,size*.85,size*.8,size*.79);
 for(let j=0;j<3;j++)shape(grounds,sprigs,foliage(green[(i+j)%4]),x,-.25+j*size*.31,z,size,size,size).rotation.set(j*.42,i*1.61,j*.22);
 if(i%3===0)ball(grounds,i%2?0xffcb36:0xff9281,x,size-.2,z,.085);
}
for(let i=0;i<32;i++){
 const x=9+rand()*7,z=-11.5+rand()*.55,h=2.4+rand()*2.5;
 cyl(grounds,0x819640,x,h/2-.42,z,.045,h);
 for(let j=0;j<8;j++){
  const dx=rand()*.86-.43,y=h-.52-rand()*1.65;
  const angle=rand()*2.8-1.4;
  limb(grounds,[x,y-.34,z],[x+dx,y,z],.034);
  shape(grounds,sprigs,foliage(green[j%4]),x+dx,y,z,.47,.56,.28).rotation.set(.15,angle,.52);
  cyl(grounds,0x566034,x,.39*j,z,.055,.036);
 }
}
for(let i=0;i<12;i++){
 const a=tau*(i+.5)/12,x=10.72*sin(a),z=8.18*cos(a);
 if(x>9&&z<0)continue;
 box(grounds,stone,x,.04,z,.25,1.26,.25);
 box(grounds,stone,x,.62,z,.6,.12,.6);
 glow(grounds,x,.91,z,1.62);
 box(grounds,lamp,x,.91,z,.4,.48,.4);
 for(const dx of [-.211,.211])for(const dz of [-.211,.211])box(grounds,wood,x+dx,.91,z+dz,.04,.54,.04);
 shape(grounds,new T.ConeGeometry(.62,.44,4),tile,x,1.36,z).rotation.y=PI/4;
 ball(grounds,stone,x,1.61,z,.09);
}
// Flowering borders, broken paving and cropped hills beyond the garden.
for(let i=0;i<16;i++){
 const z=8.04+i*.316;
 for(let j=-1;j<=1;j++) box(grounds,paving,j*1.11,.005,z,1.085,.05,.306);
}
for(const sign of [-1,1]){
 for(let i=0;i<24;i++){
  const z=8.42+i*.19;
  const x=sign*(2.25+rand()*.95);
  if(sign===1){
  for(let k=0;k<3;k++)shape(grounds,sprigs,foliage(green[(i+k)%4]),x,-.12+k*.092,z,.47,.38,.41).rotation.set(.44,i+k,.24);
 }else shape(grounds,rock,green[i%4],x,-.19,z,.45,.44,.34);
  if(i%2)for(let j=0;j<5;j++)ball(grounds,j%2?cream:gold,x+rand()*.29,.21+rand()*.12,z,.045);
 }
}
for(let i=0;i<160;i++){
 const a=rand()*tau;
 ball(grounds,autumn[i%4],(9+rand())*sin(a),.02,(6.35+rand())*cos(a),.065,.009,.054);
}
// Drooping willow sprays beside the dock.
const willow=group(grounds,13.86,-.3,9.24);
const blade=new T.OctahedronGeometry(1);
rod(willow,0x64422f,[0,0,0],[-.58,2.08,.18],.23);
for(let j=0;j<11;j++){
 const a=j*2.4,r=1.36+rand()*1.17,h=3.41+rand()*.93;
 const elbow=[-.8+.54*r*sin(a),h-.26,.55*r*cos(a)];
 const end=[-.8+r*sin(a),h,r*cos(a)];
 rod(willow,0x634433,[-.58,2,.18],elbow,.097);
 rod(willow,0x634433,elbow,end,.055);
 for(let k=0;k<8;k++){
  const f=k/8,u=sin(a+1.57)*(rand()-.5),v=cos(a+1.57)*(rand()-.5);
  const x=elbow[0]*(1-f)+end[0]*f+u,z=elbow[2]*(1-f)+end[2]*f+v;
  const len=1.12+rand()*1.76;
  const point=t=>[x+.31*sin(a)*sin(t*2),h-t*len,z+.29*cos(a)*sin(t*2)];
  rod(willow,0x84923d,end,point(0),.014);
  for(let q=0;q<4;q++)rod(willow,0x899243,point(q/4),point((q+1)/4),.009);
  for(let l=0;l<19;l++){
   const t=l/18;
   shape(willow,blade,foliage([0x849b34,0x9bad39,0xb2b63e,0x637c2a][l%4]),...point(t),.044,.148,.027).rotation.z=.59*sin(12*l+a);
  }
 }
}
// Edges of the paving, layered planting and small clusters of garden rock.
for(let i=0;i<155;i++){
 const a=tau*i/155;
 if(Math.abs(sin(a))<.2||Math.abs(cos(a))<.13||sin(a)>.36&&sin(a)<.55&&cos(a)>0)continue;
 const x=10.8*sin(a),z=8.15*cos(a);
 for(let j=0;j<5;j++){
  const size=.13+rand()*.28;
  shape(grounds,blade,foliage(green[j%4]),x+rand()*.4-.2,-.038,z+rand()*.4-.2,.055,size,.052).rotation.z=rand()*1.6-.8;
 }
 if(i%3===0)for(let j=0;j<3;j++){
  const cx=x+rand()*.45,cz=z+rand()*.31,ch=.17+rand()*.21;
  rod(grounds,green[0],[cx,-.17,cz],[cx,ch,cz],.012);
  for(let k=0;k<5;k++)shape(grounds,blade,i%2?0xffd956:0xffcfbc,cx+.055*sin(k*tau/5),ch,cz+.055*cos(k*tau/5),.066,.041,.064);
  shape(grounds,rock,gold,cx,ch+.026,cz,.04,.04,.04);
 }
}
for(const [x,z] of [[-6,10],[15.68,7.92],[-6.6,-6.8],[2,-9.1],[-8.4,4.6],[7.8,8.85],[-12.25,1.8]]){
 for(let i=0;i<9;i++){
  const h=(1-i/10)*(1+rand()*1.35);
  const m=shape(grounds,rock,[0x8f8b7d,0x716f61,0xaaa796][i%3],x+sin(i)*.77,h*.35-.27,z+cos(i)*.66,.4+rand()*.38,h*.67,.46);
  m.rotation.set(.22*rand(),i,.24*rand());
 }
}
// Shoreline planting breaks up the hard edges of the path and the bridge landings.
for(let i=0;i<380;i++){
 const a=rand()*tau,x=10.17*sin(a),z=9.03*cos(a);
 if((x>4.1&&x<6.8&&z>0)||Math.abs(z)<1.7||Math.abs(a-PI)<.18)continue;
 const dx=rand()*.56-.28,dz=rand()*.56-.28;
 const h=.095+rand()*.21;
 shape(land,sprigs,foliage(green[i%4]),x+dx,h-.18,z+dz,h*1.55,h,h*1.45).rotation.y=a;
 if(i%5===0)for(let j=0;j<5;j++)shape(land,blade,i%3?0xffcb3e:0xffafa0,x+dx+.066*sin(j*tau/5),h+.06,z+dz+.066*cos(j*tau/5),.058,.047,.055);
}
for(const side of [-1,1]){
 for(let j=0;j<92;j++){
  const x=side*(5.7+rand()*5.1),z=-x*.085+(j%2?1:-1)*(1.31+rand()*.87);
  const h=.16+rand()*.41;
  shape(land,sprigs,foliage(green[j%4]),x,.11,z,h,h,h).rotation.set(.36,j,.23);
 }
 for(let j=0;j<9;j++){
  const x=side*(2.8+j*.79),z=-18.9;
  shape(land,sprigs,foliage(green[j%4]),x,.6,z,.92,1.55,.77);
 }
}
for(const x of [-17,-11,-6.2,6.2,12,18]){
 const shrub=group(land,x,-.4,-22);
 rod(shrub,0x553722,[0,0,0],[0,3.55,0],.21);
 for(let i=0;i<36;i++){
  const tip=[sin(i)*2.5,1+rand()*3.3,cos(i)*1.62];
  rod(shrub,0x4b3924,[0,tip[1]*.57,0],tip,.057);
  shape(shrub,sprigs,foliage(green[i%4]),...tip,1.45,1.3,1.45).rotation.set(i*.13,i,.4);
 }
}
// Keep moving parts separate and combine repeated geometry into instanced draws.
for(const g of gears)scene.attach(g);
// Irregular silhouettes and weathered surfaces for lakeside stones.
const outcrop=new T.IcosahedronGeometry(1,2);
const coords=outcrop.attributes.position;
for(let i=0;i<coords.count;i++){
 const v=new V().fromBufferAttribute(coords,i);
 v.multiplyScalar(1+.13*sin(6*v.y+3*v.z)*cos(5*v.x)+.08*cos(9*v.z-2*v.y));
 coords.setXYZ(i,v.x,v.y,v.z);
}
outcrop.computeVertexNormals();
land.traverse(m=>{
 if(m.geometry===rock&&m.scale.x>.12&&!green.includes(m.material.color.getHex())&&m.material.color.getHex()!==0x61793e){
  m.geometry=outcrop;m.material=granite;
 }
});
// Soft occlusion at the foot of the steps and pillars.
const contact=new T.MeshBasicMaterial({map:halo,color:0x201105,transparent:true,opacity:.92,depthWrite:false});
const plane=new T.PlaneGeometry();
for(const [x,z,r] of [[-11.8,6,13],[12.35,4.75,13],[-11.25,-6.5,13],[5.65,-9.7,13],[-4.6,-9,8],[13.86,9.24,6],[-14,0,6]]){
 shape(land,plane,contact,x*sx,-.29,z*sz,r,r,1).rotation.x=-PI/2;
}
// Along the side walls, vary the hedge height and let flowering branches rise above it.
for(const side of [-1,1]){
 for(let i=0;i<87;i++){
  const x=side*((side===1?16.15:15.96)+.17*sin(i)),z=-11.88+i*.226;
  const h=.64+.22*cos(i*.4)+.16*sin(i*1.23);
  shape(grounds,sprigs,foliage(green[i%4]),x,h*.35-.21,z,.49,h,.66).rotation.set(.47,i,.36);
  if(i%13!==0||(side<0&&z>1.8&&z<4.8))continue;
  for(let k=0;k<7;k++){
   const a=k*2.4+i,b=[x+.52*cos(a),.65+.94*sin(k*.57),z+.93*sin(a)];
   limb(grounds,[x,-.3,z],b,.073);
   shape(grounds,sprigs,foliage(i%2?green[k%4]:0xa83d25),...b,.59,.68,.52).rotation.y=a;
   for(let j=0;j<6;j++)shape(grounds,blade,i%2?0xffc2ab:0xff794f,b[0]+.27*sin(j),b[1]+.17,b[2]+.24*cos(j),.084,.071,.095);
  }
 }
}
// The moon window is open to the garden. All the carving and tea ware share
// the building's coordinate system and are included in the static batches.
function teaSalon(p,table){
 const porcelain=new T.MeshStandardMaterial({color:0x94bbb1,roughness:.21});
 const jade=new T.MeshStandardMaterial({color:0x38665e,roughness:.24});
 const clay=new T.MeshStandardMaterial({color:0x944126,roughness:.43});
 const brass=new T.MeshStandardMaterial({color:0xffcf74,metalness:.35,roughness:.32});
 const rim=(o,c,y,r,t=.006)=>ring(o,c,0,y,0,r,t).rotation.x=PI/2;
 function arc(o,c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(a=>new V(...a)));
  shape(o,new T.TubeGeometry(curve,24,r,8,false),c,0,0,0);
 }
 const plaster=finish(texture('lime',2,1),0xeedec6,.008);
 const wall=new T.Shape();
 wall.moveTo(-2.22,.19);wall.lineTo(2.22,.19);wall.lineTo(2.22,2.83);wall.lineTo(-2.22,2.83);wall.closePath();
 const cut=new T.Path();cut.absarc(0,1.84,.84,0,tau,true);wall.holes.push(cut);
 shape(p,new T.ExtrudeGeometry(wall,{depth:.1,bevelEnabled:false}),plaster,0,0,-1.59);
 for(const [r,t,c] of [[.862,.066,wood],[.938,.015,oak],[.821,.011,brass]])ring(p,c,0,1.84,-1.45,r,t);
 for(const side of [-1,1]){
  const rack=group(p,side*1.56,0,-1.25);
  box(rack,wood,0,1.52,-.2,1.12,2.57,.075);
  for(const s of [-1,1])box(rack,oak,s*.57,1.51,0,.078,2.55,.49);
  for(let j=0;j<4;j++){
   const y=.67+j*.53;
   box(rack,wood,0,y,0,1.13,.055,.49);
   box(rack,brass,0,y,.249,1.13,.007,.008);
   for(let k=-1;k<=1;k++){
    if(j%2===0&&k===0||j%2===1&&k===1)continue;
    const jar=group(rack,(j%2?k+.5:k*.58)*.46,y+.028,0);
    jar.scale.setScalar(.83+.14*cos(j*4+k*3));
    const glaze=[jade,porcelain,clay,0x293f5b][(k+j+3)%4];
    lathe(jar,glaze,0,0,0,[[0,0],[.122,0],[.15,.046],[.15,.284],[.136,.32],[.109,.334],[.11,.36],[0,.36]]);
    rim(jar,brass,.043,.15);rim(jar,brass,.3,.147);
    cyl(jar,wood,0,.364,0,.124,.041);ball(jar,brass,0,.4,0,.036);
    for(let a=-2;a<=2;a++)ball(jar,brass,.022*a,.185,.152,.014,.045,.006).rotation.z=-a*.34;
   }
  }
  box(rack,carving,0,2.69,.15,1.21,.18,.12);
  lantern(p,side*1.645,2.21,-.67);
  for(const h of [.56,1.06,2.47])box(p,wood,side*2.08,h,0,.13,.089,3);
 }
 box(p,wood,0,.749,-1.29,1.94,.41,.35);
 box(p,carving,0,.81,-1.094,1.96,.196,.04);
 box(p,oak,0,.97,-1.29,2.07,.074,.49);
 // Low tea tray, turned feet and brass inlay.
 const shadeMaterial=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x120906,opacity:1.65});
 function shade(x,y,z,w,d){
  const m=shape(table,plane,shadeMaterial,x,y,z,w,d,1);m.rotation.x=-PI/2;
 }
 shade(-.56,.994,.76,2.15,1.42);
 shade(.18,.994,.68,.93,.82);shade(.82,.994,.81,1.52,1.27);
 box(table,wood,-.584,1.018,.718,1.049,.049,.799);
 for(const s of [-1,1]){
  box(table,oak,-.584+s*.51,1.054,.718,.032,.04,.803);
  box(table,brass,-.584,1.044,.718+s*.366,1.023,.006,.007);
  box(table,brass,0,.986,.7+s*.603,2.53,.009,.011);
 }
 for(let j=0;j<23;j++)box(table,0x412416,-1.042+j*.0417,1.044,.718,.01,.003,.696);
 shade(-.366,1.049,.606,1.08,.95);shade(-.84,1.049,.899,.98,.87);
 const pot=group(table,-.366,1.047,.606);pot.scale.setScalar(.89);pot.rotation.y=.36;
 lathe(pot,clay,0,0,0,[[0,0],[.117,0],[.119,.02],[.17,.04],[.211,.091],[.216,.15],[.201,.207],[.155,.251],[.128,.254],[.128,.275],[0,.275]]);
 rim(pot,brass,.27,.129,.004);
 ball(pot,clay,0,.279,0,.135,.035,.135);ball(pot,clay,0,.335,0,.041,.04,.041);
 arc(pot,clay,[[.158,.211,0],[.291,.222,0],[.317,.145,0],[.267,.076,0],[.186,.065,0]],.023);
 arc(pot,clay,[[-.17,.126,0],[-.257,.153,0],[-.295,.237,0],[-.356,.266,0]],.039);
 ball(pot,0x3d1d12,-.359,.284,0,.027,.009,.029).rotation.z=-.42;
 for(let j=0;j<6;j++)ball(pot,brass,.03*cos(j),.144+.03*sin(j),.214,.013,.025,.004).rotation.z=-j;
 const tea=group(table,-.853,1.048,.897);tea.scale.setScalar(.9);
 lathe(tea,porcelain,0,0,0,[[0,0],[.103,0],[.104,.033],[.151,.05],[.191,.097],[.197,.17],[.181,.232],[.167,.231],[.18,.161],[.164,.076],[0,.05]]);
 rim(tea,brass,.228,.174);rim(tea,jade,.044,.135);
 ball(tea,0x89aa44,0,.199,0,.178,.008,.178);
 for(let k=0;k<50;k++)ball(tea,0xc8d980,.15*sin(k*2.4),.206,.154*cos(k*2.4),.002+.004*Math.abs(sin(k)));
 const vessel=group(table,.168,.995,.68);vessel.scale.setScalar(.86);
 lathe(vessel,wood,0,0,0,[[0,0],[.163,0],[.163,.035],[.151,.044],[.155,.387],[.165,.394],[.165,.435],[.134,.435],[.132,.082],[0,.082]]);
 for(const y of [.024,.06,.377,.413])rim(vessel,brass,y,.161);
 for(let j=-9;j<=9;j++){
  const o=group(vessel,j*.012,.314,.072*sin(j*3.7));o.rotation.z=-j*.036;
  const h=.369+.063*cos(j*4);
  box(o,0xebbb72,0,h/2,0,.022,h,.017);box(o,0xb6311d,0,h,0,.023,.061,.018);
 }
 for(let j=-3;j<=3;j++)ball(vessel,brass,j*.021,.225+.021*cos(j),.158-.001*j*j,.019,.055,.006).rotation.z=-j*.255;
 arc(vessel,brass,[[0,.211,.157],[.001,.153,.157],[-.043,.112,.151]],.005);
 const plate=group(table,.866,.994,.798);plate.scale.setScalar(.91);
 lathe(plate,jade,0,0,0,[[0,0],[.215,0],[.218,.015],[.337,.046],[.355,.069],[.353,.077],[.31,.062],[.235,.048],[0,.046]]);
 rim(plate,brass,.076,.353);rim(plate,brass,.052,.252,.003);
 for(let j=0;j<3;j++){
  const cake=group(plate,.16*sin(j*tau/3),.046,-.16*cos(j*tau/3));
  for(let k=0;k<10;k++){
   const a=k*tau/10;
   const petal=group(cake,.077*sin(a),0,.077*cos(a));petal.rotation.y=a;
   ball(petal,0xffc58e,0,.047,0,.044,.05,.06);
   ball(petal,0xff978e,0,.088,0,.036,.037,.061);
  }
  cyl(cake,0xffb695,0,.061,0,.073,.113);
  for(let k=0;k<8;k++)ball(cake,0xffc342,.026*sin(k),.125,.026*cos(k),.012);
 }
 // A flowering branch in a slender celadon bottle.
 const vase=group(table,1.041,.994,.265);
 lathe(vase,porcelain,0,0,0,[[0,0],[.08,0],[.112,.072],[.108,.169],[.048,.235],[.038,.322],[.053,.35],[0,.35]]);
 rim(vase,brass,.347,.05);
 for(let j=0;j<3;j++){
  const f=t=>[(j-1)*.264*t+.059*sin(6*t),.34+t*(.69+.18*sin(4*j)),.078*sin(j*2+t*4)];
  for(let k=0;k<10;k++){
   const a=f(k/10),b=f((k+1)/10);
   rod(vase,wood,a,b,.012-k*.0008);
   if(k<3)continue;
   const tip=[b[0]+.093*cos(k*3),b[1]+.064,b[2]+.062];
   rod(vase,wood,b,tip,.004);
   for(let n=0;n<5;n++)ball(vase,k%2?0xffbbbc:0xffe1cc,tip[0]+.021*cos(n*tau/5),tip[1]+.021*sin(n*tau/5),tip[2],.018,.018,.011);
   ball(vase,brass,...tip,.013);
  }
 }
}
teaSalon(houses.tea,teaTable);
// A pair of low side benches and a flowering border beyond the pavilion rail.
for(const side of [-1,1]){
 const p=houses.chess;
 
 for(const y of [.34,.71])box(p,wood,side*1.1,y,-1.58,2.2,.069,.087);
 for(let j=0;j<7;j++)box(p,oak,side*(.08+.32*j),.524,-1.58,.041,.34,.048);
 box(p,wood,side*1.97,.51,-.62,.36,.11,1.46);
 box(p,carving,side*1.97,.433,-.62,.38,.12,1.44);
 for(let j=0;j<5;j++){
  const x=side*(.32+.39*j),z=-2.02-.24*cos(j*3);
  for(let k=0;k<5;k++){
   const h=.68+.24*cos(k*3+j);
   shape(p,sprigs,foliage(green[k%4]),x+.15*sin(k*2),h,z,.46,.57,.42).rotation.set(k*.31,j,.36);
   const flower=group(p,x+.18*cos(k*2),h+.18,z+.14*sin(k*3));
   for(let a=0;a<5;a++)ball(flower,j%2?0xffbc9d:0xffe5ad,.048*sin(a*1.257),.048*cos(a*1.257),0,.044,.044,.024);
   ball(flower,gold,0,0,.021,.026);
  }
 }
}
// Bamboo on the far side of the opening frames the mountain skyline.
for(let i=0;i<12;i++){
 const x=-1.28+i*.225,h=1.32+.65*Math.abs(x)+.26*sin(i*5);
 const base=group(houses.tea,x,-.18,-2.35-.45*cos(i));
 base.rotation.z=.103*sin(i*7);
 cyl(base,0x58703b,0,h/2,0,.022,h);
 for(let j=0;j<6;j++){
  const a=j*2.4+i,b=[.22*sin(a),h-.14*j,.2*cos(a)];
  limb(base,[0,b[1]-.19,0],b,.023);
  shape(base,sprigs,foliage(green[(i+j)%4]),...b,.237,.28,.22).rotation.set(.43,a,.3);
 }
}

// Extend the ring path to each actual doorstep before batching the paving.
land.updateMatrixWorld(true);
const entrances={},porch=new Map();
function approach(index,anchor,building,bends){
 const house=houses[building];
 let prev=anchor;
 for(const [x,z,y] of [...bends,[0,3.22,.04],[0,2.66,.04],[0,2.28,.07],[0,2,.16],[0,1.78,.23],[0,1.47,.23]]){
  const at=new V(x,y,z).applyMatrix4(house.matrixWorld);
  const n=node(at.x,at.z,at.y);
  link(prev,n);porch.set(n,house.rotation.y);
  if(z>=3.22){
   const from=nodes[prev],delta=at.clone().sub(from);
   const count=Math.ceil(delta.length()/.72);
   for(let j=0;j<count;j++){
    const v=from.clone().lerp(at,(j+.5)/count);
    box(land,paving,v.x,-.089,v.z,1.59,.2,delta.length()/count-.012).rotation.y=Math.atan2(delta.x,delta.z);
   }
  }
  prev=n;
 }
 entrances[index]=prev;
}
approach(0,42,'library',[]);
approach(2,27,'shop',[]);
approach(4,10,'chess',[[-1.35,3.48,.04]]);
approach(6,56,'tea',[[1.42,3.42,.04]]);
// Enter from the near sideline, clear of the net.
const sideline=new V(-2.48,.2,2.2).applyMatrix4(court.matrixWorld);
entrances[3]=node(sideline.x,sideline.z,sideline.y);
link(20,entrances[3]);
const glows=[];
land.traverse(m=>{if(m.isSprite)glows.push(m)});
for(const m of glows)scene.attach(m);
land.updateMatrixWorld(true);
const batches=new Map();
land.traverse(m=>{
 if(!m.isMesh)return;
 const id=m.geometry.id+':'+m.material.id;
 if(!batches.has(id))batches.set(id,[]);
 batches.get(id).push(m);
});
for(const meshes of batches.values()){
 const {geometry,material}=meshes[0];
 const batch=new T.InstancedMesh(geometry,material,meshes.length);
 meshes.forEach((m,i)=>batch.setMatrixAt(i,m.matrixWorld));
 batch.receiveShadow=true;batch.castShadow=!material.transparent&&material!==contact&&material!==lamp&&material!==lake;
 if(material===lake)surfaceBatch=batch;
 scene.add(batch);
}
scene.remove(land);
land.clear();batches.clear();
// Lulu's face and muzzle share a continuous surface. The same profile places the smile.
const lulu=group(scene),pivot=group(lulu),body=group(pivot),head=group(body,0,1.545,.068);
const yellow=0xffe35d,navy=0x203a58;
const feet=[],arms=[];
const clamp=T.MathUtils.clamp;
function cheekWidth(t){
 return .693*Math.sqrt(Math.max(0,1-t*t))*(1-.19*t+.137*t*t);
}
function depth(t,front){
 return .556*Math.sqrt(Math.max(0,1-t*t))*front+
  .151*Math.max(0,front)**2*Math.exp(-(((t+.285)/.555)**2))*(1-t*t);
}
function surface(x,y){
 const t=y/.54;
 return depth(t,Math.sqrt(Math.max(0,1-(x/cheekWidth(t))**2)));
}
const face=new T.SphereGeometry(1,112,80),pos=face.attributes.position,colors=[];
const sunYellow=new T.Color(0xffe65c),orange=new T.Color(0xff990a);
for(let i=0;i<pos.count;i++){
 const t=pos.getY(i),r=Math.sqrt(Math.max(0,1-t*t));
 const front=r>.00001?pos.getZ(i)/r:0;
 const x=r>.00001?cheekWidth(t)*pos.getX(i)/r:0,y=.54*t;
 pos.setXYZ(i,x,y,depth(t,front));
 const d=Math.hypot(x/.637,(y+.177)/.369);
 const blend=(1-T.MathUtils.smoothstep(d,.89,1.1))*T.MathUtils.smoothstep(front,.08,.44);
 colors.push(...sunYellow.clone().lerp(orange,blend).toArray());
}
face.setAttribute('color',new T.Float32BufferAttribute(colors,3));
face.computeVertexNormals();
// Shade the eyes on the face itself so even a grazing view has one silhouette.
const eyelids={value:new T.Vector2(1,1)},gazeOffset={value:0};
const facePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
facePaint.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{eyelids,gazeOffset});
 shader.vertexShader='varying vec3 facePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\nfacePoint=position;');
 shader.fragmentShader=`
 varying vec3 facePoint;
 uniform vec2 eyelids;
 uniform float gazeOffset;
 float eyeMask(float d){
  float edge=max(.0004,.5*fwidth(d));
  return 1.-smoothstep(-edge,edge,d);
 }
 `+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float sideSign=sign(facePoint.x);
 float opening=sideSign<0.?eyelids.x:eyelids.y;
 vec2 p=vec2(abs(facePoint.x)-.27,facePoint.y-.24);
 float frontMask=step(.1,facePoint.z);
 float arc=p.y-.013+.041*pow(min(3.,abs(p.x)/.082),2.);
 float closedLine=eyeMask(length(vec2(max(abs(p.x)-.082,0.),arc))-.009)*frontMask;
 p.y=(p.y+.11*p.x)/max(opening,.075);
 float sclera=eyeMask(length(p*vec2(.83,1.))-.086)*frontMask;
 vec2 iris=p+vec2(.011,.008+gazeOffset);
 float irisMask=eyeMask(length(iris)-.077);
 vec2 pupilUV=iris+vec2(.009,0.);
 float pupilMask=eyeMask(length(pupilUV)-.062);
 float shine=eyeMask(length(pupilUV-vec2(.019*sideSign,.031))-.015);
 vec3 blue=mix(vec3(.18,.32,.58),vec3(.026,.071,.2),smoothstep(-.07,.055,iris.y));
 vec3 paint=mix(vec3(.99,.97,.94),blue,irisMask);
 paint=mix(paint,vec3(.004,.005,.014),pupilMask);
 float eyeCoverage=opening>0.?sclera:0.;
 diffuseColor.rgb=mix(diffuseColor.rgb,paint,eyeCoverage);
 if(opening<=0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.066,.024,.01),closedLine);
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.32,eyeCoverage*irisMask);
 totalEmissiveRadiance+=eyeCoverage*(vec3(1.45)*shine+paint*.14);
 `);
};
shape(head,face,facePaint,0,0,0);
const robe=group(body);
function lathe(parent,color,x,y,z,profile,squash=1){
 const g=new T.LatheGeometry(profile.map(([radius,height])=>new T.Vector2(radius,height)),48);
 return shape(parent,g,color,x,y,z,1,1,squash);
}
const glint=new T.MeshBasicMaterial({color:0xffffff});
for(const s of [-1,1]){
 const ear=group(head,.484*s,.348,-.067);ear.rotation.z=-s*.68;
 lathe(ear,yellow,0,0,0,[[0,-.123],[.098,-.1],[.101,-.018],[.077,.066],[.042,.134],[.023,.148],[0,.153]],.62);
 ball(ear,0xf1b738,0,.009,.05,.061,.102,.022);
 const foot=group(pivot,.308*s,.09,.04);feet.push(foot);
 lathe(foot,yellow,0,0,0,[[0,-.09],[.114,-.09],[.132,-.077],[.143,.056],[.122,.124],[0,.14]],1.22);
 const arm=group(body,s*.354,1.01,0);arms.push(arm);
 const sleeve=group(arm);arm.userData={sleeve};
 sleeve.rotation.z=.32*s;
 cyl(sleeve,navy,0,-.218,0,.146,.47);
 cyl(sleeve,gold,0,-.43,0,.15,.042);
 ball(sleeve,yellow,0,-.505,0,.103);
}
// Trace each expression directly onto Lulu's curved face.
function expressionLine(x,y,w,curve,thickness=.007,slant=0){
 const path=[];
 for(let i=-12;i<=12;i++){
  const t=i/12,u=x+w*t,v=y+curve*t*t+slant*t;
  path.push(new V(u,v,surface(u,v)+.005));
 }
 return shape(head,new T.TubeGeometry(new T.CatmullRomCurve3(path),32,thickness,8,false),0x63321b,0,0,0);
}
const mouths={
 smile:expressionLine(0,-.322,.174,.061,.006),
 read:expressionLine(0,-.297,.116,.029),
 curious:expressionLine(0,-.311,.142,.051,.007,.027),
 think:expressionLine(.016,-.291,.085,.012,.007,-.012),
 happy:expressionLine(0,-.331,.185,.097,.008),
 wow:ball(head,0x652d1e,0,-.27,surface(0,-.27)+.003,.052,.065,.018),
 miss:expressionLine(0,-.276,.095,-.034)
};
mouths.wow.rotation.x=.65;
let surprisedUntil=0;
const moods=['read','happy','curious','happy','think','smile','happy'];
function expression(){
 const mood=rally.active?rally.mood:place===2&&elapsed<surprisedUntil?'wow':moods[place]||'smile';
 for(const key in mouths)mouths[key].visible=key===mood;
 const breathe=sin(elapsed*1.8);
 const blink=Math.max(.08,Math.min(1,Math.abs(elapsed%6-3)*24));
 const opening=blink*(mood==='think' ? .8 : mood==='wow' ? 1.13 : place===5 ? .87 : 1);
 const closed=(place===5&&!reducedMotion?.matches&&elapsed%7<1.32)||(place===6&&elapsed%6<2.3);
 const wink=place===1&&!reducedMotion?.matches&&elapsed%5<.57;
 eyelids.value.set(closed?0:opening,closed||wink?0:opening);
 gazeOffset.value=place===0||place===4 ? .016 : 0;
 if(place===0)head.rotation.x+=.11+.038*breathe;
 if(place===4){head.rotation.z+=.123;head.rotation.y-=.105}
 if(place===2)head.rotation.z-=.099;
 if(place===5)head.rotation.z+=.065*breathe;
}
ball(head,0xff9407,0,.613,-.016,.185,.144,.173);
rod(head,0x77972a,[0,.737,-.021],[.009,.796,-.021],.016);
const outfit=$('#outfit');
const robes=[
 ['银杏藏蓝',0x203a58,0xefbc62,0x102438],
 ['竹影青瓷',0x31766e,0xffebba,0x154846],
 ['梅花绛雪',0x992e41,0xffe0ba,0x591f32],
 ['云月霁蓝',0x759ec6,0xf9f4db,0x31496c]
];
const cloth=new T.MeshStandardMaterial({roughness:.93});
const edging=new T.MeshStandardMaterial({roughness:.52});
const sash=new T.MeshStandardMaterial({roughness:.84});
for(const arm of arms){
 const sleeve=arm.userData.sleeve;
 sleeve.children[0].material=cloth;sleeve.children[1].material=edging;
 cyl(sleeve,edging,0,-.38,0,.148,.012);
}
lathe(robe,cloth,0,0,0,[[0,.184],[.448,.184],[.436,.223],[.384,.467],[.325,.845],[.303,1.015],[0,1.015]]);
lathe(robe,edging,0,0,0,[[.451,.184],[.441,.218],[.434,.22]]);
lathe(robe,sash,0,0,0,[[.401,.432],[.387,.528],[.373,.53]]);
for(const [y,r] of [[.437,.402],[.523,.39]])lathe(robe,edging,0,0,0,[[r,y-.004],[r,y+.004]]);
function stitch(p,mat,coords,r=.008){
 const path=coords.map(([x,y])=>{
  const radius=.385+(.47-y)*.203;
  return new V(x,y,Math.sqrt(Math.max(.001,radius*radius-x*x))+.009);
 });
 shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(path),18,r,7,false),mat,0,0,0);
}
stitch(robe,edging,[[.245,.845],[.09,.702],[-.14,.532]],.021);
stitch(robe,edging,[[-.245,.845],[-.133,.735],[0,.631]],.021);
const designs=robes.map(()=>group(robe));
for(let i=-3;i<=3;i++)ball(designs[0],edging,.19+i*.024,.343-.004*i*i,.377-i*.013,.019,.052,.013).rotation.z=-i*.314;
stitch(designs[0],edging,[[.19,.299],[.166,.26],[.12,.235]]);
for(const sign of [-1,1]){
 const x=.15*sign;
 stitch(designs[1],edging,[[x,.218],[x+.031,.31],[x+.046,.422]],.006);
 for(let k=0;k<5;k++){
  const dx=k%2?-.04:.059,y=.262+k*.028,u=x+dx+.008*k;
  ball(designs[1],edging,u,y,Math.sqrt((.425-k*.005)**2-u*u)+.011,.012,.071,.01).rotation.z=dx>0?-1.12:1;
 }
 stitch(designs[2],edging,[[.31*sign,.23],[.21*sign,.31],[.1*sign,.374]],.006);
 for(const [u,y] of [[.105,.37],[.229,.297],[.272,.372]]){
  const z=Math.sqrt((.385+(.47-y)*.203)**2-u*u)+.016;
  for(let j=0;j<5;j++)ball(designs[2],0xffcdcb,u*sign+.026*sin(j*tau/5),y+.026*cos(j*tau/5),z,.021,.022,.013);
  ball(designs[2],gold,u*sign,y,z+.011,.015);
 }
}
ball(designs[3],edging,.142,.354,.39,.057,.057,.013);
for(const [u,y] of [[-.132,.331],[.113,.254]])stitch(designs[3],edging,[[u-.112,y],[u-.063,y+.022],[u-.037,y+.019],[u,y+.051],[u+.043,y+.022],[u+.092,y+.021],[u+.119,y]]);
for(let i=0;i<2;i++)ball(designs[3],edging,-.106+i*.212,.704,.329,.117,.039,.035).rotation.z=(i?1:-1)*.52;
robe.scale.set(1.24,1.19,1.18);
let worn=0;
function dress(index){
 worn=index;
 const [name,base,trim,belt]=robes[index];
 cloth.color.set(base);edging.color.set(trim);sash.color.set(belt);
 designs.forEach((m,i)=>m.visible=i===index);
 outfit.title=tr(name)+' · '+tr('点击换装');
}
try{dress(Math.max(0,robes.findIndex(r=>r[0]===localStorage.getItem('garden3d.robe'))))}catch{dress(0)}
outfit.onclick=()=>{
 dress((worn+1)%robes.length);
 try{localStorage.setItem('garden3d.robe',robes[worn][0])}catch{}
 say(robes[worn][0],1250);
};
lulu.scale.setScalar(1.04);
// Destinations share the same path graph as point-and-click walking.
const sites=[
 ['藏书阁',41,-11.25,2.3,-6.5],
 ['银杏树',37,-4.6,5,-9],
 ['工坊',26,5.65,1.7,-9.7],
 ['羽球场',21,13.2,.5,-5.9],
 ['棋亭',11,12.35,1.62,4.75],
 ['乌篷船',5,boat.position.x,1.15,boat.position.z],
 ['茶室',55,-11.8,1.66,6],
];
sites.forEach((site,i)=>{
 if(entrances[i]!=null)site[1]=entrances[i];
 if(i!==5) {site[2]*=sx;site[4]*=sz}
});
const tour=$('#tour'),dialog=$('dialog'),again=$('#again'),tip=$('#tip');
sites.forEach(([name],i)=>tour.add(new Option(tr(name),i)));
const routeTo=(start,end)=>{
 const dist=nodes.map(()=>Infinity),prev=[],todo=new Set(nodes.keys());
 dist[start]=0;
 while(todo.size){
 const n=[...todo].reduce((a,b)=>dist[a]<dist[b]?a:b);
 if(n===end)break;
 todo.delete(n);
 for(const next of edges[n]){
 const cost=dist[n]+nodes[n].distanceTo(nodes[next]);
 if(cost<dist[next]){dist[next]=cost;prev[next]=n}
 }
 }
 const path=[];
 for(let n=end;n!==start;n=prev[n])path.unshift(n);
 return path;
};
let here=0,route=[],arrival=null,gearSpeed=.4,night=false,tipTimer;
lulu.position.copy(nodes[0]);
function say(s,ms=3200){
 clearTimeout(tipTimer);tip.textContent=tr(s);tip.style.opacity=1;
 tipTimer=setTimeout(()=>tip.style.opacity=0,ms);
}

const playArea=$('#activity');
// Each room shares the exterior's world transform. Pick the actual tabletop objects.
const steam=[],steamAnchor=group(scene);
houses.tea.matrixWorld.decompose(steamAnchor.position,steamAnchor.quaternion,steamAnchor.scale);
const vapour=new T.SpriteMaterial({map:halo,opacity:.132,transparent:true,depthWrite:false});
for(let i=0;i<12;i++){
 const puff=add(steamAnchor,new T.Sprite(vapour),0,0,0);
 steam.push(puff);
}

const shortcuts=$('#keyboardActions'),leave=$('#leave'),props=[];
let place=-1,inside=false,turn=0,tilt=.44,roomFov=74,entrance=0,lookingOut=false;
const locations={0:'library',2:'shop',4:'chess',6:'tea'};
const local=(i,x,y,z)=>new V(x,y,z).applyMatrix4(houses[locations[i]].matrixWorld);
function item(parent,index,label,x,y,z){
 const p=group(parent,x,y,desks[index]?z+tableOffset:z);props.push({p,index,label});return p;
}
const desks={};
for(const i of [0,2,4,6]){
 const p=group(scene);desks[i]=p;
 houses[locations[i]].matrixWorld.decompose(p.position,p.quaternion,p.scale);
}
const volume=item(desks[0],0,'翻开一本书',0,1.07,.73);
const poem=[['独坐幽篁里','弹琴复长啸','深林人不知','明月来相照'],['竹里馆','王维']];
for(const s of [-1,1]){
 const page=group(volume,s*.28,.029,0);page.rotation.z=s*.053;
 box(page,cream,0,0,0,.55,.06,.69);
 for(let k=0;k<4;k++)box(page,0xba986b,0,k*.013-.028,0,.551,.0015,.691);
 const sheet=document.createElement('canvas');sheet.width=512;sheet.height=640;
 const ctx=sheet.getContext('2d');
 ctx.fillStyle='#f9ebc9';ctx.fillRect(0,0,512,640);
 ctx.strokeStyle='#b58757';ctx.lineWidth=3;ctx.strokeRect(31,31,450,578);ctx.strokeRect(39,39,434,562);
 ctx.textAlign='center';ctx.fillStyle='#442f23';
 poem[s===1?1:0].forEach((line,j)=>{
  ctx.font=s===1?(j?'46px serif':'88px serif'):'60px serif';
  Array.from(line).forEach((ch,k)=>ctx.fillText(ch,s===1?338-j*135:395-j*94,(s===1?160:138)+k*95));
 });
 if(s===1){ctx.fillStyle='#ae3e27';ctx.fillRect(70,486,59,63);ctx.fillStyle='#fff4d6';ctx.font='42px serif';ctx.fillText('佳',100,534)}
 const print=new T.CanvasTexture(sheet);print.colorSpace=T.SRGBColorSpace;print.anisotropy=8;
 shape(page,plane,new T.MeshStandardMaterial({map:print}),0,.031,0,.55,.689).rotation.x=-PI/2;
}
box(volume,0x28443e,0,-.08,0,1.19,.028,.75);
const bookmark=group(volume,.367,.074,.151);bookmark.rotation.z=.053;
for(let i=-5;i<=5;i++)ball(bookmark,gold,.015*i,0,.007*i*i*.21,.022,.003,.065).rotation.y=-i*.19;
rod(bookmark,gold,[0,0,.052],[-.045,0,.159],.004);
// Swirls follow the circumference of the glass so the pattern stays put when orbiting.
function pouredMatcha(){
 const w=512,h=384,bytes=new Uint8Array(w*h*4);
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
  const a=i*tau/w,v=j/h;
  const x=a+.135*sin(a*4+v*8)+.065*cos(10*a-v*14);
  const edge=.57+.068*sin(x*5)+.044*cos(x*9+1.8)+.071*sin(a*3);
  const tendril=.16*Math.pow(.5+.5*cos(x*14+sin(v*13)),4);
  const t=T.MathUtils.smoothstep(v+tendril,edge-.19,edge+.14);
  const d=T.MathUtils.smoothstep(v,.04,.98);
  const flecks=sin(i*13.57+j*111.38)*sin(j*36.8+i*83.05);
  const depth=.95+.042*sin(x*8+v*6)+.028*cos(36*x)+flecks*(.012+.049*t);
  const k=4*(j*w+i);
  for(let c=0;c<3;c++){
   const milk=[252,240,206][c],tea=[171,195,93][c]-[104,86,64][c]*d;
   bytes[k+c]=Math.min(255,depth*(milk+(tea-milk)*t));
  }
  bytes[k+3]=255;
 }
 const map=new T.DataTexture(bytes,w,h);map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true;
 return new T.MeshStandardMaterial({map,roughness:.38});
}
function roundBand(o,c,y,r,t){return ring(o,c,0,y,0,r,t).rotation.x=PI/2}
const enamel=new T.MeshStandardMaterial({color:0x245756,roughness:.22});
const gilding=new T.MeshStandardMaterial({color:0xeac079,metalness:.29,roughness:.24});
const glass=new T.MeshPhongMaterial({color:0xc8ecdf,transparent:true,opacity:.16,shininess:86,specular:0xffffff,depthWrite:false});
const sheen=new T.MeshBasicMaterial({color:0xfff9e3,transparent:true,opacity:.67,depthWrite:false});
const latte=item(desks[0],0,'冰抹茶拿铁',.878,.993,.727);
lathe(latte,enamel,0,0,0,[[0,0],[.185,0],[.21,.014],[.21,.027],[.198,.035],[.177,.024],[0,.024]]);
roundBand(latte,gilding,.031,.204,.004);
roundBand(latte,gilding,.025,.167,.002);
const tumbler=group(latte,0,.025,0);
shape(tumbler,new T.CylinderGeometry(.146,.126,.366,80,1,true),pouredMatcha(),0,.221,0);
lathe(tumbler,glass,0,0,0,[[0,0],[.122,0],[.135,.006],[.138,.024],[.156,.437],[.154,.446],[.149,.446],[.146,.438],[.128,.038],[0,.038]]).castShadow=false;
for(const [y,r] of [[.009,.131],[.034,.137],[.444,.153]])roundBand(tumbler,sheen,y,r,.003);
lathe(tumbler,0x60832d,0,.404,0,[[.146,-.004],[.146,.003],[0,.003]]);
roundBand(tumbler,0xbccd79,.408,.142,.004);
const iceShape=new T.BoxGeometry(1,1,1,8,8,8);
const icePos=iceShape.attributes.position;
for(let i=0;i<icePos.count;i++){
 const v=new V().fromBufferAttribute(icePos,i),inner=v.clone().clampScalar(-.337,.337);
 v.sub(inner).setLength(.163).add(inner);
 icePos.setXYZ(i,v.x,v.y,v.z);
}
iceShape.computeVertexNormals();
const frost=new T.MeshPhongMaterial({color:0xc4e9cc,transparent:true,opacity:.66,shininess:76,specular:0xffffff,depthWrite:false});
for(let k=0;k<6;k++){
 const a=k*tau/6,r=k===5 ? .022 :.09;
 const ice=shape(tumbler,iceShape,frost,r*sin(a),.416+.011*cos(k*4),r*cos(a),.075,.072,.078);
 ice.rotation.set(.35*sin(k*3.9),k*.86,.28*cos(k*2));ice.castShadow=false;
 const sparkle=ball(ice,sheen,-.27,.47,.14,.135,.024,.075);sparkle.castShadow=false;
}
const beads=new T.InstancedMesh(new T.SphereGeometry(1,8,6),sheen,104);
tumbler.add(beads);
for(let k=0;k<104;k++){
 const a=k*2.39996,y=.051+.316*(.5+.5*sin(k*177)),r=.14+.043*y;
 const size=.0009+.0027*(.5+.5*cos(k*18));
 const m=new T.Matrix4().makeScale(size,size*1.32,size);
 m.setPosition(r*sin(a),y,r*cos(a));beads.setMatrixAt(k,m);
}
for(const a of [-.68,-.61,.89,1.37]){
 const strip=ball(tumbler,sheen,.147*sin(a),.236,.147*cos(a),a===-.68 ? .006 :.002,.155,.002);
 strip.rotation.set(.041,a,0,'YXZ');strip.castShadow=false;
}
const straw=group(tumbler,.051,.392,-.063);straw.rotation.z=-.254;
cyl(straw,0xd6a35c,0,.11,0,.011,.266);
cyl(straw,0x634530,0,.243,0,.007,.002);
for(const y of [.193,.203])cyl(straw,0x57785b,0,y,0,.0113,.005);
// Invisible click volumes let the detailed models stay batched.
const hitMaterial=new T.MeshBasicMaterial({visible:false});
box(item(desks[6],6,'答案之书',.168,1.36,.68),hitMaterial,0,0,0,.38,.74,.34);
box(item(desks[6],6,'抹茶',-.85,1.173,.897),hitMaterial,0,0,0,.4,.265,.4);
// Workshop miniatures. Separate pivots keep the key, head and wings articulated.
const bird=item(desks[2],2,'发条鸟',-.018,1.031,.736);
const dessert=item(desks[2],2,'芋圆和啵啵',.82,1.029,.885);
bird.scale.setScalar(.89);dessert.scale.setScalar(.88);
const wings=[],songbird=group(bird,0,.132,0),winder=group(songbird,-.148,.328,0);
const crown=group(songbird,.116,.316,0);
const polished=(color,roughness=.24,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness});
const verdigris=polished(0x146368),azure=polished(0x318b92),midnight=polished(0x122f42);
const ormolu=polished(0xf8c36c,.23,.38),ivoryGlaze=polished(0xffefc9);
const cabochon=polished(0x081221,.12),copper=polished(0xb06532,.29,.26);
function filament(parent,color,points,r){
 const curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)));
 return shape(parent,new T.TubeGeometry(curve,16,r,6,false),color,0,0,0);
}
lathe(bird,wood,0,0,0,[[0,0],[.251,0],[.272,.013],[.266,.024],[.244,.036],[.24,.068],[.26,.077],[.259,.088],[0,.088]]);
lathe(bird,midnight,0,.032,0,[[.245,0],[.245,.04]]);
for(const y of [.015,.032,.07,.09])roundBand(bird,ormolu,y,y<.025 ? .271 :y>.08 ? .258 :.245,.004);
for(let j=0;j<36;j++){
 const a=j*tau/36;
 ball(bird,ormolu,.245*sin(a),.052,.245*cos(a),.006,.009,.006);
}
const clockFace=group(bird,0,.057,.248);
ball(clockFace,midnight,0,0,0,.05,.05,.012);
ring(clockFace,ormolu,0,0,.007,.045,.005);
for(let j=0;j<12;j++)ball(clockFace,ivoryGlaze,.035*sin(j*PI/6),.035*cos(j*PI/6),.012,.0026);
rod(clockFace,gilding,[0,0,.014],[.024,.018,.014],.002);
rod(clockFace,gilding,[0,0,.014],[-.016,.011,.014],.003);
// Offset the breast and taper the tail end of a single smooth shell.
const shell=new T.SphereGeometry(1,64,40),sp=shell.attributes.position,paint=[];
for(let i=0;i<sp.count;i++){
 const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i);
 sp.setXYZ(i,.239*x,.171*y*(1+.21*x)+.056*x*x,.173*z*(1+.18*x));
 const c=new T.Color(0xffdf9c).lerp(new T.Color(0xfff4d9),.5+.5*x);
 c.lerp(new T.Color(0x196469),T.MathUtils.smoothstep(y-.61*x,.27,.36));
 paint.push(c.r,c.g,c.b);
}
shell.computeVertexNormals();shell.setAttribute('color',new T.Float32BufferAttribute(paint,3));
shape(songbird,shell,new T.MeshStandardMaterial({vertexColors:true,roughness:.26}),0,.163,0);
ball(crown,verdigris,0,.012,0,.164,.159,.16);
ball(crown,ivoryGlaze,.062,-.029,0,.128,.112,.144);
for(const s of [-1,1]){
 const mask=group(crown,.076,.024,s*.125);
 mask.rotation.y=s*.45;
 ball(mask,ivoryGlaze,0,-.013,0,.089,.076,.025);
 ball(mask,midnight,0,.008,s*.019,.054,.05,.013);
 ring(mask,ormolu,0,.008,s*.028,.043,.004);
 ball(mask,cabochon,.004,.009,s*.032,.037,.039,.02);
 ball(mask,glint,.016,.023,s*.05,.009);
 ball(mask,glint,-.008,-.003,s*.052,.004);
 ball(mask,0xec9963,-.02,-.043,s*.021,.03,.012,.004);
 filament(mask,gilding,[[-.078,.051,0],[-.041,.082,s*.009],[.005,.087,s*.01],[.048,.071,0]],.004);
 const leg=group(bird,.023,.089,s*.068);
 rod(leg,copper,[0,0,0],[-.019,.098,0],.013);
 for(let f=-1;f<2;f++)rod(leg,ormolu,[0,.009,0],[.056,.003,.026*f],.007);
}
for(const s of [-1,1]){
 const jaw=group(crown,.156,-.012+s*.011,0);
 shape(jaw,new T.ConeGeometry(.04,.104,32),s===1?ormolu:copper,.052,0,0,.6,1,1).rotation.z=-PI/2;
}
// Enamel primaries have a brass border, a raised shaft and a pointed tip.
const vane=new T.SphereGeometry(1,28,12),vp=vane.attributes.position;
for(let i=0;i<vp.count;i++){
 const x=vp.getX(i);
 vp.setXYZ(i,x,vp.getY(i)*(.81+.41*x),vp.getZ(i));
}
vane.computeVertexNormals();
function feather(p,x,y,z,a,length,width,c){
 const f=group(p,x,y,z);f.rotation.z=a;
 shape(f,vane,ormolu,-length/2,0,0,length/2,width,.014);
 shape(f,vane,c,-length*.49,0,.005,length*.468,width*.86,.013);
 rod(f,gilding,[-length*.86,0,.015],[-length*.22,0,.019],.0019);
}
for(const s of [-1,1]){
 const wing=group(songbird,.052,.203,s*.151);wings.push(wing);
 if(s<0)wing.scale.z=-1;
 for(let j=0;j<6;j++)feather(wing,0,0,.008*j,.48-.174*j,.26+.06*sin(j*.77),.045,[midnight,verdigris,azure][j%3]);
 for(let j=0;j<4;j++)feather(wing,.012,0,.055+.008*j,.59-.32*j,.156+j*.01,.042,j%2?verdigris:azure);
 ball(wing,ormolu,0,0,.095,.072,.072,.016);
 ball(wing,midnight,0,0,.101,.062,.062,.017);
 for(let k=0;k<8;k++){
  const a=k*PI/4;
  ball(wing,ormolu,.035*sin(a),.035*cos(a),.118,.008,.021,.005).rotation.z=-a;
 }
 ball(wing,azure,0,0,.125,.019);
}
for(let j=0;j<4;j++)feather(songbird,-.162,.218,j*.028-.044,-.22-j*.146,.293-j*.027,.048,j%2?azure:midnight);
cyl(winder,ormolu,0,.019,0,.011,.127);
for(const s of [-1,1])ring(winder,ormolu,s*.037,.108,0,.039,.009);
cyl(winder,copper,0,.031,0,.021,.029);
songbird.rotation.y=-.17;
// A scalloped porcelain bowl with a foot, repeating petal border and amber syrup.
const celadon=polished(0x97c8be,.19),indigo=polished(0x23465a),syrup=polished(0xbe7549,.15);
lathe(dessert,indigo,0,0,0,[[0,0],[.219,0],[.277,.018],[.279,.028],[.254,.029],[0,.016]]);
roundBand(dessert,ormolu,.026,.276,.004);
lathe(dessert,celadon,0,.017,0,[[0,0],[.131,0],[.137,.02],[.134,.035],[.195,.065],[.236,.107],[.269,.171],[.284,.225],[.287,.258],[.277,.26],[.264,.219],[.239,.149],[.186,.082],[0,.051]]);
for(const [h,r,c] of [[.044,.138,ormolu],[.233,.282,indigo],[.251,.286,indigo],[.275,.287,ormolu]])roundBand(dessert,c,h,r,.004);
for(let j=0;j<26;j++){
 const f=group(dessert);f.rotation.y=j*tau/26;
 const petal=group(f,0,.157,.25);petal.rotation.x=.47;
 ball(petal,indigo,0,0,0,.026,.067,.006);
 ball(petal,celadon,0,0,.004,.021,.058,.006);
 ball(petal,indigo,0,.019,.008,.008,.024,.004);
 ball(petal,ormolu,0,-.018,.011,.005);
}
lathe(dessert,syrup,0,.246,0,[[.27,-.024],[.274,0],[0,0]]);
roundBand(dessert,0xf4b065,.247,.265,.004);
// Soft cut ends and subtly uneven sides distinguish taro pieces from pearls.
const taroShape=new T.LatheGeometry([[0,-.54],[.32,-.537],[.424,-.51],[.484,-.448],[.503,-.338],[.526,-.06],[.511,.245],[.489,.412],[.45,.489],[.381,.526],[0,.531]].map(v=>new T.Vector2(...v)),28);
const dough=taroShape.attributes.position;
for(let i=0;i<dough.count;i++){
 const x=dough.getX(i),y=dough.getY(i),z=dough.getZ(i);
 dough.setXYZ(i,x+.029*sin(y*5),y+.057*x-.028*z,z*(.94+.035*sin(x*7+y)));
}
taroShape.computeVertexNormals();
const taroColors=[0xb479a7,0xe6a147,0xd9acbe,0xee822e,0xffd490].map(c=>polished(c,.266));
const pearl=polished(0x411d21,.13),redBean=polished(0x843734,.26);
for(const [x,z,y,k,tilt] of [
 [-.18,-.078,.272,3,1.21],[-.078,-.148,.294,0,.58],[.036,-.162,.281,1,1.24],
 [-.19,.034,.261,2,.91],[-.092,-.034,.308,1,1.07],[.035,-.056,.318,2,.92],
 [.16,-.056,.278,3,.65],[.181,.061,.277,0,1.4],[.1,.142,.276,4,1.5],
 [-.009,.068,.315,0,.43],[-.11,.096,.28,3,1.23],[.109,.047,.303,1,.62]]){
 const chunk=shape(dessert,taroShape,taroColors[k],x,y,z,.102,.117,.097);
 chunk.rotation.set(tilt,4*x,11*z);
}
for(let k=0;k<19;k++){
 const a=k*2.4,r=.023*Math.sqrt(k);
 const x=-.058+r*sin(a),z=.166+r*cos(a)*.66;
 ball(dessert,pearl,x,.258+.052*(1-r/.109),z,.026,.024,.026);
}
for(let k=0;k<12;k++){
 const a=k*2.4,r=.022*Math.sqrt(k);
 ball(dessert,redBean,.12+r*sin(a),.286+.035*(1-r/.09),-.132+r*cos(a),.022,.017,.032).rotation.y=a;
}
const spoon=group(dessert,.129,.266,-.159);spoon.rotation.set(-.32,0,-.584);
ball(spoon,ormolu,0,.012,0,.053,.079,.017);
rod(spoon,ormolu,[0,.055,0],[0,.361,0],.009);
ball(spoon,ormolu,0,.358,0,.021,.058,.01);
ball(spoon,indigo,0,.366,.007,.014,.036,.006);
// Batch repeated details in each pivot's local space; retain ray picking on the root.
function packOrnaments(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),sets=new Map();
 root.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh)return;
  const id=m.geometry.id+':'+m.material.id;
  if(!sets.has(id))sets.set(id,[]);
  sets.get(id).push(m);
 });
 for(const list of sets.values()){
  if(list.length<3)continue;
  const batch=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
  list.forEach((m,i)=>{batch.setMatrixAt(i,inv.clone().multiply(m.matrixWorld));m.removeFromParent()});
  batch.castShadow=batch.receiveShadow=true;root.add(batch);
 }
}
for(const o of [...wings,dessert])packOrnaments(o);
const laptop=item(desks[2],2,'EasyOfficer',-.73,1.046,.943);
laptop.scale.setScalar(.77);laptop.rotation.y=.14;
box(laptop,tile,0,0,0,.62,.035,.4);box(laptop,tile,0,.22,-.18,.62,.44,.03);
const keycaps=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:0x1d2934,roughness:.52}),40);
for(let k=0;k<40;k++)keycaps.setMatrixAt(k,new T.Matrix4().makeScale(.048,.008,.033).setPosition(k%10*.054-.243,.021,Math.floor(k/10)*.04-.124));
laptop.add(keycaps);
box(laptop,0x7d929f,0,.021,.117,.209,.005,.108);
const screen=document.createElement('canvas');screen.width=640;screen.height=420;
const pen=screen.getContext('2d');
pen.fillStyle='#eee9dc';pen.fillRect(0,0,640,420);
pen.fillStyle='#225952';pen.fillRect(0,0,640,84);pen.fillRect(28,117,132,270);
pen.fillStyle='#fffdf5';pen.font='bold 42px Georgia';pen.fillText('EasyOfficer',28,56);
for(let i=0;i<5;i++)pen.fillRect(48,144+44*i,85,8);
for(let i=0;i<2;i++){
 const x=190+215*i;pen.fillStyle='#fff';pen.fillRect(x,117,192,270);
 pen.fillStyle=i?'#247867':'#919988';
 for(let j=0;j<11;j++)pen.fillRect(x+19,140+j*21,j%4===0?96:139,j%4===0?9:4);
}
const display=new T.CanvasTexture(screen);display.colorSpace=T.SRGBColorSpace;
shape(laptop,plane,new T.MeshBasicMaterial({map:display}),0,.221,-.15,.565,.392,1);
box(boat,oak,-.94,.44,.62,.78,.25,.52);
const letter=item(boat,5,'拆开信封',-.94,.59,.62);
box(letter,cream,0,0,0,.66,.03,.43);
for(const s of [-1,1])rod(letter,oak,[0,.021,.06],[.32*s,.021,-.21],.009);
cyl(letter,0xad3822,0,.029,.06,.063,.019);
box(boat,oak,.96,.44,.6,.76,.25,.61);
const grapes=item(boat,5,'阳光玫瑰',.96,.618,.59);
lathe(grapes,enamel,0,-.053,0,[[0,0],[.194,0],[.272,.027],[.343,.081],[.349,.112],[.34,.116],[.265,.079],[0,.055]]);
roundBand(grapes,gilding,.062,.344,.009);
rod(grapes,oak,[0,.24,0],[.146,.368,-.053],.014);
for(const s of [-1,1])ball(grapes,0x63893a,.146+s*.074,.342,-.059,.123,.023,.056).rotation.z=s*.34;
roundBand(letter,gilding,.04,.05,.004);
for(const s of [-1,1]){
 box(boat,carving,s*1.746,rim-.059,0,.061,.186,2.23);
 for(const x of [-1.62,1.62])for(const y of [.73,2.42])roundBand(group(boat,x,y,1.105*s),gilding,0,.071,.012);
}
box(boat,carving,0,rim-.087,1.187,3.32,.175,.062);
box(boat,gilding,0,rim-.18,1.19,3.35,.014,.065);
box(boat,carving,0,.406,.219,1.75,.136,.023);
for(let j=0;j<16;j++)ball(grapes,[0xa4bd50,0xc2ca64,0xb1c554][j%3],.055*Math.sqrt(j)*sin(j*2.4),.24-j*.009,.055*Math.sqrt(j)*cos(j*2.4),.081,.095,.081);
const courtProps=group(scene);court.matrixWorld.decompose(courtProps.position,courtProps.quaternion,courtProps.scale);
const shoes=item(courtProps,3,'球鞋',-3.7,-.133,1.89);shoes.rotation.y=1.38;
for(const s of [-1,1]){
 ball(shoes,cream,s*.17,.11,0,.149,.125,.32);ball(shoes,tile,s*.17,.04,0,.15,.049,.324);
 ball(shoes,tile,s*.17,.21,-.129,.091,.059,.125);
 for(let k=0;k<4;k++)rod(shoes,0xf7edd5,[s*.17-.073,.222,.006+k*.032],[s*.17+.073,.222,.021+k*.032],.008);
 for(let k=0;k<2;k++)rod(shoes,0x224458,[s*.17+.14,.083,.021+k*.055],[s*.17+.127,.159,-.074+k*.055],.014);
}
const bench=group(courtProps,-4.21,-.138,1.94);bench.rotation.y=PI/2;
 for(let j=0;j<4;j++)box(bench,oak,0,.546,.18-j*.12,2,.023,.115);
 const bag=group(bench,.42,.572,0);
 box(bag,navy,0,.184,0,.7,.368,.34);
 for(const s of [-1,1]){
  ball(bag,navy,.339*s,.187,0,.087,.181,.17);
  box(bag,gold,.211*s,.184,.174,.024,.37,.012);
 }
 ring(bag,wood,0,.353,0,.143,.024);
 for(let i=-2;i<=2;i++)ball(bag,gold,i*.026,.21,.184,.021,.062,.009).rotation.z=-i*.34;
 const racket=group(bench,-.46,.584,0);racket.rotation.set(-.28,0,.22);
 rod(racket,navy,[0,0,0],[0,.58,0],.018);
 rod(racket,gold,[0,0,0],[0,.23,0],.029);
 ring(racket,navy,0,.843,0,.243,.017).scale.y=1.2;
 for(let i=-5;i<=5;i++){
  const r=Math.sqrt(.243**2-(i*.042)**2);
  rod(racket,cream,[i*.042,.843-r*1.2,0],[i*.042,.843+r*1.2,0],.003);
  rod(racket,cream,[-r,.843+i*.0504,0],[r,.843+i*.0504,0],.003);
 }
box(bench,oak,0,.49,0,1.98,.11,.53);
for(const s of [-1,1]){
 box(bench,wood,s*.8,.23,0,.1,.56,.38);
 box(bench,wood,s*.8,.85,-.206,.08,.82,.08);
}
box(bench,carving,0,1.063,-.21,1.98,.283,.079);
// Contact shadows on the writing desk and the engineer's drawings.
const softShadow=new T.MeshBasicMaterial({color:0x241404,map:halo,transparent:true,depthWrite:false,opacity:1.48});
for(const [i,x,y,z,w,d] of [[0,.88,.995,.31,.84,.81],[0,0,.994,.32,2.12,1.55],[2,-.73,1.035,.52,1.02,.76],[2,0,1.034,.21,1.04,.95],[2,.82,1.032,.455,1.14,1.06]]){
 const patch=shape(desks[i],plane,softShadow,x,y,z,w,d,1);
 patch.rotation.x=-PI/2;patch.castShadow=false;
}
const plaque=item(scene,1,'马佳羽',-4.6*sx,1.87,-9*sz+.66);
box(plaque,wood,0,0,0,1.85,.74,.09);
for(const s of [-1,1])rod(plaque,gold,[s*.72,.35,0],[0,1,-.4],.017);
const ink=document.createElement('canvas');ink.width=512;ink.height=192;
const brush=ink.getContext('2d');brush.fillStyle='#ffe1a2';brush.font='100px serif';brush.textAlign='center';brush.fillText('马 佳 羽',256,131);
const signMap=new T.CanvasTexture(ink);signMap.colorSpace=T.SRGBColorSpace;
shape(plaque,plane,new T.MeshBasicMaterial({map:signMap,transparent:true}),0,0,.051,1.8,.68,1);
const bookBag=[],slips=[];
function drawOne(list,bag){
 if(!bag.length){
  bag.push(...list);
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];
  }
  if(bag.at(-1)===bag.last)bag.reverse();
 }
 return bag.last=bag.pop();
}
function extra(label,fn){
 const b=document.createElement('button');b.textContent=tr(label);b.onclick=fn;playArea.append(b);
}
function book(entry=drawOne(books,bookBag),lang=GardenText.zh?0:1){
 const [title,author,line,question]=entry.map(pair=>pair[lang]);
 info(title,'“'+line+'”\n—— '+author,'再翻一本',()=>book(drawOne(books,bookBag),lang));
 const note=document.createElement('blockquote');note.textContent=question;playArea.append(note);
 extra(lang?'中文':'English',()=>book(entry,1-lang));
}
function draw(){
 const a=drawOne(answers,slips);
 const n=answers.indexOf(a)+1;
 info(GardenText.zh?'第 '+n+' 签':'Answer '+n,a[GardenText.zh?0:1],'再抽一签',draw);
 extra('去藏书阁',()=>{dialog.close();visit(0)});
}
function addLink(label,url){
 const a=document.createElement('a');a.textContent=tr(label);a.href=url;
 if(url.startsWith('https')){a.target='_blank';a.rel='noopener'}
 playArea.append(a);
}
const focus=new V(0,1,0),target=focus.clone();
const rally=createRally({T,root:courtProps,cam,focus,lulu,arms,feet,body,head,racket,ball,cyl,rod,ring,group,glow,halo,lantern,robe,cloth,edging,lathe,cream,wood,gold,night:()=>night,reduce:()=>reducedMotion?.matches});
function playRally(){
 if(rally.active)return;
 rally.start();shortcuts.hidden=true;$('#follow').textContent=tr('场边');
 canvas.tabIndex=0;canvas.focus?.({preventScroll:true});
}
function leaveCourt(){
 if(!rally.active)return;
 rally.stop();lulu.position.copy(nodes[here]);lulu.scale.setScalar(1.04);lulu.rotation.y=0;
 canvas.removeAttribute?.('tabindex');
}
const hints=['嘘，刚读到一半。你看，桌上那片银杏叶就是我的书签。','猜猜木牌上藏着哪两种爱好？','装完这颗小齿轮，就可以试试它会不会唱歌了。','我跳这么高，头上的橘子都没掉！站到网那边，陪我打几拍吧。','坐下来陪我下一盘吧。你想执白还是执黑？','嘘，别晃。刚才有条小鱼躲到荷叶底下去了。','盘里三块点心。你一块，我一块，还有一块……等茶凉一点再分。'];
const menu=[
 {'翻开一本书':()=>book(),'冰抹茶拿铁':()=>info('冰抹茶拿铁','刚才读到哪儿了？我只记得冰块响了一下。')},
 {'马佳羽':()=>{
  info('马佳羽','我的名字里藏着两个爱好。姓氏「马」是棋盘上的骑士，名字里的「羽」是一颗羽毛球。一个让我坐下来想，另一个让我跑起来。','去棋亭',()=>{dialog.close();visit(4)});
  extra('去球场',()=>{dialog.close();visit(3)});
 },'许愿':()=>info('银杏树','接住一片银杏叶，默念一个小小的愿望。')},
 {'发条鸟':()=>{surprisedUntil=elapsed+2.3;gearSpeed=gearSpeed>.5 ? .4 :2.4;say(gearSpeed>.5?'翅膀会动了。可是它一张嘴，怎么还是滴答滴答？':'齿轮慢下来了。')},
 'EasyOfficer':()=>{info('造物坊','我喜欢把日常小麻烦做成工具。比如给 Word 调格式，我做了 EasyOfficer，能照着模板或一份参考文档来排版。这个园子也是我的小作品。');addLink('EasyOfficer','https://easyofficer.tech/en')},
 '芋圆和啵啵':()=>info('芋圆和啵啵','她说只加一点小料。现在已经看不见碗底了。')},
 {'来一局':playRally,'球鞋':()=>info('球鞋','说好只打一小时的。怎么又到闭馆时间了？')},
 {'坐下对弈':()=>document.querySelector('#match').showModal()},
 {'拆开信封':()=>{info('见字如晤','很高兴你逛到了这里。\n\n其实还有很多喜欢的东西，没来得及放进这座园子里。等下次见面的时候，也许这里又会有些不一样。\n\n如果你也有什么想和我分享的，欢迎来信。\n\n祝好，\n佳羽');addLink('回信','mailto:ma-jy24@mails.tsinghua.edu.cn')},
 '阳光玫瑰':()=>info('阳光玫瑰','她最喜欢阳光玫瑰。这一串本来是留给你的。')},
 {'答案之书':()=>info('答案之书','在心里问件事。想好了，摇一摇。','摇一摇',draw),'抹茶':()=>info('抹茶','她打抹茶的时候，我负责扶碗。')}
];
function clearPlace(){
 leaveCourt();
 if(inside){
  lulu.position.copy(nodes[here]);lulu.scale.setScalar(1.04);lulu.rotation.y=porch.get(here)??0;
  cam.fov=40;cam.updateProjectionMatrix();
 }
 inside=false;place=-1;shortcuts.hidden=true;leave.hidden=true;clearTimeout(tipTimer);tip.style.opacity=0;
 $('#cross').hidden=false;$('#follow').textContent=tr('看噜噜');
}
leave.onclick=()=>{clearPlace();overview()};
function showPlace(i){
 place=i;clearTimeout(tipTimer);tip.style.opacity=0;
 $('#cross').hidden=true;
 $('#follow').textContent=tr(inside?'看窗外':'看噜噜');
 leave.hidden=i===5;
 leave.textContent=tr(inside?'出门':'回园');
 buildShortcuts(i);
}
function buildShortcuts(i){
 shortcuts.hidden=false;shortcuts.replaceChildren();
 for(const [label,fn] of [...Object.entries(menu[i]),['问噜噜',talk]]){
  const b=document.createElement('button');b.textContent=tr(label);b.onclick=fn;shortcuts.append(b);
 }
}
function talk(){
 const [title,fn]=Object.entries(menu[place])[0];
 info('噜噜',hints[place],title,()=>{dialog.close();fn()});
}
function framing(view){
 return clamp(2*Math.atan(view.halfWidth/((view.distance-.46)*cam.aspect))*180/PI,42,108);
}
function enter(i){
 const view=interiors[i];
 tracking=false;inside=true;lookingOut=false;turn=0;tilt=view.tilt;roomFov=framing(view);entrance=0;
 lulu.position.copy(local(i,view.x,.24+view.lift,-.603));lulu.scale.setScalar(view.scale);
 lulu.rotation.y=desks[i].rotation.y+.314;
 showPlace(i);
}
function roomView(dt){
 entrance=Math.min(1,entrance+dt*1.35);
 const t=T.MathUtils.smoothstep(entrance,0,1);
 const view=interiors[place];
 const z=lookingOut?2.65:view.distance+.24*(1-t);
 cam.position.copy(local(place,0,lookingOut?2.17:view.height,z));
 const a=desks[place].rotation.y+turn;
 focus.set(-sin(a)*cos(tilt),-sin(tilt),-cos(a)*cos(tilt)).add(cam.position);
 cam.fov=lookingOut?Math.min(roomFov,57):roomFov;cam.updateProjectionMatrix();
}
function pickItem(){
 const mascot=ray.intersectObject(lulu,true)[0];
 const hit=props.filter(o=>o.index===place).map(o=>[o,ray.intersectObject(o.p,true)[0]?.distance]).filter(a=>a[1]!=null).sort((a,b)=>a[1]-b[1])[0];
 if(mascot&&(!hit||mascot.distance<hit[1])){talk();return true}
 if(hit){menu[place][hit[0].label]();return true}
 if(place===1&&leaves.some(leaf=>ray.ray.distanceToPoint(leaf.position)<.16)){
  menu[1]['许愿']();return true;
 }
 if(inside){
  const pt=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-1.12),new V());
  if(pt){
   const v=desks[place].worldToLocal(pt);
   if(place===6&&v.x>.55&&v.x<1.25&&v.z>-.1&&v.z<.86){talk();return true}
   if(place===4&&Math.abs(v.x)<.68&&Math.abs(v.z-tableOffset-.7)<.68)menu[4]['坐下对弈']();
  }
  return true;
 }
 return false;
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&place>=0&&!document.querySelector('dialog[open]'))$('#home').click();
});
function info(title,body,action,callback){
 playArea.replaceChildren();
 $('dialog h2').textContent=tr(title);$('dialog p').textContent=tr(body);
 again.hidden=!action;again.textContent=tr(action||'');again.onclick=callback;
 if(!dialog.open)dialog.showModal();
}
$('#close').onclick=()=>dialog.close();
$('#help').onclick=()=>rally.active?info('羽球场','点击场地发球，左右移拍，拍框亮起时点击或按空格回球。手机上直接点来球。夜游时，看看场边有什么变化。'):info('游园图','点石板路散步，点建筑进屋。\n拖动环顾，滚轮或双指缩放。\n遇到喜欢的物件，点一下试试。');
let yaw=0,pitch=.59,dist=30,goalDist=30,goalPitch=.59,goalYaw=0,tracking=false,elapsed=0;

function fit(){return Math.min(64,Math.max(39,70/cam.aspect))}
function overview(){
 tracking=false;target.set(0,1,0);goalYaw=0;goalPitch=.46;goalDist=fit();
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 if(inside)roomFov=framing(interiors[place]);
 gfx.setPixelRatio(Math.min(compact?1.25:1.65,devicePixelRatio));gfx.setSize(innerWidth,innerHeight);
 if(!tracking&&target.x===0&&target.z===0)goalDist=fit();
}
resize();addEventListener('resize',resize);overview();
if(cam.aspect<1){goalDist=20;target.z=4}
dist=goalDist;pitch=goalPitch;focus.copy(target);
// A reversible path starts on the promenade and crosses the pier into the rocking cabin.
let passage=0,boarding=false,afterLanding=null,drift=0;
const berth=boat.position.clone();
function glide(dt){
 const delta=dt/2.45;
 drift=clamp(drift+(boarding&&passage===1?delta:-delta),0,1);
 const u=T.MathUtils.smoothstep(drift,0,1);
 boat.position.x=berth.x-1.48*u;boat.position.z=berth.z-.86*u;
 if(boarding&&passage===1){target.x=boat.position.x;target.z=boat.position.z}
}
const dock=sites[5][1];
const ride=$('#ride');
function board(){
 if(boarding||passage>0)return;
 tracking=false;goalYaw=0;goalPitch=.42;goalDist=12;target.set(dockX,.98,7.4);
 walk(dock,()=>{
  boarding=true;afterLanding=null;ride.hidden=false;ride.textContent=tr('上岸');
  say('进船篷坐一会儿。',1700);
 });
}
function landFirst(next){
 if(!boarding&&passage===0)return false;
 clearPlace();boarding=false;afterLanding=next;ride.hidden=true;
 goalYaw=0;goalPitch=.43;goalDist=12;tracking=false;target.set(dockX,1,7.4);
 if(!passage){afterLanding=null;next()}
 return true;
}
ride.onclick=()=>landFirst(overview);
function cabinView(){
 tracking=false;goalYaw=.118;goalPitch=.157;goalDist=clamp(10.55/cam.aspect,10.7,20);
 target.set(boat.position.x,1.48,boat.position.z);
}
function onPier(dt){
 const prior=passage;
 glide(dt);
 if(!drift)passage=clamp(passage+(boarding?1:-1)*dt/2.75,0,1);
 const step=T.MathUtils.smoothstep(passage,0,.78);
 const sit=T.MathUtils.smoothstep(passage,.78,1);
 const sway=T.MathUtils.smoothstep(step,.63,.82);
 const bob=boat.position.y+.14;
 const entry=new V(dockX,.17,dockZ);
 if(step<.69)lulu.position.lerpVectors(nodes[dock],entry,step/.69);
 else lulu.position.lerpVectors(entry,boat.localToWorld(new V(0,deck,-.26)),(step-.69)/.31);
 lulu.position.y=.05+.116*T.MathUtils.smoothstep(step,0,.13)+sway*(bob+.004)+sit*(seat-.11);
 lulu.rotation.y=(boarding?PI:0)*(1-T.MathUtils.smoothstep(passage,.61,.78))+.16*sit;
 lulu.rotation.z=boat.rotation.z*sit;
 lulu.position.x-=sin(boat.rotation.z)*(seat-.11)*sit;
 if(boarding&&prior<.68&&passage>=.68)cabinView();
 if(boarding&&prior<1&&passage===1){showPlace(5)}
 if(passage===0){
  lulu.position.copy(nodes[dock]);const callback=afterLanding;afterLanding=null;callback?.();
 }
 return sit;
}

function lookAtLulu(){
 if(boarding||passage){cabinView();return}
 tracking=true;goalDist=onPath()?6.25:cam.aspect<1?6:5;goalPitch=onPath() ? .205 : .115;goalYaw=porch.get(here)??(bridge.includes(here)?0:Math.atan2(-lulu.position.x,-lulu.position.z));if(here===0)goalYaw=0;if(!route.length)lulu.rotation.y=goalYaw;
}
function walk(n,done=null){
 gestureName='';
 route=routeTo(here,n);arrival=done;
 if(lulu.position.distanceTo(nodes[here])>.001)route.unshift(here);
 if(!route.length&&arrival){arrival=null;done()}
}
function visit(i){
 clearPlace();
 tour.value='';
 if(i===5){if(boarding)cabinView();else if(!passage)board();return}
 if(landFirst(()=>visit(i)))return;
 const [name,n,x,y,z]=sites[i];tour.value='';
 say(GardenText.zh?'去'+name+'…':'Off to the '+tr(name)+'…');tracking=true;goalPitch=.57;goalDist=12;
 walk(n,()=>{
 tracking=false;target.set(x,y,z);goalYaw=i===3?0:i===5 ? .4 :Math.atan2(-x,-z);goalPitch=i===3 ? .83 :.32;goalDist=cam.aspect<1?12:8;
 if(desks[i]){enter(i);return}
 if(i===1){target.set(x,2.36,z+2.19);goalYaw=.25;goalPitch=.17;goalDist=clamp(10/cam.aspect,13.5,17);lulu.rotation.y=goalYaw}
 if(i===3){goalDist=18.2;goalPitch=.69;goalYaw=-.34;target.x-=.77;target.z+=.65;}
 showPlace(i);
 if(i===3)playRally();
 });
}
const flowerBed=createFlowerBed({scene,box,group,wood,granite,outcrop,moss,tour,say});
function visitFlowers(){
 tour.value='';
 clearPlace();
 if(landFirst(visitFlowers))return;
 tracking=true;goalPitch=.5;goalDist=12;
 walk(4,()=>{
  tracking=false;target.set(5.89,.87,13.25);goalYaw=0;goalPitch=.31;
  goalDist=clamp(6.7/cam.aspect,8.8,16);lulu.rotation.y=.25;
  flowerBed.open();
 });
}
tour.onchange=()=>{
 if(tour.value==='flowers')visitFlowers();
 else if(tour.value!=='')visit(Number(tour.value));
};
$('#home').onclick=()=>{clearPlace();if(landFirst(overview))return;arrival=null;route=[];overview()};
$('#follow').onclick=()=>{
 if(place===3){
  if(rally.active){leaveCourt();showPlace(3);$('#follow').textContent=tr('上场')}
  else playRally();
  return;
 }
 if(!inside){lookAtLulu();return}
 const out=lookingOut=!lookingOut;
 const p=desks[place],eye=local(place,0,2.17,2.65);
 turn=out?Math.atan2(eye.x,eye.z)-p.rotation.y:0;
 tilt=out ? .18 :interiors[place].tilt;$('#follow').textContent=tr(out?'看桌上':'看窗外');
};
$('#cross').onclick=()=>{
 clearPlace();
 if(landFirst($('#cross').onclick))return;
 if(bridge.includes(here)){walk(lulu.position.x>0?48:16);tracking=true;goalDist=12;goalPitch=.53;goalYaw=0;return}
 const start=lulu.position.x>0?16:48;
 tracking=true;goalDist=12;goalPitch=.53;goalYaw=0;
 walk(start);route.push(...(start===48?bridge:bridge.slice().reverse()),start===48?16:48);
};
$('#light').onclick=()=>{
 night=!night;lastMirror=-1;
 cabinLamp.intensity=night?4.15:2.4;
 fill.color.set(night?0x89adff:0xffe3be);fill.intensity=night ? .46 :.84;
 lattice.emissiveIntensity=night?1.1:.56;silk.emissiveIntensity=night ? .53 : .24;
 mist.color.set(night?0x365082:0xffffff);
 bloom.opacity=night?2.2:1.1;
 for(const m of leafPaint.values())m.emissiveIntensity=night ? .018 : .09;
 scene.background.set(night?0x102644:0xffebca);scene.fog.color.set(night?0x162f55:0xffe4bf);
 sky.color.set(night?0x92c3ff:0xe1eeff);sky.intensity=night ? .78 : 1.38;
 sun.color.set(night?0xacccff:0xffdd99);sun.intensity=night ? .66 : 3.16;
 $('#light').textContent=tr(night?'日游':'夜游');
};
for(const [x,z] of [[-12,-9],[-13,11.2],[14,8.5],[6,-14],[0,11],[-1,-16],[-5,1],[5,-1]]){
 const light=new T.PointLight(0xffb15d,7,9,1.7);light.position.set(x,2,z);scene.add(light);
 $('#light').addEventListener('click',()=>light.intensity=night?14:7);
}
const ray=new T.Raycaster(),pointers=new Map();
let dragged=false,travel=0;
function zoom(r){if(inside){roomFov=T.MathUtils.clamp(roomFov*r,32,112);return}goalDist=T.MathUtils.clamp(goalDist*r,3.8,Math.max(45,fit()))}
canvas.onwheel=e=>{e.preventDefault();if(rally.active)return;zoom(Math.exp(e.deltaY*.001))};
canvas.onpointerdown=e=>{
 if(rally.active){
  if(e.isPrimary!==false){canvas.focus?.({preventScroll:true});rally.move(e.clientX);rally.swingAt()}
  return;
 }
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
 dragged=pointers.size>1;travel=0;
};
function pinch(){const [a,b]=pointers.values();return Math.max(1,a.distanceTo(b))}
canvas.onpointermove=e=>{
 if(rally.active){rally.move(e.clientX);return}
 const prev=pointers.get(e.pointerId);if(!prev)return;
 const dx=e.clientX-prev.x,dy=e.clientY-prev.y;
 const before=pointers.size===2?pinch():0;prev.set(e.clientX,e.clientY);
 if(before){zoom(before/pinch());return}
 travel+=Math.hypot(dx,dy);if(travel<4)return;
 dragged=true;if(inside){turn+=dx*.005;tilt=T.MathUtils.clamp(tilt-dy*.005,-.92,1.36);return}goalYaw-=dx*.007;goalPitch=T.MathUtils.clamp(goalPitch+dy*.005,.16,1.37);
};
canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);if(rally.active||dragged||pointers.size)return;
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 if(place>=0&&pickItem())return;
 if(!inside&&flowerBed.hit(ray.ray)){visitFlowers();return}
 if(ray.intersectObject(boat,true).length){visit(5);return}
 if(place===3&&ray.ray.intersectsBox(new T.Box3().setFromObject(court))){menu[3]['来一局']();return}
 if(ray.intersectObject(lulu,true).length){lookAtLulu();return}
 const roofs=Object.keys(locations).map(Number).map(i=>{
  const point=ray.ray.clone().applyMatrix4(desks[i].matrixWorld.clone().invert()).intersectBox(new T.Box3(new V(-2.5,0,-1.92),new V(2.5,i===0?7.38:4.42,1.92)),new V());
  return {i,d:point?desks[i].localToWorld(point).distanceTo(cam.position):Infinity};
 }).sort((a,b)=>a.d-b.d);
 if(isFinite(roofs[0].d)){visit(roofs[0].i);return}
 const hits=sites.map(([,n,x,y,z],i)=>({i,p:ray.ray.intersectSphere(new T.Sphere(new V(x,y,z),[2.6,2.2,2,2.5,1.9,1.22,2][i]),new V())}))
 .filter(h=>h.p).sort((a,b)=>a.p.distanceTo(cam.position)-b.p.distanceTo(cam.position));
 if(hits.length){visit(hits[0].i);return}
 let n=-1,min=1.32;
 nodes.forEach((v,i)=>{const d=ray.ray.distanceToPoint(v);if(d<min){n=i;min=d}});
 if(n>=0){clearPlace();if(landFirst(()=>walk(n)))return;walk(n);if(goalDist<15)tracking=true}
 else say('点石板路或石桥，也可以从游园图选个地方。');
};
// One-shot gestures use local joints, independent of travel direction.

let gestureName='',gestureStart=0;
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const idlePoses=['glance','tilt','stretch'];
let idleAt=0,lastIdle='';
function resetIdle(){idleAt=0}
addEventListener('visibilitychange',resetIdle);
addEventListener('pointerdown',resetIdle);
addEventListener('keydown',resetIdle);
addEventListener('wheel',resetIdle,{passive:true});
function idlePose(standing){
 if(!standing||gestureName||pointers.size||document.hidden||reducedMotion?.matches||document.querySelector('dialog[open]')){
  resetIdle();return;
 }
 if(!idleAt)idleAt=elapsed+25+Math.random()*25;
 if(elapsed<idleAt)return;
 const choices=idlePoses.filter(name=>name!==lastIdle);
 lastIdle=gestureName=choices[Math.floor(Math.random()*choices.length)];
 gestureStart=elapsed;

 resetIdle();
}
function pose(){
 const standing=!rally.active&&!inside&&!boarding&&!passage&&!route.length;

 if(!standing)gestureName='';
 idlePose(standing);
 pivot.rotation.y=0;head.rotation.y=0;
 arms.forEach(a=>a.rotation.z=0);
 if(!gestureName)return;
 const t=clamp((elapsed-gestureStart)/2.5,0,1);
 const ease=T.MathUtils.smoothstep(t,0,.28)*(1-T.MathUtils.smoothstep(t,.69,1))*.72;
 if(gestureName==='glance'){
  head.rotation.y=.45*ease*sin(t*tau);
  head.rotation.x-=.12*ease;
 }else if(gestureName==='tilt'){
  head.rotation.z+=ease*.32;head.rotation.y=-.24*ease;
 }else if(gestureName==='stretch'){
  arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*1.65*ease);
  head.rotation.x-=.28*ease;body.scale.y+=.055*ease;
 }
 if(t===1)gestureName='';
}
// The path remains at ground level. Lift the rider, not the navigation point.
const skateButton=$('#skate'),skate=group(lulu);
let fast=false;
try{fast=localStorage.getItem('garden3d.skate')==='on'}catch{}
function refreshSkate(){
 skateButton.setAttribute?.('aria-pressed',String(fast));
 skateButton.title=tr(fast?'关闭滑板，恢复步行':'开启滑板，加快移动');
}
refreshSkate();
skateButton.onclick=()=>{
 fast=!fast;refreshSkate();
 if(tracking&&!route.length&&goalDist<7&&!inside&&!boarding&&!passage)lookAtLulu();
 try{localStorage.setItem('garden3d.skate',fast?'on':'off')}catch{}
 say(fast?'滑板已开启 · 平路加速':'已切回步行',1400);
};
const deckOutline=new T.Shape();
deckOutline.moveTo(-.29,-.58);deckOutline.lineTo(-.29,.58);
deckOutline.absarc(0,.58,.29,PI,0,true);deckOutline.lineTo(.29,-.58);
deckOutline.absarc(0,-.58,.29,0,-PI,true);
const boardShape=new T.ExtrudeGeometry(deckOutline,{depth:.026,bevelThickness:.009,bevelSize:.009,bevelSegments:3});
for(const [y,c] of [[.186,0xe6ad58],[.213,0x154e50]]){
 shape(skate,boardShape,c,0,y,0).rotation.x=-PI/2;
}
for(const s of [-1,1]){
 rod(skate,navy,[-.31,.086,s*.52],[.31,.086,s*.52],.038);
 box(skate,0x765234,0,.137,s*.52,.19,.076,.12);
 for(const h of [-1,1]){
  cyl(skate,0xd66623,h*.279,.085,s*.52,.089,.104).rotation.z=PI/2;
  cyl(skate,cream,h*.335,.085,s*.52,.055,.018).rotation.z=PI/2;
  cyl(skate,navy,h*.346,.085,s*.52,.023,.013).rotation.z=PI/2;
  ball(skate,gold,.18*h,.251,.515*s,.012);
 }
 box(skate,gold,0,.25,s*.656,.469,.004,.021);
}
for(let k=-2;k<=2;k++)ball(skate,0xffcf64,k*.034,.252,.762-k*k*.01,.023,.006,.053).rotation.y=k*.33;
function onPath(){
 return fast&&!inside&&!rally.active&&!boarding&&!passage&&here<N&&(route.length===0||route[0]<N);
}
function balance(){
 const riding=onPath(),moving=riding&&route.length>0;
 const angle=riding&&!moving ? .88 : 0;
 skate.rotation.y=angle;
 skate.visible=riding;pivot.position.y=riding ? .253 :0;
 pivot.rotation.z=moving?.046*sin(elapsed*4):0;
 feet.forEach((foot,i)=>{
  const side=i?1:-1;
  foot.position.x=(riding ? .055*cos(angle)+.32*sin(angle) : .308)*side;
  foot.rotation.y=riding ? angle-1.13 : 0;
  if(riding)foot.position.z=side*(.32*cos(angle)-.055*sin(angle));
  if(moving)arms[i].rotation.z=side*(.62+.06*sin(elapsed*3));
 });
 if(moving){body.rotation.x=.086;head.rotation.x-=.08}
}
let lastShadow=-1;
function animate(){
 const dt=Math.min(.08,clock.getDelta());elapsed+=dt;waterTime.value=elapsed;
 let remaining=dt;
 while(route.length&&remaining>0){
 const doorYaw=porch.get(route[0]);
 const approaching=doorYaw!=null&&arrival&&porch.has(route.at(-1));
 if(approaching){goalYaw=doorYaw+.42;goalDist=8;goalPitch=.29}
 const speed=onPath()?9.5:approaching?1.95:3.65;
 const end=nodes[route[0]],dir=end.clone().sub(lulu.position),len=dir.length();
 if(len>.001)lulu.rotation.y=Math.atan2(dir.x,dir.z);
 if(len<=remaining*speed){
   remaining-=len/speed;
   lulu.position.copy(end);here=route.shift();
   if(!route.length){
    lulu.rotation.y=porch.get(here)??yaw;
    if(arrival){const done=arrival;arrival=null;done()}
   }
 }else{lulu.position.addScaledVector(dir,remaining*speed/len);break}
 }
 boat.position.y=-.14+.033*sin(elapsed*1.7);boat.rotation.z=.021*sin(elapsed*1.2);
 const sit=boarding||passage?onPier(dt):0;
 const stride=route.length&&!onPath()||passage>0&&passage<.75?sin(elapsed*12):0;
 body.scale.y=1-.135*sit;body.rotation.x=-.05*sit;
 feet.forEach((m,i)=>{const phase=i?stride:-stride;m.position.z=.04+phase*.146+sit*.58;m.rotation.x=-1.05*sit;m.position.y=.09+.025*sit+.1*Math.max(0,phase);arms[i].rotation.x=phase*.45-.96*sit});
 body.position.y=.012*sin(3*elapsed)+Math.abs(stride)*.047;
 head.rotation.x=inside?-.08:-Math.min(.39,Math.max(.016,pitch-.119))*Math.max(0,cos(yaw-lulu.rotation.y));
 head.rotation.z=.042*sin(elapsed*1.8);
 pose();
 balance();expression();
 
 leaves.forEach((m,i)=>{
  const u=(elapsed*.115+i*.618)%1;
  m.position.set(-4.6*sx+sin(i*27)*2.3+sin(9*u+i)*.57,6.7*(1-u),-9*sz+3*u+cos(i)*1.5);
  m.rotation.set(i+u*9,12*u,7*u);
 });
 fish.forEach((f,i)=>{
 const a=i*.71+elapsed*(.12+i*.007),r=2.5+i*.49;
 f.position.set(r*sin(a),-.235,1.04*r*cos(a));f.rotation.y=Math.atan2(cos(a),-1.04*sin(a))+.14*sin(elapsed*6+i);
 });
 gears.forEach((g,i)=>g.rotation.z+=dt*gearSpeed*[1,-1.5,1.9][i]);
 if(tracking)target.copy(lulu.position).y+=1.16+pivot.position.y;
 const k=1-Math.exp(-dt*5);
 yaw+=Math.atan2(sin(goalYaw-yaw),cos(goalYaw-yaw))*k;pitch+=(goalPitch-pitch)*k;dist+=(goalDist-dist)*k;
 focus.lerp(target,k);
 cam.position.set(dist*sin(yaw)*cos(pitch),dist*sin(pitch),dist*cos(yaw)*cos(pitch)).add(focus);
 steam.forEach((p,i)=>{
  p.visible=place===6;
  if(!p.visible)return;
  const u=(elapsed*.43+i/12)%1;
  p.position.set(-.841+.042*sin(8*u+elapsed),1.251+.35*u,.464+.024*cos(i));
  p.scale.set(.105+.072*u,.26,.14).multiplyScalar(1-u*u);
 });
 if(inside)roomView(dt);
 const phase=gears[0].rotation.z;
 winder.rotation.y=phase*1.65;
 crown.rotation.z=.035+.083*sin(phase*3);
 crown.rotation.y=-.17+.15*sin(phase*2);
 wings.forEach((w,i)=>{
  w.rotation.z=.083+.153*sin(phase*6);
  w.rotation.x=(i?-1:1)*(.13+.113*sin(phase*6));
 });
 if(rally.active)rally.frame(document.hidden||dialog.open?0:dt,elapsed);
 cam.lookAt(focus);
 if(lastShadow>=0&&!rally.active&&(!inside||lookingOut||Math.abs(turn)>.4))reflect();
 gfx.shadowMap.autoUpdate=false;
 if(elapsed-lastShadow>(route.length?1/24:1/10)){
  gfx.shadowMap.needsUpdate=true;
  lastShadow=elapsed;
 }
 flowerBed.tick();
 gfx.render(scene,cam);
 requestAnimationFrame(animate);
}
addEventListener('gardenlanguage',()=>{
 sites.forEach(([name],i)=>tour.options[i+1].textContent=tr(name));
 dress(worn);refreshSkate();
 $('#light').textContent=tr(night?'日游':'夜游');
 $('#follow').textContent=tr(place===3?(rally.active?'场边':'上场'):inside?(lookingOut?'看桌上':'看窗外'):'看噜噜');
 leave.textContent=tr(inside?'出门':'回园');
 if(place>=0&&!rally.active)buildShortcuts(place);
 clearTimeout(tipTimer);tip.style.opacity=0;
});
const clock=new T.Clock();
animate();$('#oops').hidden=true;

})();
