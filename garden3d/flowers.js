// A lakeside bed. Only a bounded sample is rendered, with the visitor's bloom in front.
function createFlowerBed({scene,box,group,wood,granite,outcrop,moss,tour,say}) {
 const T=THREE, service=window.flowerService;
 const root=group(scene,5.96,0,13.85);
 const text=(en,zh)=>GardenText.zh?zh:en;
 const option=new Option('','flowers');
 tour.add(option);
 const panel=document.querySelector('#flowers');
 const heading=panel.querySelector('h2'), message=panel.querySelector('p'), choices=panel.querySelector('div');
 const kinds=[
  ['Sunflower','向日葵',0xffbc19,17,0x75361c],
  ['Tulip','郁金香',0xf65661,7,0xffcf47],
  ['Daisy','雏菊',0xfff8e7,12,0xffad14],
  ['Cosmos','波斯菊',0xd68cff,8,0xffc533],
  ['Sakura','樱花',0xffadbe,5,0xe65765]
 ];
 let state=null, pending=false, failed=false, growth=null;
 const sign=document.createElement('canvas');
 sign.width=768;sign.height=256;
 const ink=sign.getContext('2d'),map=new T.CanvasTexture(sign);
 map.colorSpace=T.SRGBColorSpace;
 const board=group(root,1.27,1.23,-.88);
 box(board,wood,0,-.68,-.12,.088,1.25,.085);
 box(board,wood,0,0,0,1.61,.56,.075);
 const label=new T.Mesh(new T.PlaneGeometry(1.55,.51),new T.MeshBasicMaterial({map}));
 label.position.z=.04;board.add(label);
 board.rotation.x=-.17;
 function paint(){
  option.textContent=text('Flower Garden','访客花圃');
  ink.fillStyle='#254a40';ink.fillRect(0,0,768,256);
  ink.strokeStyle='#dcb576';ink.lineWidth=5;ink.strokeRect(12,12,744,232);
  ink.textAlign='center';ink.fillStyle='#fff4cf';ink.font='bold 78px Georgia, serif';
  ink.fillText(option.textContent,384,109);
  ink.fillStyle='#ffda92';ink.font='56px Georgia, serif';
  ink.fillText(text('Leave a flower','留一朵花'),384,199);
  map.needsUpdate=true;
 }
 paint();window.addEventListener('gardenlanguage',paint);
 // Beds follow the bank. A low stone edge leaves gaps for trailing foliage.
 const {sin,cos,PI}=Math, tau=2*PI;
 let seed=714;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function batch(geometry,material,n){
  const m=new T.InstancedMesh(geometry,material,n);
  m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);return m;
 }
 const transform=new T.Object3D();
 function place(m,x,y,z,w,h,d,angle=0,tilt=0){
  transform.position.set(x,y,z);transform.rotation.set(tilt,angle,0,'YXZ');
  transform.scale.set(w,h,d);transform.updateMatrix();m.setMatrixAt(m.count++,transform.matrix);
 }
 const edge=batch(outcrop,granite,46);
 for(let i=0;i<46;i++){
  const a=i*tau/46,r=.97+.042*sin(5*a);
  place(edge,2.1*r*cos(a),-.19+.105*random(),1.21*r*sin(a),.17+.13*random(),.11+.17*random(),.14+.11*random(),-a,random());
 }
 const soil=batch(new T.SphereGeometry(1,32,12),moss,1);
 place(soil,0,-.27,0,2.22,.35,1.32);
 // Build reusable curved surfaces. Local +Y is the pollen axis of each head.
 const satin=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.82});
 function model(kind){
  const positions=[],colors=[],indices=[];
  function surface(rows,cols,point){
   const start=positions.length/3;
   for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const [x,y,z,c]=point(j/rows,k/cols);
    positions.push(x,y,z);colors.push(c.r,c.g,c.b);
    if(j&&k){
     const i=start+j*(cols+1)+k;
     indices.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1);
    }
   }
  }
  const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
  const grass=kind<0,wild=kind===5;
  const lean=grass?0:wild?.09:.064;
  const stem=t=>lean*sin(t*PI*.77);
  if(!grass)surface(8,7,(t,u)=>{
   const r=(1-.45*t)*(wild?.012:.018);
   return [stem(t)+r*cos(u*tau),t,r*sin(u*tau),tint(0x34551b,0x8caa3e,t)];
  });
  for(let j=0;j<(grass?11:5);j++){
   const a=2.4*j,base=grass?0:.11+j*.137;
   const size=grass?.46+.49*random():.39-base*.22;
   const width=grass?.045+.045*random():kind===0?.093:.06;
   surface(7,4,(t,u)=>{
    const q=2*u-1,span=width*Math.pow(sin(PI*t),.82),d=q*span;
    const r=size*t*(grass?.74:.94);
    const y=base+size*(1.3*t-(grass?.55+.7*sin(j*8)**2:.97)*t*t)+span*.32*Math.abs(q);
    const color=tint(grass?0x1d482c:0x285830,[0x91b83b,0x6fa041,0xabc854,0x669749][j%4],t);
    return [stem(base)+r*cos(a)-d*sin(a),y,r*sin(a)+d*cos(a),color.multiplyScalar(q===0?1.24:.92)];
   });
  }
  if(!grass){
   const tulip=kind===1,cherry=kind===4,sun=kind===0;
   const tilt=tulip?.24:wild?.67:1.1;
   function head(x,y,z,c){return [stem(1)+x,1+y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt),c]}
   const [,,color,n,heart]=wild?['','',0xfff4dd,6,0xffb425]:kinds[kind];
   const inner=[0xe46b08,0x99102f,0xffcf77,0x9b246c,0xd95475,0xffc274][kind];
   const outer=[0xffdf43,0xff9c88,0xfffefa,0xf5b2ea,0xffeee6,0xfffefa][kind];
   const layers=sun||kind===2||cherry?2:1;
   for(let layer=0;layer<layers;layer++)for(let j=0;j<n;j++){
    const a=tau*(j+.49*layer)/n;
    const length=(1-.19*layer)*(1+.055*sin(17*j));
    surface(wild?4:9,wild?3:6,(t,u)=>{
     const q=2*u-1;
     const width=[.048,.117,.035,.107,.135,.079][kind];
     const flare=Math.pow(Math.max(0,sin(PI*t)),sun?.87:.49);
     const d=q*width*flare*length;
     let r=(sun?.065:.016)+length*t*(sun?.232:.22);
     let y=.014*layer+.05*sin(PI*t)+.028*q*q*flare+.019*t*sin(4*j)-.026*t*t;
     if(cherry||kind===3)r-=.032*t**5*Math.cos(q*PI*2)**8*(cherry?Math.exp(-14*q*q):.52);
     if(tulip){
      r=.03+.091*sin(2.27*t)+.022*(j%2)*t-.032*q*q*flare;
      y=.305*t+.023*sin(j)*t;
     }
     const c=t<.48?tint(inner,color,t/.48):tint(color,outer,(t-.48)/.52);
     return head(r*cos(a)-d*sin(a),y,r*sin(a)+d*cos(a),c.multiplyScalar(1+.057*cos(q*13)+.05*sin(j)));
    });
   }
   const radius=sun?.111:cherry?.034:.055;
   function bead(x,y,z,r,c){
    surface(4,7,(v,u)=>head(x+r*sin(PI*v)*cos(tau*u),y+r*cos(PI*v)*.65,z+r*sin(PI*v)*sin(tau*u),new T.Color(c)));
   }
   bead(0,.026,0,radius,heart);
   if(!wild&&!tulip)for(let j=0;j<(sun?57:16);j++){
    const a=j*2.4,f=Math.sqrt((j+.5)/(sun?57:16)),r=radius*f*(cherry?2.1:1);
    const x=r*cos(a),z=r*sin(a),y=.033+radius*.65*Math.sqrt(1-f*f)+(cherry?.06:0);
    if(cherry)surface(1,3,(t,u)=>head(x*t+.003*cos(tau*u),y*t,z*t+.003*sin(tau*u),new T.Color(0xffd7aa)));
    bead(x,y,z,sun?.011:.008,sun?(f>.82?0xffac19:j%2?0x682809:0xa04b11):0xffd746);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
 }
 const foliage=batch(model(-1),satin,160);
 const meadow=batch(model(5),satin,86);
 for(let i=0;i<160;i++){
  const a=i*2.4,r=Math.sqrt(random()),x=2.14*r*cos(a),z=1.22*r*sin(a);
  const s=.23+random()*.32;
  place(foliage,x,.045-.24*r*r,z,s,s,s,random()*tau);
 }
 for(let i=0;i<86;i++){
  const a=i*2.4,r=.56+random()*.43,x=2*r*cos(a),z=1.08*r*sin(a);
  const s=.26+.28*random()+.1*(1-z);
  place(meadow,x,.04-.2*r*r,z,s*.74,s,s*.74,random()*tau);
  meadow.setColorAt(i,new T.Color([0xfff9db,0xffb3bb,0xffd856,0xfff6f7][i%4]));
 }
 const models=kinds.map((_,i)=>model(i));
 const others=models.map(g=>batch(g,satin,39));
 const own=new T.Mesh(models[0],satin);
 own.visible=false;own.castShadow=own.receiveShadow=true;own.position.set(-.05,.035,.62);root.add(own);
 function draw(data,grow=false){
  state=data;
  for(const mesh of others)mesh.count=0;
  data.others.forEach(({id,kind},i)=>{
   const a=i*2.4,r=Math.sqrt((i+.6)/39),x=1.92*r*cos(a);
   let z=.94*r*sin(a);
   if(Math.hypot(x,z-.62)<.47)z-=.55;
   const s=.75-.21*z+.11*sin(id*7);
   place(others[kind],x,.04-.17*r*r,z,s,s,s,.57*sin(id),.16*cos(id));
  });
  for(const mesh of others)mesh.instanceMatrix.needsUpdate=true;
  own.visible=!!data.mine;
  if(data.mine)own.geometry=models[data.mine.kind];
  paint();
  if(grow){
   growth=matchMedia('(prefers-reduced-motion: reduce)').matches?null:performance.now();
   say(text('Your '+kinds[data.mine.kind][0].toLowerCase()+' is blooming!','你的'+kinds[data.mine.kind][1]+'开花啦！'));
  }
 }
 function tick(){
  if(growth===null)return;
  const t=Math.min(1,(performance.now()-growth)/1600);
  own.scale.setScalar(.01+.99*t*t*(3-2*t));
  if(t===1)growth=null;
 }
 function flowerIcon(i){
  const icon=document.createElement('canvas');icon.width=icon.height=96;
  icon.setAttribute('aria-hidden','true');
  const ctx=icon.getContext('2d');ctx.translate(48,48);
  const [,,color,n,heart]=kinds[i];
  const path=new Path2D([
   'M0 0Q-14 -23 0 -47Q14 -23 0 0',
   'M0 34Q-24 16 0 -37Q24 16 0 34',
   'M0 0C-20 -53 20 -53 0 0',
   'M0 0Q-27 -29 -11 -43L0 -40L11 -43Q27 -29 0 0',
   'M0 0C-33 -19 -23 -57 0 -38C23 -57 33 -19 0 0'
  ][i]);
  const gradient=ctx.createLinearGradient(0,5,0,-48);
  gradient.addColorStop(0,['#c86a14','#b72243','#d6af5a','#a33666','#de6381'][i]);
  gradient.addColorStop(.62,'#'+color.toString(16));gradient.addColorStop(1,'#fff6cd');
  ctx.strokeStyle='rgba(115,68,21,.32)';ctx.lineWidth=1.3;
  for(let j=0;j<(i===1?3:n);j++){
   ctx.save();ctx.rotate(i===1?(j-1)*.48:j*tau/n);
   ctx.fillStyle=gradient;ctx.fill(path);ctx.stroke(path);ctx.restore();
  }
  if(i!==1){
   ctx.fillStyle='#'+heart.toString(16);ctx.beginPath();ctx.arc(0,0,i===0?17:10,0,tau);ctx.fill();
   ctx.fillStyle='#ffe190';
   for(let j=0;j<10;j++){ctx.beginPath();ctx.arc(7*cos(j*tau/10),7*sin(j*tau/10),1.4,0,tau);ctx.fill()}
  }
  return icon;
 }
 function button(title,fn){
  const b=document.createElement('button');b.textContent=title;b.onclick=fn;choices.append(b);return b;
 }
 function render(){
  choices.replaceChildren();
  heading.textContent=option.textContent;
  if(pending)message.textContent=text('Tending the garden…','正在照料花圃…');
  else if(failed){
   message.textContent=!service?.storage?text('Enable site storage to plant.','请允许网站存储后再种花。'):text('Couldn’t reach the garden.','暂时连不上花圃。');
   button(text('Retry','重试'),()=>sync());
  }else if(state?.mine){
   const [en,zh]=kinds[state.mine.kind];
   if(!service.live)button(text('Try another flower','重新试玩'),()=>{service.reset();sync()});
   message.textContent=text('Your '+en.toLowerCase()+' is here, in the front row.','前排正中的'+zh+'就是你种的。');
  }else{
   message.textContent=text('Lulu saved you a seed. What shall we grow?','噜噜给你留了一颗种子。想种什么花？');
   kinds.forEach(([en,zh],i)=>{
    const b=button(text(en,zh),()=>sync(i));
    b.prepend(flowerIcon(i));
   });
  }
  panel.querySelector('small').textContent=service?.live?text('One flower per browser','每个浏览器可种一朵'):text('Preview · saved on this device only','试玩版 · 仅保存在本机');
  panel.querySelector('button').ariaLabel=text('Close','关闭');
 }
 async function sync(kind){
  if(pending)return;
  pending=true;failed=false;if(panel.open)render();
  try{
   const planting=kind!==undefined;
   const data=await service.request(planting?'/plant':'/garden',{kind});
   draw(data,planting);
   if(planting)panel.close();
  }catch{failed=true}
  finally{pending=false;if(panel.open)render()}
 }
 function open(){render();panel.showModal();sync()}
 panel.querySelector('button').onclick=()=>panel.close();
 sync();
 const bounds=new T.Box3(new T.Vector3(3.98,-.2,12.76),new T.Vector3(7.99,1.3,14.93));
 return {open,tick,hit:ray=>ray.intersectsBox(bounds)};
}
