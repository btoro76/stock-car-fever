import {mirror} from './harbor-mirror.js';
import {harborSky,boulevard,harborWater} from './liberty-light.js';
import {batch} from './liberty-forms.mjs';
import {portArt} from './liberty-craft.js';
import {sites,boards} from './liberty-plan.js';
import {buildLibertyCommercial} from './liberty-commercial.js';
const clamp=x=>Math.min(1,Math.max(x,0)),mix=(a,b,t)=>a+(b-a)*clamp(t);
export function buildLiberty(T,t){
 {
 // Paint only the Liberty version of the two existing wall panels and finish decal.
 const painted=t.group.children.filter(b=>b.material?.map?.image?.width===1024&&b.material.map.image.height===96);
 const uvWall=painted[1].geometry.attributes.uv;
 for(let i=0;i<uvWall.count;i++)uvWall.setX(i,-uvWall.getX(i));
 uvWall.needsUpdate=true;
 const flag=t.group.children.find(b=>b.material?.map?.image?.width===1900);
 const stripe=flag.material.map;
     const c=stripe.image.getContext('2d'),pixels=c.getImageData(0,0,1900,1000),a=pixels.data;
    let v=322;for(let i=0;i<a.length;i+=4){
     const x=i/4%1900,t=(x%650-325)/121,k=.73+.36*((v=Math.imul(v,16807)>>>0)/4294967296)-.24*Math.exp(-t*t);
     for(let j=0;j<3;j++)a[i+j]*=k
    }
    c.putImageData(pixels,0,0);stripe.needsUpdate=true
  
 const verts=flag.geometry.attributes.position;
 for(let i=0;i<=16;i++){
    const r=t.sampleAt(8.6*(i/16-.5));
    for(let j=0;j<2;j++){
     const v=r.pos.clone().addScaledVector(r.right,j?11.75:-11.75).addScaledVector(r.up,.025);
     verts.setXYZ(2*i+j,v.x,v.y,v.z)
    }
 }
 verts.needsUpdate=true;flag.geometry.computeVertexNormals();flag.geometry.computeBoundingSphere();
 }
 const updates=[],a=portArt(T,fn=>updates.push(fn)),{h,m,get,tex}=a,G=t.group,L=t.totalLength;
 const {sin,cos,abs,hypot,PI}=Math,rand=h.rng(913),sea=-2;
 const rows=t.samples.filter((_,i)=>i%4===0);
 function near(x,z){
 let r,min=Infinity;
 for(const b of rows){const dx=x-b.pos.x,dz=z-b.pos.z,d=dx*dx+dz*dz;if(d<min){min=d;r=b}}
 return {r,d:Math.sqrt(min),k:((x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z)/cos(r.bank)}
 }
 function ground(x,z,q=near(x,z)){
 const {r,d,k}=q;
 const edge=r.pos.y+Math.max(-13.75,Math.min(13.75,k))*Math.tan(r.bank)-.38;
 return mix(edge,-.45,(d-24)/40)-.68*clamp((16-d)/3)}
 t.groundAt=ground;t.libertyMainObjects=sites;
 const pt=(x,z,yaw=0,y=ground(x,z))=>({x,z,yaw,y});
 function at(f,k){const r=t.sampleAt((f+1)%1*L),theta=Math.atan2(r.right.x,r.right.z);
 return pt(r.pos.x+sin(theta)*k,r.pos.z+cos(theta)*k,theta+(k>0?PI:0))}
 const asphalt=new T.Lit({color:0x484557,side:T.double}),walk=new T.Lit({color:0xaba198,side:T.double});
 const box=(w,H,d,x,y,z,mat,angle=0)=>{const b=h.box(G,w,H,d,x,y,z,mat);b.rotation.y=angle;return b};
 function surface(pos,uv,ix,mat){
 const g=new T.Geometry();g.setAttribute('position',new T.Attribute(pos,3));g.setAttribute('uv',new T.Attribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const b=h.mesh(G,g,mat);b.castShadow=false;return b}
 function strip(k,w,mat,lift=0){
 const pos=[],uv=[],ix=[],N=1100;
 for(let i=0;i<=N;i++){
 for(const j of [-.5,.5]){const b=at(i/N,k+j*w);pos.push(b.x,b.y+lift,b.z);uv.push(j,i/4)}
 if(i){const n=i*2;ix.push(n-2,n-1,n,n-1,n+1,n)}}
 return surface(pos,uv,ix,mat)}
 // A continuous promenade follows the road. An opening beneath the west viaduct links the basin to the channel.
 const open=(x,z)=>x< -539&&z> -254&&z< -181;
 function channel(x,z){return x< -665&&x> -1010&&z> -735&&z<545||z< -639&&z> -976&&x> -1010&&x<154||open(x,z)&&x> -1010}
 const land=(x,z,q)=>q.k>0&&!channel(x,z);
 for(let X=-1350;X<750;X+=210)for(let Z=-1230;Z<1290;Z+=210){
 const pos=[],uv=[],ix=[];
 for(let j=0;j<=35;j++)for(let i=0;i<=35;i++){
 const x=X+6*i,z=Z+6*j,q=near(x,z),n=pos.length/3;
 pos.push(x,ground(x,z,q),z);uv.push(x/10,z/10);
 if(i*j&&q.k>6&&land(x,z,q))ix.push(n-37,n-1,n,n-37,n,n-36)}
 if(ix.length)surface(pos,uv,ix,asphalt)}
 for(const side of [-1,1]){
 strip(side*20.8,13.7,walk);strip(side*25.8,1.45,m.stone,.19)
 const v=[],uv=[],ix=[];
 for(let i=0;i<=920;i++){const p=at(i/920,side*27.3),n=2*i;
 v.push(p.x,p.y+.08,p.z,p.x,open(p.x,p.z)?p.y-1.12:sea-1,p.z);uv.push(0,i,1,i);
 if(i)ix.push(n-2,n-1,n,n-1,n+1,n)}
 surface(v,uv,ix,walk)}
 for(const b of G.children){
 const v=b.geometry?.attributes?.position;if(!v||b.position.y!==0)continue;
 for(let i=0;i<v.count;i++)if(v.getY(i)===-10&&open(v.getX(i),v.getZ(i)))v.setY(i,ground(v.getX(i),v.getZ(i))-1.15)}
 for(const z of [-255,-186])box(60,8,4,-581,1,z,m.stone);
 boulevard(G.children[0].material,t);
 const dome=h.mesh(G,new T.Sphere(1700,96,48,0,PI*2,0,PI*.63),harborSky(T));
 dome.castShadow=dome.receiveShadow=dome.frustumCulled=false;dome.renderOrder=105;
 dome.onBeforeRender=(_r,_s,c)=>{dome.position.copy(c.position);dome.updateMatrixWorld(true)};
 const seaTex=tex('water');seaTex.repeat.set(14,14);
 const water=new T.Phong({color:0x72bcff,map:seaTex,bumpMap:seaTex,bumpScale:.19,specular:0xacc8ff,shininess:27,emissiveMap:seaTex,emissive:0x174398,emissiveIntensity:.52});
 harborWater(water,updates);
 const basin=h.mesh(G,new T.Plane(2950,2950),water,-228,sea,0);basin.rotation.x=-PI/2;basin.castShadow=false;mirror(T,basin,G);
 updates.push(time=>seaTex.offset.set(time*.006,time*.009));
 const shimmer=h.tex('port ripple light',128,512,(c,w,H)=>{
 for(let i=0;i<230;i++){const y=rand()*H,x=w*(.25+.5*rand());c.fillStyle='rgba(255,167,55,'+(rand()*.82*Math.sin(y/H*PI))+')';c.fillRect(x-w*.13,y,rand()*w*.35,.7+rand()*3)}});
 const reflection=new T.Basic({map:shimmer,transparent:true,depthWrite:false,opacity:.76});
 const lampTex=h.tex('port glow',128,128,(c,w)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.06,'#fff9d2');g.addColorStop(.18,'#ffc6558e');g.addColorStop(.44,'#ff942431');g.addColorStop(1,'#ff9a2300');c.fillStyle=g;c.fillRect(0,0,w,w)});
 const glow=new T.Basic({map:lampTex,transparent:true,opacity:.94,depthWrite:false,side:T.double});
 const groups=new Map(),stats={};
 function place(id,p,n=0,s=1){
 const model=typeof id==='string'?get(id,n):id,name=typeof id==='string'?id:id.name;
 stats[name]=(stats[name]||0)+1;
 const node=new T.Node();node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw;node.scale.setScalar(s);node.updateMatrix();
 const size=name==='tower'?3000:390,key=[model.id,Math.floor(p.x/size),Math.floor(p.z/size)].join();
 if(!groups.has(key))groups.set(key,{model,list:[],name});groups.get(key).list.push(node.matrix)}
 function unique(id,x,y,z,yaw,s=1){
 const g=get(id).clone();g.position.set(x,y,z);g.rotation.y=yaw;g.scale.setScalar(s);G.add(g);return g}
 const pool=h.group();pool.name='lamp pools';const light=h.mesh(pool,new T.Plane(11,16),glow);light.rotation.x=-PI/2;light.castShadow=light.receiveShadow=false;
 const spark=h.group();spark.name='harbor glints';const shine=h.mesh(spark,new T.Plane(11,33),reflection);shine.rotation.x=-PI/2;shine.castShadow=shine.receiveShadow=false;
 updates.push(time=>reflection.opacity=.68+.16*sin(time*1.86));
 const halo=h.group();halo.name='warm lights';for(const theta of [0,PI/2]){const b=h.face(halo,8,8,0,11.37,6.23,glow,theta);b.castShadow=b.receiveShadow=false}
 function pier(x,z,w,d,top=-.41){
 box(w,top+4,d,x,(top-4)/2,z,m.concrete);
 for(let k=-d*.5+3;k<d*.5;k+=9)h.cyl(G,.36,.46,4.2,x-w*.5,top-1.69,z+k,m.deck,8)}
 // The named docks and ships share one water level.
 pier(-30,-226,30,208);
 unique('ship',-61,sea-1.7,-222,PI/2,2.21);
 pier(-52,-69,64,86);pier(-58,138,84,84);
 unique('statue',49,-.43,-218,-.54,1.18);
 pier(50,-216,62,68,-.45);
 unique('terminal',-383,-.39,427,-PI*.5,1.4);
 pier(-394,427,115,110);pier(-394,522,22,99);
 unique('ferry',-308,sea,414,.98,1.16);
 const commuter=unique('ferry',-206,sea,201,-.41,.69);
 updates.push(time=>{commuter.position.z=201+21*sin(time*.094);commuter.position.x=-206+46*sin(time*.094);commuter.rotation.z=.012*sin(1.2*time)});
 // Freight ships berth at the seaward edge of a reinforced container apron.
 for(const [i,x] of [-156,-339,-515].entries()){
 const g=i===0?get('crane'):get('crane').clone();g.position.set(x,-2.3,-679);g.scale.setScalar(1.77);G.add(g);
 box(151,3,61,x,-1.88,-634,m.concrete)}
 const arch=unique('bridge',-230,sea,72,0,1.54);
 pier(-397,72,47,42);pier(-55,72,67,52);
 const commerceLater=[];unique('bridge',-628,sea,120,0,2.72);
 pier(-952,120,175,116);pier(-317,120,88,72);pier(-315,244,24,235);
 box(143,.35,29,-956,-.18,120,m.dark);
 for(let i=0;i<4;i++)for(const side of [-1,1])commerceLater.push([-1000+i*32,120+side*39,side===1?PI:0,i+1]);
  const commerce=(x,z,yaw,n,y=-.36,s=1)=>{place('market',pt(x,z,yaw,y),n,s)};
 for(const args of commerceLater)commerce(...args,.07);
 for(const [x,z,n] of [[-61,131,0],[-60,167,3]])commerce(x,z,1.53,n);
 
 pier(-357,384,88,51);
 for(const z of [375,465])commerce(-367,z,-1.57,2,-.35,.87);
 for(const z of [364,478])unique('ferry',-262,sea,z,.08,.91);
 for(const z of [165])unique('ferry',z>0?-115:-99,sea,z,1.57,.67);
 for(let i=0;i<13;i++){
  const z=-34-6*i;
  place('pierlamp',pt(-34,z,0,-.42));
  if(i%2===0)place('taxi',pt(-46,z,1.57,-.4),i%5)
 }
 const museum=h.group();museum.name='Battleship museum';museum.position.set(-44,0,-313);museum.rotation.y=1.57;G.add(museum);
 h.sign(museum,'BATTLESHIP MUSEUM',37,5.6,0,23,15,{bg:'#1b345b',fg:'#ffe298',sub:'PIER 62    •    OPEN DAILY',trim:'#f7b233'});
 for(const x of [-15,15])h.box(museum,.38,24,.38,x,11,14,m.dark);
 const boxes=[m.red,m.blue,m.yellow,m.ivory,m.orange];
 for(let i=0;i<12;i++)for(let j=0;j<3;j++){
 const x=-106-i*37,z=-612+j*7;if(near(x,z).d<39)continue;
 for(let k=0;k<1+(i+j)%3;k++)box(15,3.6,5.4,x,1.42+k*3.65,z,boxes[(i+k+j)%5])}
 const occupied=[],blocks=[];
 for(let i=0;i<4;i++){
  const p=at(.008+i*.004,-32);box(8,1,7,p.x,p.y+.5,p.z,m.blue);
  for(let j=0;j<6;j++)box(1.4,.24,7,p.x,p.y+4,p.z+(j-2.5)*1.4,j%2?m.red:m.ivory).rotation.z=-.21;
  for(const x of [-2,2])for(const z of [-3,3])box(.17,4,.17,p.x+x,p.y+2,p.z+z,m.dark)
 }
 for(const [f,side,n,k,size] of [[.215,-1,3,39,.86],[.227,-1,1,40,.84],[.214,1,0,43,.91],[.248,1,5,45,.79],[.417,1,0,43,.91],[.43,1,2,46,.97],[.61,1,2,43,.84],[.625,1,5,44,.89],[.814,-1,1,41,.91],[.83,-1,2,42,.96],[.843,-1,0,45,.95]]){
    const p=at(f,k*side);
    if(near(p.x,p.z).d<35)continue;
    occupied.push({x:p.x,z:p.z,r:18});
    box(31,4,31,p.x,p.y-2.05,p.z,m.concrete,p.yaw);
    commerce(p.x,p.z,p.yaw+side*.49,n,p.y,size)
 }
 const berth=pt(-509,-105,1.82);
 unique('ship',berth.x,sea-1.16,berth.z,berth.yaw+.13,1.42);
 
 for(let i=-6;i<=6;i++){
 const p=at(.436+i*.002,-32);
 box(7,6.1,14,p.x,-1,p.z,m.concrete,p.yaw)
 }
 for(const [f,k,scale] of [[.638,-64,1.82],[.867,-60,1.35]]){
   const p=at(f,k);
   unique('ferry',p.x,sea,p.z,p.yaw-.32,scale)
 }
 function landBlock(x,z,r){
 const q=near(x,z);if(x<-389&&z> -3&&z<170||q.r.s/L>.785&&q.r.s/L<.872&&q.d<86||!land(x,z,q)||q.d<r+19||x<-635&&x>-1035||z< -595&&x<178)return false;
 if(x>0&&x<193&&z>-260&&z<200||z< -540&&x<55||x>0&&x<83&&abs(z+220)<85)return false;
 if(occupied.some(b=>hypot(x-b.x,z-b.z)<b.r+r))return false;
 occupied.push({x,z,r});return true}
 const isSign=(f,side)=>boards.some(([b,s])=>side===s&&((b-f+1.008)%1)<.039);
 for(let i=0;i<117;i++){
 const f=i/117,p=at(f,48);
 if(f>.791&&f<.87||!landBlock(p.x,p.z,16))continue;
 const n=(i*7+2)%8;
 const angle=p.yaw+.09;
 box(32,4,24,p.x,p.y-2.02,p.z,m.concrete,angle);
 commerce(p.x,p.z,angle,n,p.y,.96+rand()*.095);
 blocks.push(p)}
 // Street grids end at quay walls and along the public plaza.
 for(let X=-1210;X<428;X+=61)for(let Z=-565;Z<938;Z+=63){
 const x=X+((Math.floor(Z/63)&1)?4:0),z=Z;
 if(!landBlock(x,z,28))continue;
 const q=near(x,z),n=Math.floor(rand()*6),s=.72+rand()*.49;
 const tall=x< -1010||q.d>168||rand()<.35;
 if(x< -1010&&abs(z+300)<53&&x>-1140)continue;
 if(tall)place('tower',pt(x,z,0,-.45),3+(n+Math.abs(Math.floor(x/61)))%14,s*(x< -1010?1.37:.92));
 else{commerce(x-12,z,PI/2,n);commerce(x+12,z,-PI/2,(n+2)%8)}
 box(52,.36,52,x,-.51,z,walk)}
 for(let i=0;i<12;i++){
 const x=-1130+rand()*120,z=-900+154*i;
 place('tower',pt(x,z,0,-.45),3+i,.91+rand()*.64)}
 // Lamps, rails, trees and traffic line the two pedestrian promenades.
 for(let side of [-1,1]){
 for(let i=0;i<192;i++){
 const f=i/192,p=at(f,side*18.7);
 
 if(i%2===0){
 if(side<0&&f<.08){
  for(const df of [0,.0035,.007])place('pierlamp',at(f+df,-19.2));
 }else{place('lamp',p);place(halo,p)}
 place(pool,{...p,y:p.y+.23});
 if(side<0&&near(p.x,p.z).d<24)place(spark,{...at(f,-46),y:sea+.125})}
 const tree=at(f+.003,side*22.8);
 if(!(side>0&&f>.60&&f<.64)&&!(side>0&&f>.79&&f<.861)&&!(side<0&&(f>.38&&f<.455||f>.795&&f<.85||f>.18&&f<.25))&&!isSign(f+.003,side)&&!open(p.x,p.z)&&!(side===1&&f<.09)&&!(side===-1&&f>.97||side===-1&&f>=0&&f<.117)&&i%4<2&&!(side>0&&f>.16&&f<.24)&&!(side<0&&f>.535&&f<.64))place('tree',tree,i%3,.54+rand()*.37)
 }
 for(let i=0;i<460;i++){
 const f=i/460,q=at(f,side*32.5);if(side<0||f>.793&&f<.859||f<.085||f>.95||channel(q.x,q.z)||rand()<.13)continue;
 q.yaw+=PI/2;place('taxi',q,i%6,.96)}
 }
 for(let i=0;i<124;i++){
 const f=i/124,p=at(f,-26.2),q=at((i+1)/124,-26.2);
 for(const y of [1.02,.48])h.beam(G,[p.x,p.y+y,p.z],[q.x,q.y+y,q.z],.071,m.steel,6);
 for(let j=0;j<6;j++){const b=at(f+j/744,-26.2);h.cyl(G,.083,.094,1.22,b.x,b.y+.55,b.z,m.dark,6)}}
 for(let i=0;i<8;i++)for(let j=0;j<86;j++){
 const z=-145+j*3.56;if(abs(z)<9||j%22===0||rand()<.06)continue;
 place('taxi',pt(81+i*13,z,(i%2?1:-1)*PI/2,-.44),(i+j)%6)}
 for(const z of [-135,-80,70,136]){
 commerce(65,z,-PI/2,z>0?2:3,-.4,.81);
 for(let i=0;i<6;i++)place('tree',pt(77+18*i,z+2,0,-.4),i%3,.84)}
 for(let i=0;i<39;i++){const theta=i/39*2*PI,x=49+36*cos(theta),z=-219+39*sin(theta);
 if(x>27)place('tree',pt(x,z),i%3,.64+rand()*.24)}
 for(let i=0;i<29;i++){
 const x=-1010+i*54,z=-1060-(i%3)*48;
 if(abs(x+132)>53&&abs(x-152)>53)place('tower',pt(x,z,0,-.45),3+i%14,.74+rand()*.45);
 place('tower',pt(x+23,z-125,0,-.45),3+(i*3)%14,.94+rand()*.51)
 }
 for(const [x,z,n,k] of [[-132,-1050,0,1.04],[152,-1050,1,1.06],[-1070,-300,2,1.1]])place('tower',pt(x,z,.18,-.45),n,k);
  const forBatch=h.group();
 for(const b of [...G.children])if(b.isMesh&&(b.material===m.dark||b.material===m.steel)&&b.geometry.attributes.position.count<220)forBatch.add(b);
 if(forBatch.children.length)G.add(batch(T,h,forBatch));
 for(const {model,list,name} of groups.values())for(const b of model.children){
 if(!b.isMesh)continue;
 b.updateMatrix();
 const inst=new T.Instances(b.geometry,b.material,list.length);inst.name=name;
 list.forEach((v,i)=>inst.setMatrixAt(i,v.clone().multiply(b.matrix)));
 inst.castShadow=b.castShadow&&name!=='tower';inst.receiveShadow=b.receiveShadow;
 inst.computeBoundingSphere?.();G.add(inst)}
 buildLibertyCommercial(T,t);
 t.libertyLandscape={...stats,blocks:blocks.length};t.libertySkyReady=Promise.all(a.pending);
 let time=0;t.updateScenery=dt=>{time+=Number.isFinite(dt)?dt:0;for(const fn of updates)fn(time)};
}

