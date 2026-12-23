import {mirror} from './lake-mirror.js';
import {flowers} from './glacier/blooms.js';
import {sites,boards} from './pines-plan.js';
import {evergreen} from './evergreen.js';
import {artwork,stack} from './pines-craft.js';
import {buildPinesCommercial} from './pines-commercial.js';
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
export function buildPines(T,t,player){
 const group=t.group,updates=[],a=artwork(T,f=>updates.push(f)),{h,m,tex}=a;
 let seed=619;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const lake=-.28;
 function anchor(f,k){
 const r=t.sampleAt(f*t.totalLength),dir=new T.Vec(r.right.x,0,r.right.z).normalize(),p=r.pos.clone().addScaledVector(dir,k);
 return {x:p.x,z:p.z,y:r.pos.y+Math.sign(k)*13*r.right.y-.38,yaw:Math.atan2(dir.x,dir.z)+(k>0?Math.PI:0),f,k}
 }
 const bluff=(s,k)=>k>0?Math.exp(-(((s/t.totalLength-.833)*40)**2))*clamp((k-17)/24)*15+Math.exp(-(((s/t.totalLength-.213)*51)**2))*clamp((k-17)/31)*9:0;
 const ids=['stand','lodge','jack','marina','lodge','camp','marina','tower','camp','mill','truck','camp','marina','tower','lodge','camp'];
 const pads=sites.map(([name,f,k],i)=>{const id=ids[i],p=anchor(f,k);p.y+=bluff(f*t.totalLength,k);if(id==='marina')p.y=lake+.97;else if(id==='lodge'||id==='mill')p.y+=3.2;
 return {...p,name,id,r:[0,22,15,17,22,21,17,12,21,32,16,21,17,12,22,21][i]}});
 const signs=boards.map(([f,s])=>anchor(f,s*34));
 const rows=t.samples.filter((_,i)=>i%5===0);
 function closest(x,z){
 let best=Infinity,q;
 for(const r of rows){const dx=x-r.pos.x,dz=z-r.pos.z,d=dx*dx+dz*dz;if(d<best){best=d;q=r}}
 const dx=x-q.pos.x,dz=z-q.pos.z;
 const k=(dx*q.right.x+dz*q.right.z)/Math.cos(q.bank);
 return {d:Math.sqrt(best),k,r:q}
 }
 function terrain(x,z,q=closest(x,z)){
 const {r,k,d}=q,edge=r.pos.y+Math.min(14,Math.abs(k))*r.right.y*Math.sign(k)-.48;
 const roll=Math.sin(x*.024+z*.017)*.48+Math.sin(z*.043-x*.021)*.36+Math.cos(x*.113+z*.056)*.16;
 let y=edge+clamp((d-17)/22)*(roll*2+1);
 if(k>0){
 y+=Math.min(160,Math.max(0,d-25))*(.195+.12*roll+.07*Math.cos(x*.008));y=mix(y,186+31*Math.sin(x*.013+z*.008)+24*Math.sin(x*.024-z*.019)+20*roll+9*Math.sin(z*.104+x*.047)+6*Math.cos(x*.23-z*.15)+3*Math.sin(x*.34+z*.64),clamp((d-190)/316));
 if(x>0&&Math.abs(z)<205)y=mix(edge,y,clamp((d-60)/45));
 }else y=mix(y,lake-4,clamp((d-23-5*roll)/12));
 y+=bluff(r.s,k);
 if(d>15)for(const p of pads){
 if(!p.r)continue;
 const dx=x-p.x,dz=z-p.z;
 if(Math.abs(dx)>p.r+17||Math.abs(dz)>p.r+17)continue;
 const front=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw);
 const dist=p.id==='marina'?Math.max(Math.abs(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw)),15-front*2):Math.hypot(dx,dz);
 y=mix(y,p.y,clamp((p.r+12-dist)/11)*clamp((d-15)/4))
 }
 return y
 }
 t.groundAt=terrain;
 function surface(pos,uv,ix,material){
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 const mesh=h.mesh(group,geo,material);mesh.castShadow=false;return mesh
 }
 const land=new T.Lit({map:tex('shore'),color:0xb4c078}),water=tex('water'),blue=new T.Phong({map:water,color:0x68d8ff,shininess:55,specular:0x94daec});
 const lakeXYZ=[],lakeUV=[],lakeIX=[];
 for(let X=-1300;X<880;X+=200)for(let Z=-1340;Z<1470;Z+=200){
 const pos=[],uv=[],ix=[],wet=[];
 for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
 const x=X+5*i,z=Z+5*j,q=closest(x,z),y=terrain(x,z,q),n=pos.length/3;
 pos.push(x,y,z);uv.push(x/14,z/14);
 if(i*j){const face=[n-42,n-1,n,n-42,n,n-41];ix.push(...face);if(q.k<-20)wet.push(...face)}
 }
 surface(pos,uv,ix,land);
 if(wet.length){const n=lakeXYZ.length/3;lakeXYZ.push(...pos.map((v,i)=>i%3===1?lake:v));lakeUV.push(...uv.map(v=>v*.55));lakeIX.push(...wet.map(i=>i+n))}
 }
 mirror(T,surface(lakeXYZ,lakeUV,lakeIX,blue),group);
 updates.push(time=>water.offset.set(time*.012,time*.006));
 const sky=h.tex('pines-aerial-light',1024,512,(g,w,H)=>{const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#3764ae');grad.addColorStop(.63,'#6196dc');grad.addColorStop(.82,'#ffd6b1');grad.addColorStop(1,'#ffe4c8');g.fillStyle=grad;g.fillRect(0,0,w,H)});
 const dome=h.mesh(group,new T.Sphere(1050,96,40,0,Math.PI*2,0,Math.PI*.63),new T.Basic({map:sky,side:T.back,depthWrite:false,fog:false}));
 dome.castShadow=dome.receiveShadow=false;dome.renderOrder=-1;
 dome.onBeforeRender=(_r,_s,c)=>{dome.position.copy(c.position);dome.position.y-=12;dome.updateMatrixWorld(true)};
 dome.frustumCulled=false;
dome.material.onBeforeCompile=s=>{s.fragmentShader=`
        float mound(vec2 i){return fract(sin(dot(i,vec2(73.6,112.3)))*1321.);}
        float plume(vec2 p,float period){
         vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
         i.x=mod(i.x,period);vec2 b=vec2(mod(i.x+1.,period),i.y);
         vec4 a=vec4(mound(i),mound(b),mound(i+vec2(0.,1.)),mound(b+vec2(0.,1.)));
         return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
        }
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
        outgoingLight=pow(outgoingLight,vec3(1.04,1.09,1.02))*vec3(.89,1.04,1.16);
        float rim=smoothstep(.0,.082,min(vMapUv.x,1.-vMapUv.x));
        outgoingLight=mix(vec3(.044,.35,.79)+vec3(.23,.19,.11)*(1.-smoothstep(.2,.38,vMapUv.y)),outgoingLight,rim);
        vec2 aUv=vMapUv*vec2(48.,41.);
        float billow=plume(aUv,48.)*.51+plume(aUv*2.5,120.)*.28+plume(aUv*6.,288.)*.133+plume(aUv*14.,672.)*.077;
        float cloud=smoothstep(.52,.73,billow)*1.*smoothstep(.187,.248,vMapUv.y);
        outgoingLight=mix(outgoingLight,vec3(1.,.83,.68),cloud*.84);
        #include <opaque_fragment>`)};
    
 const forest=new Map(),trees=[];
 function tree(x,y,z,H,broad){
 if(closest(x,z).d<59)trees.push([x,z,H,broad]);const q=closest(x,z);
 if(q.k>0&&q.r.s>3215&&q.r.s<3360&&q.d<48)return;
 const key=[Math.floor(x/135),Math.floor(z/135),broad].join();
 if(!forest.has(key))forest.set(key,{pos:[],uv:[],ix:[],broad});
 const {pos,uv,ix}=forest.get(key),cols=broad?2:4,col=Math.floor(cols*rand()),width=H*(broad?1.02:.39),angle=rand()*Math.PI;
 for(let j=0;j<2;j++){
 const dx=Math.cos(angle+j*1.57)*width*.5,dz=Math.sin(angle+j*1.57)*width*.5,n=pos.length/3;
 pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+H,z+dz,x-dx,y+H,z-dz);
 const u=(col+.004)/cols,v=(col+.996)/cols;uv.push(u,0,v,0,v,1,u,1);ix.push(n,n+1,n+2,n,n+2,n+3)
 }
 }
 let count=0;
 for(let i=0;i<126000;i++){
 const x=rand()*1600-1200,z=rand()*2400-1200,q=closest(x,z),{d,k,r}=q;
 if(d<18||d>481||k<0&&d>25||d>165&&rand()>.48)continue;
 if(x>0&&x<63&&Math.abs(z)<158)continue;
 if(pads.some(p=>Math.sign(k)===Math.sign(p.k)&&d<Math.abs(p.k)+9&&p.f*t.totalLength-r.s>-27&&p.f*t.totalLength-r.s<135))continue;
 if(pads.some(p=>Math.abs(p.x-x)<p.r+4&&Math.hypot(p.x-x,p.z-z)<p.r+4))continue;
 if(signs.some(p=>Math.sign(k)===Math.sign(p.k)&&d<58&&Math.abs((p.f*t.totalLength-r.s)-48)<78))continue;
 const y=terrain(x,z,q);if(y<lake+.25)continue;
 const broad=rand()<.35,H=(broad?11:13)+rand()*(broad?11:20);
 if(k<0&&((r.s<231||r.s>3180&&r.s<3390||r.s>790&&r.s<940||r.s>1603&&r.s<1910)||rand()<.62||Math.sin(r.s*.029)>.28))continue;
 tree(x,y-1.7,z,H,broad);count++
 }
 for(const p of pads.filter(p=>p.id==='lodge'||p.id==='camp'))for(let i=0;i<20;i++){
 const angle=rand()*6.28,x=p.x+Math.cos(angle)*24,z=p.z+Math.sin(angle)*24,y=terrain(x,z);
 if(y>lake+.3&&closest(x,z).d>36&&signs.every(s=>Math.hypot(x-s.x,z-s.z)>86))tree(x,y-1.4,z,9+14*rand(),rand()<.38);
 }
 for(const [cx,cz,R] of [[-298,-245,71],[-170,-480,37],[-395,244,86],[-145,461,45],[-158,60,48]]){
 const isle=h.ell(group,R,10,R*1.52,cx,lake-6,cz,land,30);
 const v=isle.geometry.attributes.position;
 for(let i=0;i<v.count;i++){const x=v.getX(i),z=v.getZ(i),r=1+.14*Math.sin(7*x+3*z)+.08*Math.cos(z*13);v.setXYZ(i,x*r,v.getY(i),z*r)}
 isle.geometry.computeVertexNormals();
 for(let i=0;i<R*2;i++){const angle=rand()*6.283,k=Math.sqrt(rand())*.61;tree(cx+R*k*Math.sin(angle),lake-7+10*Math.sqrt(1-k*k),cz+1.52*R*k*Math.cos(angle),12+21*rand(),rand()<.25)}
 }
 for(let i=0;i<141;i++){
  const f=i/141,side=i%4===1?-1:1,p=anchor(f,side*(21+rand()*5));
  if(pads.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+7)||signs.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<36))continue;
  if(side<0&&(f>.79&&f<.85||f>.19&&f<.24||f<.059||f>.4&&f<.48))continue;const y=terrain(p.x,p.z);if(y>0)tree(p.x,y-.9,p.z,16+rand()*14,i%3===0)
 }
 for (const f of [.003,.195,.199,.209,.21,.213,.39,.402,.409,.596,.598,.602,.796,.798]){
   const p=anchor(f,(f<.02||f>.193&&f<.201||f>.79)?-21:21);
   if(pads.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<b.r+1))continue;
   tree(p.x,terrain(p.x,p.z)-1,p.z,29+rand()*8,f<.02||f>.8);
 }
 for(let i=0;i<83;i++){
   const f=(i%2?.204:.81)+.035*rand(),p=anchor(f,21+rand()*13),y=terrain(p.x,p.z);
   if(pads.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r-1))continue;
   const granite=h.ell(group,1+rand()*3.4,1+rand()*4,1+rand()*3.5,p.x,y-.68,p.z,m.stone,9);granite.rotation.set(i*.53,i,i*.67)
 }
 evergreen(T,t,trees,1.49,-1.15);
 const mats=['spruce','maples'].map(id=>new T.Basic({map:tex(id),side:T.double,alphaTest:.38}));
 for(const b of forest.values()){const obj=surface(b.pos,b.uv,b.ix,mats[+b.broad]);obj.castShadow=true}
 t.pinesLandscape={trees:count};
 t.pinesMainObjects=pads;
 for(const p of pads.slice(1)){
 const g=a.get(p.id).clone();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw+(p.id==='jack'?.89:p.id==='mill'?.47:p.id==='lodge'?-.3*Math.sign(-p.k):0);if(p.id==="camp"&&p.f===.818)g.scale.setScalar(1.04);if(p.id==="tower"&&p.k>0)g.scale.setScalar(.95);if(p.id==='mill')g.scale.setScalar(1.28);if(p.id==='lodge')g.scale.setScalar(p.f<.02?.72:1.12);if(p.id==='marina')g.scale.setScalar(1.13);g.name=p.name;
 if(p.id==='lodge'||p.id==='camp'||p.id==='mill'){
 for(let j of [-1,1]){
 let spot=anchor(p.f+.008*j,Math.sign(p.k)*53);
 if(p.f===.818||spot.k<0||pads.some(b=>b!==p&&Math.hypot(b.x-spot.x,b.z-spot.z)<b.r+11))continue;
 const cabin=a.get('lodge').clone();cabin.scale.setScalar(.72);
 const y=terrain(spot.x,spot.z);cabin.position.set(spot.x,y-.7,spot.z);cabin.rotation.y=spot.yaw+j*.18;group.add(cabin);h.cyl(group,14,16,5,spot.x,y-3.23,spot.z,m.stone,18)
 }}
 if(p.id==='mill'){const orig=a.get('mill');orig.scale.copy(g.scale);orig.position.copy(g.position);orig.rotation.copy(g.rotation);group.add(orig)}else group.add(g);
 if(p.id!=='marina')h.cyl(group,p.r,p.r+3,4,p.x,p.y-2.03,p.z,m.stone,24);
 }
 for(const [f,k,sz,angle] of [[.041,-51,1.67,.22],[.053,-66,1.37,.32],[.242,-74,1.66,.13],[.234,-97,1.4,.83],[.422,-61,1.68,-.59],[.445,-80,1.67,-.38],[.458,-71,1.75,.27],[.848,-70,1.71,.57]]){
  const p=anchor(f,k),b=a.get('sail').clone();b.position.set(p.x,lake,p.z);b.rotation.y=p.yaw+angle;b.scale.setScalar(sz);group.add(b);
 }
 for(const [f,k,rows] of [[.609,26,0],[.612,26,4],[.616,24,4],[.628,25,6],[.633,26,0],[.637,25,4]]){
   const p=anchor(f,k),yard=h.group();yard.position.set(p.x,terrain(p.x,p.z),p.z);yard.rotation.y=p.yaw+.67;
   if(rows)stack(h,yard,m,0,0,rows,10);
   else{const truck=a.get('truck').clone();truck.rotation.y=.88;truck.position.set(7,0,5.5);yard.add(truck)}
   h.box(yard,13,2.2,13,0,-1.1,0,m.stone);group.add(yard)
 }
 for(const [x,z] of [[-151,-656],[-265,-487],[-455,-268],[-225,260],[-168,606],[-342,473]]){
 const b=a.get('sail').clone();b.scale.setScalar(1.36);b.position.set(x,lake,z);b.rotation.y=rand()*3;group.add(b);updates.push(time=>b.rotation.z=Math.sin(time+x)*.034)
 }
 // Granite ledges and weathered shore rocks follow the bank and stop at building pads.
 const stoneGeo=new T.Sphere(1,8,5),v=stoneGeo.attributes.position;
 for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i),z=v.getZ(i);v.setXYZ(i,x+.17*y,Math.min(.74,y)*(.86+.15*Math.cos(x*6+z)),z+.11*x)}
 stoneGeo.computeVertexNormals();
 for(let j=0;j<42;j++){
 const rocks=[],obj=new T.Node();
 for(let k=0;k<14;k++){
 const f=(j+rand())/42,side=rand()<.65?1:-1,far=side>0?20+rand()*10:21;
 if(pads.some(p=>Math.abs(p.f-f)<.012))continue;
 for(let i=0;i<9;i++){
 const p=anchor(f+rand()*.003,side*(far+rand()*4)),y=terrain(p.x,p.z),R=side>0?.5+rand()*3.6:.45+rand()*1.4;
 obj.position.set(p.x,y-.18,p.z);obj.rotation.set(.22*rand(),6*rand(),.28*rand());obj.scale.set(R*1.32,R*(.45+rand()*.66),R);obj.updateMatrix();rocks.push(obj.matrix.clone())
 }
 }
 if(rocks.length){const batch=new T.Instances(stoneGeo,m.stone,rocks.length);rocks.forEach((v,i)=>batch.setMatrixAt(i,v));batch.castShadow=batch.receiveShadow=true;batch.computeBoundingSphere?.();group.add(batch)}
 }
 flowers(T,group,h,(f,d)=>{const u=anchor(f,d);return [u.x-500,u.z]},(x,z)=>terrain(x+500,z),h.rng(582));group.children.at(-1).position.x=500;
 buildPinesCommercial(T,t);
 t.pinesSkyReady=Promise.all(a.pending);
 let time=0;t.updateScenery=(dt)=>{time+=Number.isFinite(dt)?dt:0;for(const fn of updates)fn(time)};
}

