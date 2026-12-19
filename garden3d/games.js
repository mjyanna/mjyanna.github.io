// Positions and trajectories use the court's local coordinates.
function createRally({T,root,cam,focus,lulu,arms,feet,body,head,racket,ball,cyl,rod,ring,group,glow,halo,lantern,robe,cloth,edging,lathe,cream,wood,gold,night,reduce}){
 const tr=GardenText.t;
 const V=T.Vector3,pi=Math.PI,{sin,cos}=Math,clamp=T.MathUtils.clamp;
 const hud=document.querySelector('#rally'),score=document.querySelector('#streak'),hint=document.querySelector('#serve');
 const field=group(root),player=group(field),cpu=racket.clone();
 field.add(cpu);
 // The court outfit follows the current palette and the existing limb joints.
 const suit=group(body),kit=[suit];
 lathe(suit,cloth,0,0,0,[[0,.42],[.46,.42],[.49,.5],[.454,.81],[.421,.98],[.37,1.15],[0,1.15]],.92);
 lathe(suit,edging,0,0,0,[[.47,.442],[.484,.478]],.925);
 rod(suit,cream,[0,.465,.448],[0,.994,.392],.011);
 for(let i=-2;i<=2;i++)ball(suit,edging,.204+i*.024,.73-i*i*.008,.38-i*.014,.018,.049,.012).rotation.z=-.33*i;
 for(const [i,foot] of feet.entries()){
  const side=i?1:-1,leg=group(foot);kit.push(leg);
  lathe(leg,cloth,-side*.045,0,0,[[0,.059],[.168,.06],[.217,.42],[.188,.53],[0,.53]],1.22);
  for(const dx of [-.028,.028])rod(leg,edging,[side*.095+dx,.09,.117],[side*.115+dx,.39,.171],.012);
  ball(leg,cream,0,.032,.035,.182,.128,.239);
  ball(leg,0x37605e,0,-.041,.039,.19,.055,.246);
  rod(leg,edging,[-.086,.095,.2],[.086,.095,.2],.013);
 }
 const courtLight=new T.PointLight(0xffd99a,0,12,1.6);
 courtLight.position.set(-1,3.1,.45);field.add(courtLight);
 function sportswear(enabled){
  kit.forEach(m=>m.visible=enabled);robe.visible=!enabled;
 }
 sportswear(false);
 const strings=racket.clone();player.add(strings);
 cyl(strings,0x153740,0,-.127,0,.032,.286);
 for(let i=0;i<7;i++)cyl(strings,gold,0,-.042*i,0,.033,.006);
 strings.position.set(0,-.843,0);strings.rotation.set(0,0,0);
 player.scale.setScalar(1.17);
 const readyRing=ring(player,new T.MeshBasicMaterial({color:0xffda69}),0,0,0,.245,.022);
 readyRing.scale.y=1.2;
 const bird=group(field),white=new T.MeshBasicMaterial({color:0xfff9e3});
 ball(bird,white,0,-.056,0,.067,.078,.067);
 cyl(bird,0xe25e26,0,-.016,0,.068,.04);
 for(let i=0;i<12;i++){
  const a=i*pi/6,f=group(bird);f.rotation.y=a;
  rod(f,white,[.046,0,0],[.122,.22,0],.005);
  ball(f,white,.103,.167,0,.009,.094,.032).rotation.z=-.32;
 }
 ring(bird,cream,0,.088,0,.08,.006).rotation.x=pi/2;
 const pool=group(field),sparks=[],trail=[],lights=[];
 const goldLight=new T.MeshBasicMaterial({color:0xffdd70});
 for(let i=0;i<6;i++){
  const x=(i%2?1:-1)*3.18,z=-4.6+Math.floor(i/2)*2.34;
  cyl(field,wood,x,1.32,z,.046,3.04);
  rod(field,gold,[x,2.82,z],[x*.88,2.82,z],.032);
  const lamp=group(field,x*.88,2.19,z);
  lantern(lamp,0,0,0);
  const paper=lamp.children.find(m=>m.geometry?.type==='SphereGeometry');
  lights.push({lamp,paper,lit:paper.material});
 }
 // Water lilies in small basins beside the posts open as the rally grows.
 const lilies=[];
 for(const side of [-1,1]){
  const pot=group(field,side*3.36,0,-1.49);
  lathe(pot,0x245652,0,0,0,[[.23,-.15],[.43,.12],[.45,.36],[.42,.39]]);
  cyl(pot,0x376f77,0,.362,0,.42,.025);
  ring(pot,gold,0,.376,0,.435,.013).rotation.x=pi/2;
  for(let j=0;j<4;j++){
   const a=j*pi/2;
   ball(pot,0x4d8956,.22*sin(a),.39,.22*cos(a),.155,.021,.145);
  }
  const petals=[];
  for(let j=0;j<12;j++){
   const stem=group(pot,0,.415,0);stem.rotation.y=j*pi/6;
   const petal=group(stem,.034,0,0);
   ball(petal,j%2?0xff92a2:0xffcad3,0,.126,0,.05,.162,.072);
   petals.push(petal);
  }
  ball(pot,goldLight,0,.51,0,.085);glow(pot,0,.6,0,1.13);
  lilies.push({pot,petals});
 }
 const dim=new T.MeshStandardMaterial({color:0xc3592c});
 for(let i=0;i<32;i++){
  const mote=group(pool);ball(mote,goldLight,0,0,0,.015);glow(mote,0,0,0,.42);sparks.push(mote);
 }
 for(let i=0;i<12;i++)trail.push(ball(field,goldLight,0,0,0,.027-i*.0018));
 const shadow=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x182731,opacity:.96});
 const mark=ball(field,shadow,0,.215,0,.29,.01,.32);
 let active=false,phase='ready',time=0,count=0,high=0,aim=0,swing=0,drive=0,run=0,reach=0,leap=0;
 let queued=false;
 let duration=1,arc=1,direction=1,keys=0;
 const from=new V(),to=new V(),pos=bird.position,up=new V(0,1,0);
 const contactZ=3.55,eyeZ=7.14,hitY=1.62;
 const span=()=>Math.min(4.4,Math.max(1.27,cam.aspect*1.68));
 const ground=new V(),hand=new V();
 try{high=Number(localStorage.getItem('garden3d.rally'))||0}catch{}
 function record(){
  if(count>high){high=count;try{localStorage.setItem('garden3d.rally',high)}catch{}}
  updateHud();
 }
 function updateHud(){
  score.textContent=GardenText.zh?'连击 '+count+'　·　最佳 '+high:'Rally '+count+' · Best '+high;
  if(phase==='ready')hint.textContent=tr('点一下，让噜噜发球');
  else if(phase==='over')hint.textContent=count?(GardenText.zh?'接了 '+count+' 拍，再来一局？':'Rally of '+count+'! Tap to play again.'):tr('差一点！点一下再来');
  else hint.textContent=count?'':tr(innerWidth<780?'球拍亮起时，点来球':'左右移拍，亮起时点击或按空格');
 }
 function reset(){
  phase='ready';queued=false;time=count=swing=drive=run=reach=leap=keys=0;aim=.52;
  record();
  trail.forEach(m=>m.visible=false);
 }
 function start(){
  sportswear(true);active=field.visible=true;hud.hidden=false;
  lulu.scale.setScalar(1.18);lulu.rotation.y=root.rotation.y;
  reset();
 }
 function stop(){
  if(!active)return;
  sportswear(false);courtLight.intensity=0;active=field.visible=false;hud.hidden=true;keys=0;
  cam.fov=40;cam.updateProjectionMatrix();
 }
 field.visible=false;
 function fly(next,target,seconds,rise){
  phase=next;time=0;from.copy(pos);to.copy(target);duration=seconds;arc=rise;
 }
 function serve(){
  const smash=count>0&&count%4===0;
  const x=count===0?0:direction*(.24+Math.random()*.55)*Math.min(span(),2.08);
  direction*=-1;
  drive=.38;
  fly('in',new V(x,hitY,contactZ),smash?1.24:Math.max(1.42,2-count*.065),smash?.48:1.18);
  updateHud();
 }
 function move(x){
  aim=clamp((x/innerWidth*2-1)*span(),-2.34,2.34);
 }
 function swingAt(){
  if(!active)return;
  if(phase==='ready'||phase==='over'){
   reset();aim=0;serve();return;
  }
  if(swing>.19||queued)return;
  if(phase==='in'&&time/duration>=.76&&aligned()){
   queued=true;
   return;
  }
  swing=.32;
 }
 function aligned(){
  // Match the visible shuttle as it approaches the near baseline.
  const projected=pos.x*3.72/Math.max(1,eyeZ-pos.z);
  return Math.abs(aim-projected)<.64||Math.abs(aim-to.x)<.59;
 }
 function returnShot(){
  queued=false;swing=.23;aim=to.x;pos.copy(to);
  count++;record();hint.textContent='';
  const targetX=count%2?-.35-Math.random()*1.34:.24+Math.random()*.67;
  reach=targetX+1.15;leap=count%4===0?.57:0;
  fly('out',new V(targetX,1.93+leap,-2.64),1.24,1.38);
 }
 function frame(dt,now){
  const w=span();
  const fov=2*Math.atan(w/(3.72*cam.aspect))*180/pi;
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  cam.position.set(0,2.73,eyeZ).applyMatrix4(root.matrixWorld);
  focus.set(0,1.43,0).applyMatrix4(root.matrixWorld);
  aim=clamp(aim+keys*dt*3,-Math.min(2.34,w*.92),Math.min(2.34,w*.92));
  if(queued&&time>=duration*.96)returnShot();
  time+=dt;swing=Math.max(0,swing-dt);drive=Math.max(0,drive-dt);
  const outgoing=phase==='out',flying=outgoing||phase==='in';
  const t=time/duration;
  const jump=outgoing?leap*T.MathUtils.smoothstep(t,.57,1):leap*T.MathUtils.smoothstep(drive,0,.38);
  const prev=run;
  run+=clamp((reach-run),-dt*4,dt*4);
  const stride=Math.abs(run-prev)>.001?sin(now*16):0;
  const side=-1;
  lulu.position.set(run,.206+jump,-3.13).applyMatrix4(root.matrixWorld);
  body.position.y+=Math.abs(stride)*.05;
  feet.forEach((f,i)=>f.position.z+=stride*(i?-.21:.21));
  head.rotation.x=-.06-(flying ? .2*sin(pi*Math.min(1,t)) : 0);
  const miss=phase==='over'?Math.max(0,sin(Math.min(1,time/1.7)*pi)):0;
  head.rotation.z+=miss*.22;
  const index=0;
  arms[index].rotation.z=side*(.92+.42*jump);
  arms[index].rotation.x=-.69;
  arms[1-index].rotation.z=-side*(miss*(2.07+.16*sin(now*15))+.13);
  arms[1-index].rotation.x=-.5*miss;
  lulu.updateMatrixWorld(true);
  arms[index].userData.sleeve.children[2].getWorldPosition(hand);
  cpu.position.copy(field.worldToLocal(hand));
  cpu.rotation.set(.27+sin(pi*drive/.38)*.95,0,-side*.32);
  const stroke=sin(swing/.32*pi);
  player.position.set(aim,hitY-.21+.24*stroke,contactZ-.32*stroke);
  player.rotation.set(-.18+stroke*.63,.16-stroke*.56,.45-.76*stroke);
  readyRing.visible=phase==='in'&&t>=.76&&(queued||aligned());
  if(flying){
   pos.lerpVectors(from,to,t);pos.y+=4*arc*t*(1-t);
   bird.quaternion.setFromUnitVectors(up,ground.subVectors(from,to).setY(from.y-to.y-4*arc*(1-2*t)).normalize());
   if(outgoing&&t>=1){pos.copy(to);serve()}
   else if(!outgoing&&t>=1.14){
    phase='over';time=0;updateHud();
   }
  }else if(phase==='ready'){pos.copy(cpu.position);pos.x-=.67;pos.y+=.69;pos.z+=.53;bird.rotation.set(0,0,.26)}
  else pos.y=Math.max(.31,pos.y-dt*4);
  mark.position.set(pos.x,.213,pos.z);
  const lit=night();
  courtLight.intensity=lit?12+Math.min(6,count):1;
  for(let i=trail.length-1;i>=0;i--){
   trail[i].visible=lit&&flying&&!reduce()&&time>.016*i;
   trail[i].position.copy(i?trail[i-1].position:pos);
  }
  lights.forEach(({lamp,paper,lit:on},i)=>{
   const bright=lit&&count>i;
   paper.material=bright?on:dim;lamp.children[0].visible=bright;
   lamp.rotation.z=reduce()?0:.04*sin(now*1.6+i);
  });
  lilies.forEach(({pot,petals},i)=>{
   const open=lit&&count>=3+i;
   pot.children.at(-1).visible=open;
   petals.forEach((m,j)=>m.rotation.z+=((open?-.89-(j%2)*.38:-.16)-m.rotation.z)*Math.min(1,dt*4));
  });
  pool.visible=lit&&count>=2&&!reduce();
  if(pool.visible)sparks.forEach((m,i)=>{
   m.visible=i<count*5;
   m.position.set((i%2?1:-1)*(2.35+.74*sin(i+now*.52)),1.58+sin(i*7+now*.65),-4+i%6);
   m.scale.setScalar(.82+.35*sin(now*2+i));
  });
 }
 addEventListener('gardenlanguage',updateHud);
 addEventListener('keydown',e=>{
  if(!active||e.target?.matches?.('select,button')||document.querySelector('dialog[open]'))return;
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)swingAt()}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();keys=e.code==='ArrowLeft'?-1:1}
 });
 addEventListener('keyup',e=>{if(e.code.startsWith('Arrow'))keys=0});
 addEventListener('blur',()=>keys=0);
 return {start,stop,move,swingAt,frame,get active(){return active},get mood(){return phase==='over'?'miss':phase==='out'?'think':'happy'}};
}
