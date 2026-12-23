import {beachArt} from './beach-craft.js?fronds=2';
import {sites,boards} from './beach-plan.js';
import {buildBeachCommercial} from './beach-commercial.js';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*clamp(t);
export function buildBeach(T,t){
 const updates=[],a=beachArt(T,fn=>updates.push(fn)),{h,m,get,tex}=a,G=t.group,L=t.totalLength;
 let seed=88;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,PI,hypot,abs}=Math,level=-2.4;
 const rows=t.samples.filter((_,i)=>i%4===0);
 function ground(x,z){
 let r,min=Infinity;for(const b of rows){const dx=x-b.pos.x,dz=z-b.pos.z,d=dx*dx+dz*dz;if(d<min){min=d;r=b}}
 const d=Math.sqrt(min),side=(x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z>0?1:-1;
 const lateral=((x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z)/Math.cos(r.bank);
 let y=r.pos.y+Math.max(-13.65,Math.min(13.65,lateral))*Math.tan(r.bank)-.42-1.15*clamp((16-d)/4);
 y=mix(y,-.9,(d-(side>0?90:58))/58);
 const inlet=hypot((x+240)/132,(z-544)/136);
 const lagoon=Math.min(inlet,hypot((x+365)/244,(z-303)/272));
 if(d>24)y=mix(y,-6,(1.04-lagoon)*18);
 if(side<0&&z>478&&x>-245&&d>25&&d<180)y=mix(y,-6,clamp((d-25)/11)*clamp((z-478)/26)*clamp((x+245)/34));
 y=mix(y,-8,(-z-905-9*sin(x*.024))/18);return mix(y,-8,(-x-818-7*sin(z*.023))/36)
 }
 t.groundAt=ground;
 function at(f,k){
 const r=t.sampleAt((1+f)%1*L),dir=Math.atan2(r.right.x,r.right.z),x=r.pos.x+sin(dir)*k,z=r.pos.z+cos(dir)*k;
 return {x,z,y:ground(x,z),yaw:dir+(k>0?PI:0),f,k}
 }
 function geometry(pos,uv,ix,norm){
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);
 if(norm)geo.setAttribute('normal',new T.Attribute(norm,3));else geo.computeVertexNormals();return geo
 }
 function patch(pos,uv,ix,mat){const obj=h.mesh(G,geometry(pos,uv,ix),mat);obj.castShadow=false;return obj}
 const sand=new T.Lit({map:tex('sand'),color:0xffefcd,vertexColors:true}),ocean=tex('water');
 const water=new T.Phong({map:ocean,color:0x69ecff,specular:0x67d9f8,shininess:48,bumpMap:ocean,bumpScale:.31,emissive:0x005566,emissiveIntensity:.42});
 for(let X=-900;X<540;X+=180)for(let Z=-1260;Z<1260;Z+=180){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<=45;j++)for(let i=0;i<=45;i++){const x=X+4*i,z=Z+4*j,n=pos.length/3;pos.push(x,ground(x,z),z);uv.push(x/16,z/16);
 if(i*j)ix.push(n-47,n-1,n,n-47,n,n-46)}
 const tile=patch(pos,uv,ix,sand),colors=[];
 for(let i=0;i<pos.length;i+=3){
 const x=pos[i],z=pos[i+2],u=abs(x+367)/342,v=abs(z)/783;
 const inside=clamp(16*(1-u**2.6-v**3.2));
 const turf=inside*clamp(.88+.19*sin(x*.049+sin(z*.016))+.13*cos(z*.073)+.08*cos(x*.34+z*.46));
 colors.push(1-turf*.84,1-turf*.34,1-turf*.91)
 }
 tile.geometry.setAttribute('color',new T.Attribute(colors,3))}
 function sea(x,z,w,d,mat,y=level){
 const b=h.mesh(G,new T.Plane(w,d),mat,x,y,z);b.rotation.x=-PI/2;b.castShadow=false;return b}
 ocean.repeat.set(110,110);sea(-700,0,3200,3200,water);
 const deep=new T.Phong({color:0x008bc9,shininess:75,specular:0x98caff,transparent:true,opacity:.54});
 sea(-1450,0,1040,2800,deep,level+.07);
 const foam=new T.Lit({color:0xf0ffff,transparent:true,opacity:.68});
 for(let k=0;k<3;k++){
 const pos=[],uv=[],ix=[];
 for(let i=0;i<=700;i++){const z=i*3-1050,x=-831-7*sin(z*.023)-k*23+1.7*cos(z*.095+k),n=i*2;
 pos.push(x,level+.14,z,x-1-.9*sin(z*.21),level+.14,z);uv.push(0,i,1,i);
 if(i)ix.push(n-2,n-1,n,n-1,n+1,n)}
 const strip=patch(pos,uv,ix,foam);updates.push(time=>strip.position.x=sin(time*.7+k)*4)}
 updates.push(time=>ocean.offset.set(.014*time,.006*time));
 const sky=tex('sky');sky.repeat.set(2,1.35);sky.offset.y=-.208;sky.wrapT=1001;
 const dome=h.mesh(G,new T.Sphere(1280,96,48,0,PI*2,0,PI*.63),new T.Basic({map:sky,side:T.back,depthWrite:false,fog:false}));
 dome.castShadow=dome.receiveShadow=dome.frustumCulled=false;dome.renderOrder=105;
 dome.onBeforeRender=(_r,_s,c)=>{dome.position.copy(c.position);dome.updateMatrixWorld(true)};
 // Consolidate each static model by material before instancing it across the site.
 const prototypes=new Map(),batches=new Map(),counts={};
 function parts(model){
 if(prototypes.has(model))return prototypes.get(model);
 const byMat=new Map();model.updateMatrixWorld(true);
 model.traverse(b=>{
 if(!b.isMesh)return;
 const mat=b.material,src=b.geometry.clone().applyMatrix4(b.matrixWorld),{position:v,normal:n,uv:u}=src.attributes;
 if(!byMat.has(mat))byMat.set(mat,{pos:[],norm:[],uv:[],ix:[]});
 const out=byMat.get(mat),base=out.pos.length/3;
 for(let i=0;i<v.count;i++){out.pos.push(v.getX(i),v.getY(i),v.getZ(i));out.norm.push(n.getX(i),n.getY(i),n.getZ(i));out.uv.push(u?.getX(i)||0,u?.getY(i)||0)}
 for(let i=0;i<(src.index?.count??v.count);i++)out.ix.push(base+(src.index?src.index.getX(i):i));src.dispose()});
 const list=Array.from(byMat,([mat,b])=>[geometry(b.pos,b.uv,b.ix,b.norm),mat]);prototypes.set(model,list);return list
 }
 const palms=[];function place(id,p,n=0,scale=1){
 const model=typeof id==='string'?get(id,n):id;const name=typeof id==='string'?id:id.name;
 counts[name]=(counts[name]||0)+1;
 if(name==='palm'&&Math.abs(p.k)<27)palms.push(p);
 const node=new T.Node();node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw+(name==='palm'?Math.sin(p.x*.48+p.z*.37)*1.65:0);node.scale.setScalar(scale);node.updateMatrix();
 const size=name==='palm'||name==='flowers'?240:550,key=[model.id,Math.floor(p.x/size),Math.floor(p.z/size)].join();
 if(!batches.has(key))batches.set(key,{model,list:[],name});batches.get(key).list.push(node.matrix)
 }
 function point(x,z,yaw=0,y=ground(x,z)){return {x,y,z,yaw}}
 function stripe(k,width,mat,from=0,to=1){
 const pos=[],uv=[],ix=[],N=Math.ceil((to-from)*800);
 for(let i=0;i<=N;i++){
 for(const dx of [-width/2,width/2]){const p=at(from+(to-from)*i/N,k+dx);pos.push(p.x,p.y+.11,p.z);uv.push(dx/4,i)}
 const n=i*2;if(i)ix.push(n-2,n-1,n,n-1,n+1,n)}
 mat.side=T.double;patch(pos,uv,ix,mat)}
 const pave=new T.Lit({color:0xe3bb92}),lane=new T.Lit({color:0x526372});
 for(const s of [-1,1]){stripe(s*21,9,pave);stripe(s*76,10,lane,0,s===-1?.738:1);stripe(s*70,2.3,pave,0,s===-1?.738:1);if(s===-1){stripe(-76,10,lane,.876);stripe(-70,2.3,pave,.876);stripe(-53,10,lane,0,.738);stripe(-53,10,lane,.876)}}
 const hedge=h.group();hedge.name='flowers';
 const foliage=new T.Basic({map:tex('garden'),side:T.double,alphaTest:.4});
 for(const k of [-.55,.55])h.face(hedge,8.6,2.85,0,1.32,k,foliage);
 const sight=(f,s)=>boards.some(([b,k])=>s===k&&((b-f+1.01)%1)<.032);
 const stand=(f,s)=>s===1&&(f<.038||f>.966);
 for(let i=0;i<520;i++)for(const s of [-1,1]){
 const f=i/520;if(stand(f,s))continue;
 if(i%13!==0&&!(s<0&&(f>.797&&f<.85||f>.208&&f<.246)))place(hedge,at(f,s*17.6),0,(s===1&&f>.4&&f<.56?.56:1)+rand()*.17);
 if((i%3===0||(s===1&&i%3===2&&(f>.17&&f<.27||f>.76&&f<.86)))&&!(s===-1&&f>.76&&f<.85&&i%2===0)&&!(s===1&&f>.411&&f<.557&&i%2===0)&&!sight(f,s)&&!(s===1&&abs(f-.052)<.014)){
 if(s>0&&(f>.218&&f<.235||f>.607&&f<.627||f>.808&&f<.831))continue;if(s<0&&(f>.803&&f<.842||f>.208&&f<.244))continue;const p=at(f,s*(19+rand()*2));p.yaw+=s*.89+rand()*.28;p.y-=.45;place('palm',p,i%2,.71+rand()*.55)}
 }


 const sitesBuilt=[];
 function venue(id,f,k,n=0,yaw=0,scale=1){
 const p=at(f,k);
 if(k<0&&f>.20&&f<.26)p.y+=2.7;
 if(k>0&&id==="motel")p.y+=2.1;
 if(p.y<level&&id!=='blimp')return;
 p.yaw+=yaw;sitesBuilt.push({id,...p});
 if(id==='blimp'||id==='patrol'){const b=get(id);b.position.set(p.x,id==='blimp'?21:p.y,p.z);b.rotation.y=p.yaw;G.add(b)}
 else place(id,p,n,scale);
 if(!['blimp','bird'].includes(id)){
 const w=({palace:73,hotel:44,store:32,garage:45,motel:40,taffy:26,pier:53,patrol:14})[id]*scale;
 const b=h.box(G,w,4,({palace:44,hotel:31,garage:24,motel:18,pier:28})[id]||16,p.x,p.y-2.03,p.z,m.sand);b.rotation.y=p.yaw}
 }
 venue('bird',.052,38,0,1.06,1.12);venue('blimp',.477,102,0,1.31);venue('patrol',.445,51);
 venue('palace',.354,57);venue('palace',.838,57);venue('motel',.225,42,0,.69,1.28);venue('hotel',.28,54,2,.42,.8);venue('motel',.638,47,0,.55,1.11);venue('motel',.82,41,0,.78,1.28);venue('pier',.533,56);venue('pier',.932,44);venue('pier',.858,-43);
 for(const [f,s,n] of [[.223,-1,1],[.234,-1,0],[.244,-1,1],[.274,-1,1],[.701,1,0],[.046,-1,0],[.657,1,1]])venue('taffy',f,s*43,n,f>.22&&f<.25?-.71:0);
 for(const [f,n] of [[.085,0],[.114,2],[.14,1],[.166,0],[.79,1],[.299,0],[.326,1],[.377,0],[.664,0],[.686,1],[.734,2],[.771,0],[.873,1],[.893,0],[.957,2]])venue('hotel',f,49,n,.17,1.14);
 for(const f of [.069,.099,.128,.153,.182,.25,.28,.31,.393,.406,.568,.672,.716,.754,.854,.91])venue('store',f,48);
 for(const f of [.008,.063,.088,.145,.172,.295,.361,.395,.426,.463,.536,.574,.648,.711,.846,.881,.944,.978]){
 if(!sight(f,-1))venue('store',f,-43)}
 for(let i=0;i<92;i++){
 const f=i/92;
 if(f>.18&&f<.31||f>.377&&f<.66)continue;
 const p=at(f,127+rand()*14);if(p.x<-810||abs(p.z)>926||p.x>116&&abs(p.z)<268)continue;
 place(i%3?'hotel':'motel',p,i%3,.86+rand()*.35)}
 for(let i=0;i<214;i++){
 const f=i/214;
 for(const s of [1,-1]){
 const q=at(f,66*s);if(q.y<level||s>0&&f>.41&&f<.56)continue;
 place('palm',q,i%2,.87+rand()*.6);
 if(i%4===0)place(hedge,at(f,s*64))
 }}
 // Beach clubs flank a public pier. Keep the view open between rental rows.
 for(let i=0;i<70;i++){
 const f=.414+i*.00196;
 if(abs(f-.445)<.004||abs(f-.533)<.008)continue;
 for(const k of [40,52,63])if(rand()<.86)place('shade',at(f,k),i%3,.9+rand()*.32)}
 for(let i=0;i<18;i++){
 const b=get('sail').clone(),z=-883+i*104;
 b.position.set(-930-rand()*171,level,z);b.rotation.y=rand()*2.6;b.scale.setScalar(1.3+rand()*.7);G.add(b);
 updates.push(time=>{b.position.z=z+sin(time*.08+i)*26;b.rotation.z=sin(time*1.7+i)*.047})}
 // A continuous waterfront walk, pavilion docks and fountain in the lagoon.
 for(let i=0;i<132;i++){
 const angle=i/132*2*PI,x=-365+260*cos(angle),z=303+288*sin(angle);
 const q=point(x,z,PI/2+angle*-1);const deck=h.box(G,15,1.6,6,x,-.72,z,m.wood);deck.rotation.y=-angle-PI/2;if(q.y<level){for(const j of [-1,1])h.cyl(G,.3,.38,4,x+j*2,-1.8,z,m.wood,7)}
 if(q.y<level)continue;
 if(i%2===0)place('palm',point(x+6*cos(angle),z+6*sin(angle),-angle),i%2,.72+rand()*.43);
 if(i%4===0)place('shade',q,i%3)
 }
 for(const f of [.192,.21,.228,.256,.303,.318,.333,.667,.684,.716,.747,.758]){
 const q=at(f,-91);if(q.y<level+.4||q.z<-500&&q.z>-660&&abs(q.x+400)<130)continue;
 place('store',q,0,.88);for(let j=0;j<4;j++)place('shade',at(f+j*.00175,-64),j%3)
 }
 const run=at(.828,-39);const spray=h.group();spray.name="Salt spray";h.ell(spray,.112,.204,.105,0,0,0,m.white,5);const jet=new T.Phong({color:0x98faff,emissive:0x3399ae,transparent:true,opacity:.82});
 for(let i=0;i<16;i++){const a=i*PI/8;
 for(let j=0;j<10;j++){const pt=u=>[run.x+cos(a)*u*11,level+61*u*(1-u),run.z+sin(a)*u*11];h.beam(G,pt(j/10),pt((j+1)/10),.095,jet,5);
      for(let n=0;n<6;n++){
        const [x,y,z]=pt((j+rand())*.1);
        place(spray,point(x+(rand()-.5)*.78,z+(rand()-.5)*.76,0,y+(rand()-.5)*1.36),0,.43+rand()*.71);
      }}}
 h.cyl(G,.07,.69,21,run.x,8,run.z,jet,12);
 for(let i=0;i<10;i++)place('sail',point(-206-i*47,-974-rand()*108,1.18+.4*rand(),level),0,1.68+rand());
 for(let i=0;i<29;i++){
  const f=.207+i*.0028;
  if(Math.abs(f-.224)>.009)place('shade',at(f,34+rand()*4),i%3,1.3);
 }
 const pav=at(.839,-43);
 pav.y=level+2.7;h.box(G,24,6,24,pav.x,pav.y-3.01,pav.z,m.wood).rotation.y=pav.yaw;
 place('hut',pav,0,2.56);
 stripe(-21.5,9,m.wood,.796,.851);
 for(let i=0;i<145;i++){
  const p=at(.796+i*.00038,-21.2);
  h.box(G,1.45,.22,8.1,p.x,p.y+.2,p.z,i%5?m.wood:m.cream).rotation.y=p.yaw
 }
 for(let i=0;i<62;i++){
   const p=at(.798+i*.00083,-24.7);
   h.cyl(G,.17,.19,1.39,p.x,p.y+.7,p.z,m.wood,7);
   if(i%7===0)h.ell(G,.38,.41,.38,p.x,p.y+1.59,p.z,m.white,8);
 }
 for(const [f,d,n,s] of [[.554,49,1,1.26],[.581,52,2,1.57],[.592,49,1,.79],[.632,119,2,1.41]]){
   venue("hotel",f,d,n,1.11,s)
 }
 for(const [f,n] of [[.477,2],[.496,1],[.516,0]]){
   venue('hotel',f,-59,n,-1.12,1.25);
 }
 for(let i=0;i<21;i++){
   const p=at(.597+i*.00157,30);
   if(i%2===0)place("shade",p,i%3,1.29);
 }
 for(let i=0;i<23;i++){
  const f=.799+i*.0018; if(Math.abs(f-.839)<.005)continue;
  if(i%3===0)place('shade',at(f,-23),Math.floor(i/3)%3,1.11)
 }
 // Transport and spectator lots connect to the circulating access roads.
 function lot(x,z,w,d,y){h.box(G,w,1.45,d,x,y-.725,z,lane)}
 lot(-368,-270,423,392,-.61);
 lot(-400,-577,231,144,-.62);
 for(let i=0;i<13;i++)for(let j=0;j<38;j++){
 if(j%14<2||rand()<.071)continue;
 place('car',point(-501+i*16,-637+j*3.25,PI/2,-.6),(rand()*6)|0)}
 // Branches run from the inner and outer circulation lanes to the parking aisles.
 function drive(x,z,dx,dz,width){
 const N=Math.ceil(hypot(dx,dz)/5),theta=Math.atan2(dz,dx),pos=[],uv=[],ix=[];
 for(let i=0;i<=N;i++){
 for(let k of [-.5,.5]){const X=x+dx*i/N-k*width*sin(theta),Z=z+dz*i/N+k*width*cos(theta);pos.push(X,ground(X,Z)+.37,Z);uv.push(i,k)}
 const n=i*2;if(i)ix.push(n-2,n-1,n,n-1,n+1,n)}
 patch(pos,uv,ix,lane)}
 drive(-368,-420,0,-331,13);drive(-642,-183,526,0,11);drive(-646,-370,507,0,11);
 drive(-410,898,0,138,14);drive(73,-63,182,0,15);
 for(const [x,z,dx,dz] of [[-365,593,0,133],[-646,0,548,0],[-636,80,61,0],[-128,100,-65,0]])drive(x,z,dx,dz,6);
 for(let i=0;i<5;i++)place('store',point(-541+36*i,635,0));
 for(let i=0;i<7;i++)place('store',point(-600,-417+i*51,-PI/2));
 for(let i=0;i<7;i++){const f=.04+i*.019;venue('garage',f,-100)}
 for(let i=0;i<170;i++){
 const f=.01+i/186;if(f>.933)break;
 const q=at(f,-55);if(f>.742&&f<.871||q.y<level+.6||sitesBuilt.some(p=>hypot(p.x-q.x,p.z-q.z)<26))continue;
 for(let j=0;j<5;j++){const pt=at(f+.001*j,-55);if(pt.y>level+.3)place('car',pt,j%6)}
 }
 for(let i=0;i<94;i++){
 const f=.158+i*.00218;
 if(sight(f,-1))continue;
 const q=at(f,-64);
 if(i%6===0)place('shade',q,i%3);
 else place(hedge,q,0,1.15);
 if(i%4===0)place('palm',at(f,-70),i%2,.86+rand()*.5)
 }
 for(let i=0;i<54;i++){
 const f=.02+i*.0176;
 const q=at(f,-115);if(q.y<level+.6||q.z<0&&q.z>-471&&q.x>-587&&q.x<-130)continue;
 if(i%4===0&&q.z>0)place('taffy',q,i%2);
 else for(let j=0;j<5;j++){const pt=at(f+.002*j,-121-rand()*12);if(pt.y>level+.4)place('palm',pt,j%2,.9+rand()*.7)}
 }
 for(let i=0;i<156;i++){
 if(i/156>.742&&i/156<.871)continue;const q=at(i/156,-32);
 if(q.y<level+.4||sitesBuilt.some(p=>hypot(p.x-q.x,p.z-q.z)<25)||sight(i/156,-1))continue;
 if(i%4===0)place('shade',q,i%3);else place('car',q,i%6)
 }
 
 for(let i=0;i<7;i++)place('garage',point(-512+47*i,-429,0,-.6));
 const trucks=[];for(let i=0;i<6;i++)for(let j=0;j<12;j++){
 const x=-543+j*32,z=-365+i*48,b=h.group();b.name='hauler';
 const paint=[m.azure,m.redPink,m.yellow,m.indigo,m.white][(i*7+j)%5];
 h.box(b,5.4,5,19,0,3.3,0,paint);h.box(b,5.6,.5,19.2,0,3,0,m.cream);h.box(b,5,4.7,5,0,2.8,12,m.white);h.box(b,5.1,1.6,4.2,0,4.1,12.5,m.deepGlass);
 for(const k of [-7,7,12])h.cyl(b,1,1,5.55,0,1,k,m.black,9).rotation.z=1.57;
 const key=(i*7+j)%5;trucks[key]??=b;place(trucks[key],point(x,z,0,-.6));place('car',point(x+7,z,0,-.6),j%6)}
 for(const [x,z,w,d] of [[263,0,192,504],[-385,1030,378,132]]){
 lot(x,z,w,d,-.65);
 for(let i=0;i<w/15-1;i++)for(let j=0;j<d/3.5-1;j++){
 if(j%22<3||rand()<.054)continue;
 place('car',point(x-w/2+8+15*i,z-d/2+5+j*3.5,i%2?PI/2:-PI/2,-.64),(rand()*6)|0)}}
 for(let i=0;i<4;i++){const b=get('sail').clone();b.position.set(-263+i*32,level,564-i*23);b.rotation.y=1+i*.51;G.add(b);updates.push(time=>b.rotation.z=.03*sin(time+i))}
 for(let i=0;i<320;i++){
 const f=i/320;if(f>.398&&f<.56)continue;
 for(const k of [86,96]){const q=at(f,k);if(q.y<level)continue;q.yaw+=PI/2;place('car',q,i%6)}
 }
 for(const {model,list,name} of batches.values())for(const [geo,mat] of parts(model)){
 const b=new T.Instances(geo,mat,list.length);list.forEach((v,i)=>b.setMatrixAt(i,v));b.name=name;b.castShadow=name!=='flowers';b.receiveShadow=true;b.computeBoundingSphere?.();G.add(b)}
 buildBeachCommercial(T,t);
 const sheet=document.createElement('canvas');sheet.width=sheet.height=4096;
 const ctx=sheet.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,4096,4096);
 ctx.setTransform(2,0,0,2,2800,2048);
 for(const p of palms){
   ctx.save();ctx.translate(p.x,p.z);ctx.strokeStyle='#202433d2';ctx.lineWidth=.46;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(8,4,19,9);ctx.stroke();
   ctx.translate(19,9);ctx.rotate(p.x*.43);ctx.strokeStyle='#121729ff';
   for(let j=0;j<13;j++){
     ctx.rotate(2.395);const r=6+rand()*5;ctx.lineWidth=.46;
     ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(r*.6,-.4,r,.4);ctx.stroke();
     for(let d=.39;d<r;d+=.23){
      const w=Math.sin(d/r*PI)*(.5+rand()*.42);
      ctx.beginPath();ctx.moveTo(d+.6,w);ctx.lineTo(d,.1);ctx.lineTo(d+.5,-w);ctx.stroke()
     }
   }
   ctx.restore();
 }
 const oc=new T.Texture(sheet);oc.flipY=false;oc.needsUpdate=true;
 const paving=t.group.children[0].material,prior=paving.onBeforeCompile;
 paving.onBeforeCompile=function(s,r){
   prior.call(this,s,r);s.uniforms.beachOc={value:oc};
   s.fragmentShader='uniform sampler2D beachOc;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 pw=cameraPosition-vViewPosition*mat3(viewMatrix);
    float spill=texture2D(beachOc,(pw.xz+vec2(1400.,1024.))/2048.).r;
    outgoingLight*=mix(vec3(.11,.17,.27),vec3(1.),spill);
    #include <opaque_fragment>`);
 };
 t.beachMainObjects=sitesBuilt;t.beachLandscape=counts;t.beachSkyReady=Promise.all(a.pending);
 let time=0;t.updateScenery=dt=>{time+=Number.isFinite(dt)?dt:0;for(const fn of updates)fn(time)};
}

