import {canyonArt} from './redrock-craft.js?ridge=1';
import {sites,boards} from './redrock-plan.js';
import {buildRedrockCommercial} from './redrock-commercial.js';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*clamp(t);
export function buildRedrock(T,t){
 const updates=[],a=canyonArt(T,fn=>updates.push(fn)),{h,get,tex}=a,G=t.group,L=t.totalLength;
 const {sin,cos,PI,hypot,abs}=Math,rand=h.rng(76451);
 const rows=t.samples.filter((_,i)=>i%3===0);
 function closest(x,z){
 let r,min=Infinity;for(const b of rows){const dx=x-b.pos.x,dz=z-b.pos.z,d=dx*dx+dz*dz;if(d<min){min=d;r=b}}
 const k=((x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z)/cos(r.bank);
 return {r,d:Math.sqrt(min),k}
 }
 const edge=(r,k)=>r.pos.y+Math.max(-13.65,Math.min(13.65,k))*Math.tan(r.bank)-.45;
 function at(f,k){
 const r=t.sampleAt((1+f)%1*L),dir=Math.atan2(r.right.x,r.right.z);
 return {x:r.pos.x+sin(dir)*k,z:r.pos.z+cos(dir)*k,y:edge(r,k),yaw:dir+(k>0?PI:0),f,k}
 }
 const layouts=[['stands',0],['rattler',20,1.22,1.32],['trading',22,-.53,1.32],['mesa',0,.2,.82],['motel',29,.68,1.37],['mesa',0,0,.61],['mine',29,1.03,1.64],['stall',17,-.62,1.38],['mesa',0,.2,.78],['arch',0,1.11,1.14],['hoodoos',0,.1,.94],['mesa',0,0,.77],['motel',26,.57,1.12],['parking',0],['trail',0]];
 const pads=sites.map(([name,f,k],i)=>{const [id,R,turn=0,scale=1]=layouts[i],q=at(f,k);return {...q,id,name,R,scale,yaw:q.yaw+turn}});
 for(const [f,id,k,scale,n] of [[.246,"stall",-36,1.41,0],[.269,"stall",-44,1.23,3],[.827,"stall",-38,1.31,1],[.872,"trading",-51,1.47,0],[.209,'stall',48,1.31,1],[.255,'trading',46,1.77,0],[.279,'stall',43,1.63,2],[.82,'trading',51,1.62,0],[.87,'stall',51,1.51,2],[.893,'stall',51,1.34,0],[.034,'stall',-54,1.32,1],[.455,'stall',-41,1.19,1]]){
  const q=at(f,k);pads.push({...q,id,name:id+' court '+f,R:id==='trading'?26:19,scale,n,yaw:q.yaw+(k>0?.39:-.4)})
 }
 for(const p of pads)if(p.k>0&&['trading','motel','stall'].includes(p.id))p.y+=p.id==='motel'?6.4:4.9;
 for(const p of pads)if(p.k<0&&(p.id==="stall"||p.id==="trading")&&p.f>.1&&p.f!==.422){p.y+=2.85;p.yaw-=.46};
 const wash=z=>-151+16*sin(z*.024)+23*sin(z*.009);
 function ground(x,z,q=closest(x,z)){
 const {r,k,d}=q,base=edge(r,k),noise=.38*sin(x*.068+z*.021)+.27*sin(z*.09-x*.044)+.2*cos(x*.173+z*.115)+.15*sin(z*.27+x*.025);
 let y=base-1.03*clamp((16-d)/4);
 if(d<16)return y;
 if(k>0){
 const ramp=clamp((d-19)/52)*(1-.74*clamp((z-95)/65)*clamp((477-z)/76)*clamp((-295-x)/60));
 y+=ramp*(noise*5+(d-25)*(.148+.08*sin(z*.027+x*.023)));
 y=mix(y,-16,(d-164)/132);
 if(x>0&&abs(z)<250)y=mix(y,-.43,clamp((242-abs(z))/46)*clamp((210-x)/35));
 }else{
 const valley=5.4+.018*(-x-146)+noise*2.7-2.5*clamp(1-abs(x-wash(z))/14);
 y=mix(y,valley,(d-20)/55)
 }
 for(const p of pads){
 if(!p.R||abs(x-p.x)>p.R+14||abs(z-p.z)>p.R+14)continue;
 y=mix(y,p.y,clamp((p.R+14-hypot(x-p.x,z-p.z))/13)*clamp((d-16)/4))}
 return y
 }
 t.groundAt=ground;t.redrockMainObjects=pads;
 function geometry(pos,uv,ix,norm,colors){
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);
 if(colors)geo.setAttribute('color',new T.Attribute(colors,3));if(norm)geo.setAttribute('normal',new T.Attribute(norm,3));else geo.computeVertexNormals();return geo
 }
 G.children.at(-1).material.color.setHex(0xb76b48);
 const gravel=tex('gravel'),land=new T.Phong({map:gravel,specular:0x261912,bumpMap:gravel,bumpScale:.09,vertexColors:true});
 for(let X=-1260;X<900;X+=180)for(let Z=-1260;Z<1260;Z+=180){
 const pos=[],uv=[],ix=[],c=[];
 for(let j=0;j<=45;j++)for(let i=0;i<=45;i++){
 const x=X+4*i,z=Z+4*j,n=pos.length/3,q=closest(x,z),y=ground(x,z,q);
 pos.push(x,y,z);uv.push(x/17+.1*sin(z*.18),z/17+.12*cos(x*.25));
 const shade=.98+.12*sin(x*.06+z*.11)+.09*sin(x*.27-z*.08),w=clamp(1-abs(x-wash(z))/14)*clamp((315-abs(z))/56);
 c.push(shade*1.09+w*.5,shade*1.2+w*.95,shade*1.06+w*.8);
 if(i*j)ix.push(n-47,n-1,n,n-47,n,n-46)}
 const tile=h.mesh(G,geometry(pos,uv,ix,null,c),land);tile.castShadow=false}
 const sky=tex('sky');sky.repeat.set(2,1.31);sky.offset.y=-.215;sky.wrapT=1001;
 const dome=h.mesh(G,new T.Sphere(1720,96,48,0,PI*2,0,PI*.63),new T.Basic({map:sky,side:T.back,depthWrite:false,fog:false}));
 // Sample only clear sky above the old horizon, even on banked descents.
 const uv=dome.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(.204,uv.getY(i)));
 dome.castShadow=dome.receiveShadow=dome.frustumCulled=false;dome.renderOrder=105;
 dome.onBeforeRender=(_r,_s,c)=>{dome.position.copy(c.position);dome.updateMatrixWorld(true)};
 // Retain the rock strata's vertex shading when combining same-material parts.
 const prototypes=new Map(),batches=new Map(),counts={};
 function parts(model){
 if(prototypes.has(model))return prototypes.get(model);
 const byMat=new Map();model.updateMatrixWorld(true);
 model.traverse(b=>{
 if(!b.isMesh)return;
 const mat=b.material,src=b.geometry.clone().applyMatrix4(b.matrixWorld),{position:v,normal:n,uv:u,color:c}=src.attributes;
 if(!byMat.has(mat))byMat.set(mat,{pos:[],norm:[],uv:[],ix:[],colors:c?[]:null});
 const out=byMat.get(mat),base=out.pos.length/3;
 for(let i=0;i<v.count;i++){out.pos.push(v.getX(i),v.getY(i),v.getZ(i));out.norm.push(n.getX(i),n.getY(i),n.getZ(i));out.uv.push(u?.getX(i)||0,u?.getY(i)||0);if(c)out.colors.push(c.getX(i),c.getY(i),c.getZ(i))}
 for(let i=0;i<(src.index?.count??v.count);i++)out.ix.push(base+(src.index?src.index.getX(i):i));src.dispose()});
 const list=Array.from(byMat,([mat,b])=>[geometry(b.pos,b.uv,b.ix,b.norm,b.colors),mat]);prototypes.set(model,list);return list
 }
 function place(id,p,n=0,s=1){
 const model=get(id,n);counts[id]=(counts[id]||0)+1;
 const node=new T.Node();node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw;node.scale.setScalar(s);
 if(id==='ridge')node.scale.set(s*1.41,s*(.74+(n%4)*.12),s);
 if(id==='mesa')node.scale.y*=.56;node.updateMatrix();
 const size=id==='car'?500:210,key=[model.id,Math.floor(p.x/size),Math.floor(p.z/size)].join();
 if(!batches.has(key))batches.set(key,{model,list:[],id});batches.get(key).list.push(node.matrix)
 }
 const point=(x,z,yaw=0,y=ground(x,z))=>({x,z,yaw,y});
 const on=(f,k)=>{const p=at(f,k);p.y=ground(p.x,p.z);return p};
 const pathMat=new T.Lit({map:gravel,color:0xfce2a5,side:T.double}),pavement=new T.Lit({color:0x68504a,side:T.double});
 function ribbon(fn,width,mat,N){
 const pos=[],uv=[],ix=[];
 for(let i=0;i<=N;i++){
 const p=fn(i/N),q=fn((i+.01)/N),theta=Math.atan2(q.z-p.z,q.x-p.x);
 for(const k of [-.5,.5]){const x=p.x-k*width*sin(theta),z=p.z+k*width*cos(theta);pos.push(x,ground(x,z)+.19,z);uv.push(k,i*.21)}
 const n=i*2;if(i)ix.push(n-2,n-1,n,n-1,n+1,n)}
 h.mesh(G,geometry(pos,uv,ix),mat).castShadow=false}
 const road=(x,z,X,Z,w)=>ribbon(f=>({x:x+(X-x)*f,z:z+(Z-z)*f}),w,pavement,Math.ceil(hypot(X-x,Z-z)/3));
 ribbon(f=>({x:wash(f*544-272),z:f*544-272}),6,pathMat,252);
 for(const p of pads){
 if(['stands','parking','trail'].includes(p.id))continue;
 const obj=get(p.id,p.id==='mesa'?Number(p.f>.29):p.n||0).clone();
 const b=['mine','rattler'].includes(p.id)?get(p.id):obj;
 const base=p.R?p.y:ground(p.x,p.z);
 b.position.set(p.x,base,p.z);b.rotation.y=p.yaw;b.scale.setScalar(p.scale);b.name=p.name;G.add(b);
 if(p.R){const foundation=h.cyl(G,p.R,p.R+2,3,p.x,base-1.53,p.z,pathMat,36);foundation.castShadow=false;
 if(p.k<0)road(p.x-10,p.z,wash(p.z),p.z,4.6);
 else if(p.id!=='rattler')ribbon(f=>at(p.f+(f-.5)*.068,68),6,pathMat,80)}
 }


 // Map site 26. The valley walls stay fixed in world space as the camera moves.
 const ridgeRandom=h.rng(32464);
 for(const [ring,N,rx,rz] of [[0,29,628,830],[1,37,887,1090]]){
 for(let i=0;i<N;i++){
 const angle=2*PI*(i+.29*ring+.17*ridgeRandom())/N;
 const x=-193+rx*sin(angle),z=rz*cos(angle),swell=.5+.5*cos(angle*5+.7+ring);
 const gap=1-.63*clamp(1-Math.abs(angle-5.94)/.54);
 const scale=gap*(ring?.71+.75*ridgeRandom():.52+.48*swell+.24*ridgeRandom());
 if(i%5===2&&ring===1)continue;
 const q=point(x,z,angle+PI+(ridgeRandom()-.5)*.63,-12);
 place(i%5===3?'hoodoos':'ridge',q,(i+ring*3)%6,scale*(i%5===3?2.85:1));
 }}
 for(const [x,z,s,v] of [[-651,228,1.37,0],[-543,277,.79,1],[-795,302,1.74,2],[-481,345,.64,3]]){
   place('ridge',point(x,z,2.9,-12),v,s)
 }
 // Short strips of tilted sedimentary rock break up the shoulders.
 for(const [f,k,s] of [[.057,-119,.36],[.137,-92,.49],[.183,127,.73],[.281,142,.92],[.377,155,.71],[.488,174,.60],[.554,137,.45],[.616,-145,.34],[.704,154,.72],[.78,142,.44],[.911,186,.63]]){
 const p=on(f,k);p.yaw+=rand()*1.3;place('mesa',p,f>.5?1:0,s)}
 for(const [f,k,s] of [[.29,139,.48],[.355,-103,.38],[.473,137,.51],[.733,182,.64],[.91,-132,.34]]){
 const p=on(f,k);p.yaw+=.54;place('hoodoos',p,0,s)}
 const reserved=(x,z,r)=>pads.some(p=>p.R&&hypot(x-p.x,z-p.z)<p.R+r)||x>0&&x<186&&abs(z)<199||abs(x-wash(z))<5&&abs(z)<274;
 const clearSign=(f,k)=>boards.some(([b,s])=>s===Math.sign(k)&&((b-f+1.008)%1)<.065&&abs(k)<51);
 function inView(f,k){return clearSign(f,k)||pads.some(p=>p.k*k>0&&p.id!=='stands'&&((p.f-f+1.007)%1)<.062&&abs(k)<abs(p.k)+3)}
 for(let j=0;j<374;j++){
 const f=j/374,k=(j%3?1:-1)*(37+rand()*90),p=on(f,k),s=.28+rand()*1.03;
 if(k>0&&(f>.54&&f<.695||f>.075&&f<.166)||reserved(p.x,p.z,9*s)||inView(f,k)||abs(k)<s*13+18)continue;
 p.yaw+=rand()*6;place('crag',p,j%3,s)}
 // Distinct bands of saguaros, red boulders and low vegetation.
 for(const side of [-1,1])for(let i=0;i<980;i++){
 const f=i/980,k=side*(20+rand()*53),p=on(f,k);
 if(reserved(p.x,p.z,1)||p.x>0&&abs(p.z)<160)continue;
 const u=rand();p.yaw+=rand()*6.283;
 if(u<.18&&!inView(f,k))place('cactus',p,i%3,.57+rand()*.83);
 else if(u<.26&&abs(k)>24)place('pear',p,i%2,.6+rand()*.78);
 else if(u<.48)place('yucca',p,i%2,.57+rand()*.81);
 else place('stone',p,i%3,.63+rand()*Math.min(3.4,(abs(k)-16)*.49))}
 for(let j=0;j<5090;j++){
 const f=rand(),k=(j%2?1:-1)*(17.5+rand()**2*114),p=on(f,k);
 if(reserved(p.x,p.z,0))continue;
 p.yaw+=rand()*6;p.y-=.05;
 if(j%4===0)place('stone',p,j%3,.35+rand()*1.48);
 else place('brush',p,j%3,.46+rand()*1.4)}
 for(let j=0;j<610;j++){
 const z=rand()*490-245,x=wash(z)+(j%2?1:-1)*(6+rand()*42);
 if(reserved(x,z,2)||closest(x,z).d<23)continue;
 const obj=point(x,z,rand()*6);
 if(j%18===0)place('cactus',obj,j%2,.8);
 else if(j%4===0)place('stone',obj,j%3,1+rand()*2.7);
 else place('brush',obj,j%3,.84+rand()*.87)}
 for(const [f,k] of [[.118,43],[.183,-44],[.274,51],[.516,-43],[.702,46],[.898,46],[.976,-39]]){
 const p=on(f,k);place('garden',p,0,.89)}
 // Visitor loop, concourse and marked rows on the flat outside of the front stretch.
 // Span the plateau behind the live hoist with a timber ore chute and loaded carts.
 const mine=get('mine'),timber=h.mat(0x97502a,'wood'),iron=h.mat(0x534840,'metal');
 for(const x of [-7,-11,-15]){
 const y=9+x*.47;
 for(const z of [-1.5,1.5]){
 h.box(mine,.29,y+2,.29,x,(y-2)/2,z,timber);
 h.beam(mine,[x,y,z],[x+4,-1,z],.14,timber,6);
 h.beam(mine,[x,y,z],[x+4,y+1.88,z],.36,timber,6)}
 h.box(mine,4.45,.35,3,x+2,y+.74,0,iron).rotation.z=.44
 }
 for(const x of [-8,-3,2]){
 h.box(mine,4,1.6,2.4,x,1.43,7,iron);
 for(const k of [-1,1])h.cyl(mine,.56,.56,2.65,x+k*1.2,.56,7,timber,12).rotation.x=PI/2;
 for(let i=-1;i<=1;i++)h.ell(mine,.84,.68,.91,x+i,2.11,7,h.mat(0xb06734,'stone'),7)
 }
 for(const z of [5.95,8.05])h.box(mine,16,.21,.18,-3,.07,z,iron);
 const pad=h.box(G,91,1.1,325,115,-.9,0,pavement);
 road(199,39,52,39,8);road(57,-182,57,185,8);
 road(57,-148,182,-148,6);road(57,151,182,151,6);
 for(let i=0;i<11;i++){
 const z=-136+i*27;h.cyl(G,.09,.18,7,51,3,z,iron,7);
 h.box(G,2.6,.15,.2,51,6.52,z,iron);h.box(G,1.1,.35,.6,49.9,6.45,z,timber)
 }
 for(let i=0;i<6;i++)for(let j=0;j<94;j++){
 const x=78+i*15,z=-155+j*3.33;
 if(abs(z-39)<6||abs(z-151)<5||abs(z+148)<5||j%25<3||rand()<.045)continue;
 place('car',point(x,z,i%2?PI/2:-PI/2,-.33),Math.floor(rand()*6))}
 for(const z of [-116,-48,4,79,122])place('stall',point(64,z,-PI/2,-.42),z>0?1:0,.9);
 for(const [f,k] of [[.022,-43],[.077,-39],[.188,54],[.263,43],[.405,45],[.489,48],[.617,43],[.813,43],[.886,44],[.977,-45]]){
 const p=on(f,k);if(clearSign(f,k)||pads.some(v=>v.R&&hypot(v.x-p.x,v.z-p.z)<v.R+10))continue;
 place('stall',p,k>0?1:0);for(const offset of [-.006,-.003,0,.003,.006]){
 const q=on(f+offset,k-Math.sign(k)*9);place('car',q,Math.floor(6*rand()))}}
 for(const p of pads.filter(x=>['motel','mine','trading','stall'].includes(x.id))){
 for(let j=-4;j<=4;j++){if(abs(j)<2)continue;
 const x=p.x+sin(p.yaw)*15+cos(p.yaw)*j*3.65,z=p.z+cos(p.yaw)*15-sin(p.yaw)*j*3.65;
 if(closest(x,z).d>20)place('car',point(x,z,p.yaw),Math.floor(rand()*6))}}
 for(const [start,end] of [[.207,.273],[.821,.897]]){
    ribbon(f=>at(start+(end-start)*f,28.5),8,pathMat,70);
    for(let s=start*L;s<end*L;s+=4.6){
      if(rand()<.15)continue;
      const p=on(s/L,28.5);
      p.y+=.22;p.yaw+=.45;
      place("car",p,Math.floor(rand()*6),1.05)
    }
 }
 // Dune grasses and blooming yuccas alongside the pit approach and overlooks.
 for(let i=0;i<600;i++){
 const f=rand(),k=(i%2?1:-1)*(17.2+rand()*6);
 if(k>0&&(f<.09||f>.93))continue;
 const p=on(f,k);p.yaw+=rand()*6;
 place(i%9===0?'yucca':'brush',p,i%2,.63+rand()*.93)}
 for(const {model,list,id} of batches.values())for(const [geo,mat] of parts(model)){
 const b=new T.Instances(geo,mat,list.length);list.forEach((v,i)=>b.setMatrixAt(i,v));b.name=id;b.castShadow=id!=='brush';b.receiveShadow=true;b.computeBoundingSphere?.();G.add(b)}
 buildRedrockCommercial(T,t);
 t.redrockLandscape=counts;t.redrockSkyReady=Promise.all(a.pending);
 let time=0;t.updateScenery=dt=>{time+=Number.isFinite(dt)?dt:0;for(const fn of updates)fn(time)};
}

