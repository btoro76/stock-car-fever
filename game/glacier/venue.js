import {evergreen} from '../evergreen.js';
import {portArt} from '../liberty-craft.js';
import {plaza} from './plaza.js';
import {flowers} from './blooms.js';
import {relief,glacier} from './range.js';
import {createHelpers} from './helper.mjs';
import {sponsors} from './ads.js';
import {boards} from './plan.js';
import {mirror} from './lake.js';
const {sin,cos,abs,hypot,min,max,PI}=Math;
const smooth=(a,b,x)=>{let f=max(0,min(1,(x-a)/(b-a)));return f*f*(3-2*f)};
export function buildGlacier(T,t,renderer){
 const h=createHelpers(T),rand=h.rng(2835),G=t.group,ready=[],motions=[];
 function texture(file,repeat=false){
  let img=new Image(),m=new T.Texture(img);m.colorSpace=T.srgb;m.anisotropy=4;
  if(repeat)m.wrapS=m.wrapT=1000;
  ready.push(new Promise((ok,no)=>{img.onload=()=>{m.needsUpdate=true;ok()};img.onerror=()=>no(Error(file));img.src=new URL(file,import.meta.url).href}));return m
 }
 const air=new T.Basic({side:T.back,depthWrite:false,fog:false});
 air.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 rayAlp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrayAlp=position;transformed+=cameraPosition;');
 s.fragmentShader=`varying vec3 rayAlp;
 float seedA(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float noiseA(vec2 p){vec2 u=fract(p),k=floor(p);u=u*u*(3.-2.*u);return mix(mix(seedA(k),seedA(k+vec2(1,0)),u.x),mix(seedA(k+vec2(0,1)),seedA(k+1.),u.x),u.y);}
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 dir=normalize(rayAlp);
 vec2 uvA=dir.xz/max(.06,dir.y)*vec2(1.7,2.);
 float f=0.,weight=.53;
 for(int i=0;i<6;i++){f+=weight*noiseA(uvA);weight*=.5;uvA=mat2(1.67,-1.15,1.15,1.67)*uvA;}
 outgoingLight=mix(mix(vec3(.53,.8,1.),vec3(.012,.176,.595),smoothstep(.009,.4,dir.y)),vec3(1.,.99,.96),smoothstep(.55,.78,f)*smoothstep(.07,.18,dir.y));
 #include <opaque_fragment>`)
 };
 const airShell=new T.Mesh(new T.Sphere(3980,64,32),air);airShell.renderOrder=-20;airShell.frustumCulled=false;G.add(airShell);
 const samples=t.samples,coarse=samples.filter((_,i)=>i%9===0);
 function near(x,z){
 let best=1e10,k=0;
 for(let i=0;i<coarse.length;i++){const a=coarse[i].pos,dx=x-a.x;if(dx*dx>best)continue;let dz=z-a.z,d=dx*dx+dz*dz;if(d<best){k=i*9;best=d}}
 let r=samples[k];for(let i=-6;i<=6;i++){let q=samples[(k+i+samples.length)%samples.length],d=(x-q.pos.x)**2+(z-q.pos.z)**2;if(d<best){best=d;r=q}}
 return [Math.sqrt(best),r]
 }
 const spot=(f,l)=>{let r=t.sampleAt(f*t.totalLength);return [r.pos.x+l*r.right.x,r.pos.z+l*r.right.z,r.pos.y]};
 const pads=[],houses=[];
 function pad(x,z,y,r){pads.push({x,z,y,r});return y}
 function village(f,side,offset,lift,size,n){
 const [x,z,y]=spot(f,offset*side),r=t.sampleAt(f*t.totalLength),yaw=Math.atan2(-side*r.right.x,-side*r.right.z);
 for(let i=0;i<n;i++){
 let j=i===0?0:i===1?-1:1,w=i?size*.69:size,X=x+j*size*1.04*r.tangent.x,Z=z+j*size*1.04*r.tangent.z;
 pad(X,Z,y+lift,w*.61);houses.push([i?'glacier-lodge-summer':'glacier-lodge-complex',X,y+lift-.54,Z,w,yaw+j*.23+(f===.823||f===.229?.82:0)])
 }}
 village(.021,-1,54,10,46,1);village(.18,1,62,18,54,3);village(.229,-1,51,12,40,1);village(.257,1,64,8,35,1);
 village(.43,1,53,13,47,1);village(.628,1,60,11,53,1);village(.743,1,55,13,46,3);village(.823,1,62,12,43,1);village(.885,1,54,4,34,2);
 pad(-48,221,1,21);
 pad(-683,621,112,23);pad(-815,831,149,27);pad(-781,699,118,13);
 const radius=(x,z)=>hypot((x+248)/201,(z-66)/286)+.065*sin(z/27)*cos(x/38)+.025*cos(x/11+z/26)-.195*Math.exp(-((x+378)**2+(z-254)**2)/12300)-.12*Math.exp(-((x+325)**2+(z+163)**2)/6900);
 const tarns=[[-671,-256,61,89,37.35],[-289,733,69,115,39.65]];
 const distLake=(x,z,[X,Z,W,D])=>hypot((x-X)/W,(z-Z)/D)+.048*sin(z*.15)*cos(x*.19);
 function ground(x,z,d,r){
 
 let dist=max(-x-787,x-21,-z-690,z-810);
 if(dist>168)return relief(x,z);
 if(!r)[d,r]=near(x,z);let side=(x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z;
 let edge=r.pos.y+max(-14,min(14,side))*r.right.y-.43;
 let noise=sin(x*.052+sin(z*.051))*cos(z*.043)+.44*sin(x*.126-z*.115)+.23*cos(z*.44+x*.21);
 let far=max(0,hypot((x+338)*1.65,z)-736);
 let hills=51+far*.076+22*sin(x*.017+z*.009)+16*cos(z*.029)+12*noise;
 let lake=radius(x,z);
 let cut=smooth(1,1.34,lake);
 let rise=(.5+.5*cos(x*.023-z*.019))*smooth(1.1,1.6,lake);
 let y=edge+smooth(18,66,d)*(3+noise*4+rise*19);
 y=y*(1-smooth(42,106,d))+hills*smooth(42,106,d);
 y=y*cut+(min(13,(lake-1)*97)-2)*(1-cut);
 if(x< -115&&x> -535&&z>-20&&z<420&&lake>1){
 const shelf=smooth(430,345,z)*smooth(-30,90,z)*smooth(-540,-445,x)*smooth(-95,-170,x);
 y+=(Math.min(y,1.4+Math.max(0,lake-1)*18+noise*2)-y)*shelf
 }
 if(x< -318&&z< -58){
  let u=(x+461)*.76-(z+122)*.65,v=(x+461)*.65+(z+122)*.76;
  const cuts=smooth(115,64,abs(v))*smooth(135,57,abs(u));
  y+=(1+noise*.65+smooth(-12,9,-u)*(58+noise*6)-y)*cuts;
 }
 if(x< -580&&x> -797&&z> -160&&z<265&&d>29)y+=(min(y,47+noise*3)-y)*smooth(29,55,d);
 if(x>-252&&x< -124&&z>786&&z<910)y+=(42+noise*1.45-y)*smooth(78,25,hypot(x+210,z-817));
 if(z>730&&x< -700)y+=(117+noise*6-y)*smooth(145,40,hypot(x+815,z-831));
 for(let p of pads){if(abs(x-p.x)>p.r+22||abs(z-p.z)>p.r+22)continue;
 let w=smooth(p.r+22,p.r,hypot(x-p.x,z-p.z));y+=w*(p.y-y)}
 if(x>0&&x<155&&abs(z)<339)y+=(2.5-y)*smooth(155,116,x)*smooth(339,280,abs(z));
 for(const l of tarns){const rad=distLake(x,z,l);if(rad<1.72)y+=(l[4]+(rad-1)*31+noise*.64-y)*smooth(1.72,1.22,rad)}
 let base=edge-1.1*smooth(19,14,d)+(y-edge)*smooth(17,30,d);
 if(side>0&&d<50&&d>16){
  const f=r.s/t.totalLength;
  const lane=Math.min(Math.abs(f-.218),Math.abs(f-.616),Math.abs(f-.814));
  base+=(r.pos.y+1.65-base)*smooth(.012,.006,lane)*smooth(16,20,d)*smooth(46,31,d);
 }
 return dist<82?base:base+(relief(x,z)-base)*smooth(82,168,dist);
 }
 t.groundAt=ground;
 function geom(v,u,idx){const g=new T.Geometry();g.setAttribute('position',new T.Attribute(v,3));if(u.length)g.setAttribute('uv',new T.Attribute(u,2));g.setIndex(idx);return g}
 const rock=texture('../assets/glacier/alpine-cliff-albedo.png',true),meadow=texture('../assets/glacier/alpine-meadow-albedo.png',true);
 const land=new T.Lit({map:meadow});
 land.onBeforeCompile=s=>{
 s.uniforms.crag={value:rock};s.vertexShader='varying vec3 terrain,uphill;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrain=position;uphill=normal;');
 s.fragmentShader='uniform sampler2D crag; varying vec3 terrain,uphill;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec3 n=abs(normalize(uphill));
 vec3 grass=texture2D(map,terrain.xz/15.).rgb*vec3(1.32,1.44,.78);
 vec3 rock=mix(texture2D(crag,(terrain.zy+terrain.xx*.24)/35.).rgb,texture2D(crag,(terrain.xy+terrain.zz*.19)/35.).rgb,smoothstep(.15,.85,n.z));
 rock=mix(rock,texture2D(crag,terrain.xz/12.).rgb,smoothstep(.52,.94,n.y));
 float seam=texture2D(crag,(terrain.xy+terrain.zy*.71)/82.).r;
 float strata=texture2D(crag,vec2((terrain.x+terrain.z)*.009,(terrain.y+.16*terrain.x+.09*terrain.z)*.048)).g;
 rock*=.29+1.53*seam+1.76*strata;
 rock*=vec3(1.21,1.16,1.08);
 
 float snow=smoothstep(163.,217.,terrain.y+rock.r*139.)*smoothstep(.485,.561,n.y+.78*rock.r-.129+strata*.37+seam*.47+clamp((terrain.y-394.)*.0008,0.,.32));
 grass=mix(grass,rock*vec3(.65,.74,.89),smoothstep(142.,260.,terrain.y));
 diffuseColor.rgb*=mix(mix(rock*vec3(.93,1.,1.14),grass,smoothstep(.76,.935,n.y+grass.g*.09)*smoothstep(-1.,1.,terrain.y)),vec3(1.,1.15,1.36),snow);
 `)};
 const v=[],idx=[],u=[],N=606;
 for(let j=0;j<=804;j++)for(let i=0;i<=N;i++){
 let x=i<180?-850+(i-180)*11:i>426?134+(i-426)*11:-850+(i-180)*4,z=j<200?-750+(j-200)*10:j>604?866+(j-604)*10:-750+(j-200)*4,k=v.length/3;v.push(x,ground(x,z),z);u.push(i,j);
 if(i*j)idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
 }
 const geo=geom(v,u,idx);geo.computeVertexNormals();const turf=new T.Mesh(geo,land);turf.receiveShadow=true;G.add(turf);
 glacier(T,G);
 plaza(T,G,h,rand);sponsors(T,t);flowers(T,G,h,spot,ground,rand);

 const water=new T.Basic({color:0x12c0cc}),tide={value:0};
 water.onBeforeCompile=s=>{s.uniforms.tide=tide;s.vertexShader='varying vec2 shoreUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshoreUV=position.xy;');s.fragmentShader='varying vec2 shoreUV; uniform float tide;\n'+s.fragmentShader};
 const lakeShader=water.onBeforeCompile;
 const sheet=h.mesh(G,new T.Plane(475,676),water,-248,-2,66);sheet.rotation.x=-PI/2;sheet.castShadow=false;mirror(T,sheet,G);
 t.updateScenery=dt=>{tide.value+=dt;motions.forEach(f=>f(tide.value))};
 for(let [x,z,W,D,Y] of tarns){
 const g=new T.Plane(2*W,2*D,60,60),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let a=p.getX(i)/W,b=p.getY(i)/D,m=1.13*max(abs(a),abs(b))/max(.01,hypot(a,b));p.setXY(i,W*a*m,D*b*m)}
 const m=new T.Basic({color:0x0baacf});
 m.onBeforeCompile=lakeShader;
 const pool=h.mesh(G,g,m,x,Y,z);pool.rotation.x=-PI/2;pool.castShadow=false;mirror(T,pool,G)
 }
 const trees=texture('spruce-impostor-atlas.png'),cells=new Map();
 const grove=[];const timber=new T.Basic({map:trees,alphaTest:.37,side:T.double,color:new T.Color(2.79,2.87,1.99)});
 const avoid=t.glacierCommercialInventory.map(b=>b.center);
 const views=houses.map(([,x,y,z])=>{const [,r]=near(x,z);return [x,z,r.pos.x-r.tangent.x*75,r.pos.z-r.tangent.z*75]});
 const sight=(x,z)=>views.some(([a,b,c,d])=>{const q=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/((a-c)**2+(b-d)**2)));return hypot(x-a-(c-a)*q,z-b-(d-b)*q)<16});
 for(let i=0;i<91500;i++){
 const x=rand()*1620-1190,z=rand()*2130-1065,[d,r]=near(x,z);
 if((x> -789&&x< -597&&z>-208&&z<75)||(x> -836&&x< -583&&z>645&&z<777)||(x> -360&&x< -109&&z>720&&z<892))continue;
 if(x< -762&&x> -812&&z> -333&&z< -231||x< -362&&x> -508&&z< -96&&z> -227||x> -743&&x< -607&&z>531&&z<788||x> -747&&x< -661&&z> -312&&z< -188||x> -257&&x< -201&&z>640&&z<753)continue;
 if(tarns.some(l=>distLake(x,z,l)<1.16)|| (x< -150&&x> -515&&z>30&&z<406&&radius(x,z)<1.54)||(x< -24&&x> -99&&z>86&&z<296)||d<19||radius(x,z)<1.04||x>0&&x<109&&abs(z)<295||pads.some(a=>hypot(x-a.x,z-a.z)<a.r+1)||avoid.some(([a,_,b])=>hypot(x-a,z-b)<42)||sight(x,z)||x< -765&&x> -875&&z> -570&&z< -180||x<0&&x> -90&&z< -45&&z> -226)continue;
 const y=ground(x,z,d,r);
 if(y<0||y>208||abs(y-ground(x+3,z+2))>6||sin(.038*x)+cos(.035*z)<-1.24||x> -75&&x<0&&z>148&&z<277)continue;
 let H=8+rand()*21;if(d<35)H*=.94;if(d>48&&d<120)H*=.85;
 if(d<60)grove.push([x,z,H,false]);
 let key=Math.floor(x/170)+'/'+Math.floor(z/170);
 if(!cells.has(key))cells.set(key,[[],[],[],false]);let cell=cells.get(key),[v,u,k]=cell;
 if(d<46)cell[3]=true;
 const a=rand()*PI,l=Math.floor(rand()*4)/4,b=Math.floor(rand()*4)/4;
 for(let angle of [a,a+PI/2]){
 let dx=H*.33*cos(angle),dz=H*.33*sin(angle),m=v.length/3;
 v.push(x-dx,y-1.25,z-dz,x+dx,y-1.25,z+dz,x+dx,y+H,z+dz,x-dx,y+H,z-dz);
 u.push(l+.003,b+.002,l+.247,b+.002,l+.247,b+.248,l+.003,b+.248);k.push(m,m+1,m+2,m,m+2,m+3)
 }}
 for(let [v,u,i,c] of cells.values()){let mesh=new T.Mesh(geom(v,u,i),timber);mesh.castShadow=c;G.add(mesh)}
 const heroes=[];
 for(let f of [0,.20,.40,.60,.80])for(let i=0;i<27;i++){
  const l=(20+rand()*12)*(i%2?1:-1),station=f+(i-3)*.00174,[x,z]=spot((station+1)%1,l),y=ground(x,z);
  if(f===.4&&l>0&&i<14||f===.60&&i<15||f===.8&&i>3||f===.2&&i>2||y<0||x>0&&abs(z)<222||avoid.some(([a,_,b])=>hypot(x-a,z-b)<26)||pads.some(a=>hypot(x-a.x,z-a.z)<a.r+3)||tarns.some(t=>distLake(x,z,t)<1.08))continue;
  if(f===.20&&l<0&&i>3||f===.60&&l<0&&i>2||f===.4&&l<0&&i>2||f===.8&&i>6||f===0&&i>5)continue;
  const height=14+rand()*12;heroes.push([x,y,z,height]);grove.push([x,z,height,false])
 }
 for(const station of [.016,.031,.198,.205,.394,.397,.41,.598,.802,.807,.821,.832,.85]){
   for(let i=0;i<5;i++){
     const k=i%2&&station<.1?-1:station>.80?-1:1;
     const [x,z]=spot(station+i*.00136,k*(25+rand()*11)),y=ground(x,z);
     if(y<0||avoid.some(([a,_,b])=>hypot(x-a,z-b)<27)||pads.some(a=>hypot(x-a.x,z-a.z)<a.r+3))continue;
     let H=14+rand()*10;heroes.push([x,y,z,H]);grove.push([x,z,H,false])
   }
 }
 for(const f of [.64,.797,.8,.804,.025,.421,.821]){
   const [x,z]=spot(f,-23),y=ground(x,z);
   if(y<0||tarns.some(t=>distLake(x,z,t)<1.18)||avoid.some(([a,_,b])=>hypot(x-a,z-b)<16))continue;
   heroes.push([x,y,z,22]);grove.push([x,z,22,false])
 }
 evergreen(T,t,grove,1.29,-.57,true);
 const stone=new T.Sphere(1,7,5),attr=stone.attributes.position;
 for(let i=0;i<attr.count;i++){let m=.78+rand()*.4;attr.setXYZ(i,attr.getX(i)*m,attr.getY(i)*m,attr.getZ(i)*m)}
 stone.computeVertexNormals();rock.repeat.set(1,1);
 const stones=new T.Instances(stone,new T.Lit({map:rock}),7300),node=new T.Node();let count=0;
 for(let i=0;i<7300;i++){
 let f=rand(),side=rand()<.5?-1:1,d=16.7+rand()**2*30,[x,z]=spot(f,d*side),y=ground(x,z);
 if((f>.395&&f<.43&&side<0)||(f>.795&&f<.83&&side>0)||side>0&&d<33&&Math.min(abs(f-.218),abs(f-.616),abs(f-.814))<.008||tarns.some(l=>distLake(x,z,l)<1)||y<0||x>0&&abs(z)<298||pads.some(a=>hypot(x-a.x,z-a.z)<a.r))continue;
 let m=min(d-15,.29+rand()**3*4.8);
 node.position.set(x,y-.23*m,z);node.scale.set(m,m*(.4+rand()*.7),m*.84);node.rotation.set(rand(),rand()*6,rand());node.updateMatrix();stones.setMatrixAt(count++,node.matrix)
 }
 stones.count=count;stones.receiveShadow=true;stones.castShadow=true;G.add(stones);
 const cableMat=new T.Lit({color:0x263343});
 const lift=[[-683,112,621],[-781,118,699],[-815,149,831]];
 const line=u=>{let k=u<.5?0:1,a=lift[k],b=lift[k+1],q=u*2-k;return a.map((v,i)=>v+(b[i]-v)*q+(i===1?27-7*sin(PI*q):0))};
 for(let j=0;j<=2;j++){let [x,y,z]=lift[j];h.cyl(G,.65,1.1,33,x,y+10.5,z,cableMat,10);h.box(G,8,.84,1,x,y+27,z,cableMat)}
 for(let i=0;i<36;i++)h.beam(G,line(i/36),line((i+1)/36),.21,cableMat,6);
 async function populate(){
 const {GLTFLoader}=await import('./GLTFLoader.js'),{Box3,Vector3}=await import('./three.module.js'),{KTX2Loader}=await import('./KTX2Loader.js'),{MeshoptDecoder}=await import('./meshopt_decoder.module.js');
 const loader=new GLTFLoader(),decoder=new KTX2Loader().setTranscoderPath(new URL('basis/',import.meta.url).href).detectSupport(renderer);
 loader.setKTX2Loader(decoder);loader.setMeshoptDecoder(MeshoptDecoder);
 const cache=new Map();
 async function place(file,x,y,z,width,yaw=0,height=false){
 if(!cache.has(file))cache.set(file,loader.loadAsync(new URL(file+(file==='glacier-waterfall'?'.gltf':'.glb'),import.meta.url).href));
 let obj=(await cache.get(file)).scene.clone(),box=new Box3().setFromObject(obj,true),size=box.getSize(new Vector3());
 obj.scale.multiplyScalar(width/(height?size.y:max(size.x,size.z)));obj.rotation.y+=yaw;
 box.setFromObject(obj,true);let c=box.getCenter(new Vector3());obj.position.add(new Vector3(x-c.x,y-box.min.y,z-c.z));
 obj.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true}});G.add(obj);return obj
 }
 const baseRock=new T.Lit({map:rock,color:0x91857e});
 const kit=portArt(T);
 for(const [f,side,amount] of [[.218,1,7],[.619,1,11],[.815,1,8]]){
   const r=t.sampleAt(f*t.totalLength),angle=Math.atan2(-side*r.right.x,-side*r.right.z);
   for(let j=0;j<amount;j++){
     const st=f+(j-amount/2)*.00106;
     let [x,z,roadY]=spot(st,side*25);
     const y=roadY+1.71;
     const facing=t.sampleAt(st*t.totalLength).right;
     const car=kit.get('taxi',(j+1)%6).clone();car.position.set(x,y+.31,z);car.rotation.y=Math.atan2(-facing.x,-facing.z);car.scale.setScalar(1.31);G.add(car);
     h.box(G,6.56,.52,9,x,y+.04,z,baseRock).rotation.y=car.rotation.y;
     const [px,pz]=spot(st,side*19.5);
     h.box(G,.31,1.75,.31,px,y+.44,pz,baseRock);
     const [xx,zz,yy]=spot(st+.00106,side*19.5);
     h.beam(G,[px,y+1,pz],[xx,yy+2.71,zz],.113,h.mat(0xa97841,'wood'),7)
   }
 }
 for(const [x,y,z,W,title,sub,rot] of [[-691,50,-234,23,'GLACIER','BOATHOUSE',-2.38],[-696,121,603,21,'GLACIER','GONDOLA',-2.61],[-251,49,750,20,'GLACIER','LAKE LODGE',2.74]]){
   const facade=h.group();facade.position.set(x,y,z);facade.rotation.y=rot;
   h.sign(facade,title,W,6,0,0,0,{bg:'#154639',fg:'#fff4cd',trim:'#e8b95a',sub});
   for(const d of [-1,1])h.box(facade,.56,14,.61,d*W*.42,-7,-.44,baseRock);
   G.add(facade)
 }
 const teak=h.mat(0x8c4a26,'wood'),linen=h.mat(0xfff3ce,'paint'),red=h.mat(0xeb2614,'paint');
 function terrace(x,y,z,yaw,w){
   const g=h.group();g.position.set(x,y,z);g.rotation.y=yaw;G.add(g);
   h.box(g,w,.68,10,0,0,0,teak);
   for(let i=-w/2+1;i<=w/2;i+=2){
     for(const d of [-1,1])h.cyl(g,.19,.25,12,i,-4.5,4.6*d,teak,8)
   }
   h.box(g,w,.23,.23,0,1.6,4.6,teak);
   for(let i=-w/2+4;i<w/2-1;i+=7){
    h.cyl(g,.14,.15,4.8,i,2.6,0,teak,9);
    h.cyl(g,.25,3.3,1.25,i,4.85,0,red,12);
    h.cyl(g,3.31,3.32,.3,i,4.16,0,linen,12);
    h.cyl(g,1.5,1.5,.24,i,1.38,0,teak,12);
    for(let j=0;j<4;j++)h.box(g,.88,.82,.88,i+2*cos(j*1.57),.74,2*sin(j*1.57),red)
   }
 }
 terrace(-705,39,-228,-2.78,31);
 terrace(-242,44.7,757,2.84,38);terrace(-211,47.5,792,2.8,29);
 terrace(-774,112,662,2.57,34);
 const stuff=houses.map(([id,x,y,z,w,yaw])=>{
  const slab=h.box(G,w*.97,27,w*.87,x,y-13.45,z,baseRock);slab.rotation.y=yaw;
  return place(id,x,y,z,w,yaw)
 });
 for(const [x,z,W,D,Y] of tarns){
  for(let j=0;j<2;j++)stuff.push(place('speedboat-lod0',x-12+28*j,Y-.56,z-19-25*j,11,-.63+j*.24))
 }
 for(const [x,y,z] of [[-713,37.35,-254],[-256,39.65,733]]){
   h.box(G,4,.87,36,x,y+.81,z,teak);
   for(let j=-16;j<=16;j+=4)for(let d of [-1,1])h.cyl(G,.18,.2,6,x+d*2,y-.4,z+j,teak,7);
   stuff.push(place('speedboat-lod0',x+6,y-.31,z,16,-.17))
 }
 stuff.push(place('glacier-waterfall',-461,-2,-122,72,2.43,true));
 for(const [x,y,z,H] of heroes)stuff.push(place('norway-spruce-lod1-sunlit',x,y-1,z,H,x,true));
 for(const [x,y,z,w] of [[-690,38,-215,36],[-246,40,769,28]]){
   h.box(G,w,.84,w,x,y+.28,z,baseRock);
   stuff.push(place('glacier-boathouse',x,y+.6,z,w,Math.PI),place('wooden-jetty-lod0',x-6,y-1.3,z-19,26,1.57),place('speedboat-lod0',x+8,y-.4,z-27,14,.6))
 }
 stuff.push(place('glacier-grandstand-hero',46,2,-30,88,-PI/2),place('glacier-grandstand-hero',46,2,61,88,-PI/2),place('glacier-grizzly-rearing-mascot',54,2,-160,64,-.54,true),place('glacier-pit-garage-warm',68,2,205,48,0),place('glacier-boathouse',-52,.25,221,24,PI/2));
 for(let j=0;j<3;j++){
 stuff.push(place('wooden-jetty-lod0',-79,-4,204+j*18,43,PI/2),place('speedboat-lod0',-89,-2.5,210+j*18,10,-1.6))
 }
 for(let [x,y,z] of [lift[0],lift[2]])stuff.push(place('gondola-station',x,y-2,z,29,PI));
 for(let j=0;j<9;j++)stuff.push(place('red-cable-car-gondola',0,0,0,9,0,true).then(car=>{
 const off=car.position.clone();motions.push(time=>{const [x,y,z]=line((j/9+time*.014)%1);car.position.set(x,y-9,z).add(off)})}));
 for(let j=0;j<15;j++){let [x,z]=spot((.987+j*.0025)%1,-22-rand()*19);if(z>16)stuff.push(place('norway-spruce-lod1-sunlit',x,ground(x,z)-1,z,13+rand()*11,rand()*6,true))}
 await Promise.all(stuff);decoder.dispose();t.updateScenery(0)
 }
 t.glacierSkyReady=Promise.all([...ready,populate()]);
}
