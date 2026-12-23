import {stampedeOakModels,stampedePlantModels} from '../stampede-landscape-art.js';
import {proof as tent} from './booth.js';
import {batch as tentBatch} from './urban-forms.mjs';
import {flowers} from '../glacier/blooms.js';
import {pavilion} from './stall.js';
import {createTrackKit} from './kit.mjs';
import build from './crown.mjs';
import {buildCrownCommercial} from './ads.js';
import {boards} from './plan.js';
import {portArt} from '../liberty-craft.js';
export function buildCrown(T,t){
 const kit=createTrackKit(T,t,'crown'),{h,point,groundAt,nearest,rand}=kit;
 const g=t.group,L=t.totalLength,art=portArt(T),pending=[...art.pending];
 function texture(path){const im=new Image(),tex=new T.Texture(im);tex.colorSpace=T.srgb;tex.anisotropy=8;
 pending.push(new Promise((ok,no)=>{im.onload=()=>{tex.needsUpdate=true;ok()};im.onerror=no;im.src='assets/'+path+'.png'}));return tex}
 const occupied=[];
 const pad=new T.Lit({color:0x625462});
 const ink=new T.Basic({color:0xffdb84});
 const mount=kit.mount;
 kit.mount=(name,f,s,k,r,b,opt)=>{
 if(name.includes("championship trophy")){opt.scale=1.15;k=35;f=.078;s=1;opt.y=5}
 if(/diner|garage|restaurant|workshop|Souvenir|terrace/i.test(name)){
  if(s===1)k=Math.max(81,k);opt.y=Math.max(.25,t.sampleAt(f*L).pos.y-point(f,s,k).y+.4);
  opt.scale=1.21;opt.lookback=60
 }
 const obj=mount(name,f,s,k,r,b,opt);if(!obj)return;
 const p=obj.position;
 occupied.push([p.x,p.z,r*(opt.scale||1)]);
 if(!/pine|woodland/i.test(name)){
 h.box(obj,r*1.85,11,r*1.06,0,-5.51,0,pad);
 for(const a of [-1,1])h.box(obj,.2,.085,r*.94,r*.87*a,.01,0,ink)
 }
 return obj};
 build(kit);
 const add=(idx,name,f,s,k,r)=>{const obj=kit.t.newTrackArt.records[idx];kit.mount(name,f,s,k,r,g.getObjectByName(obj.name).clone(),{lookback:42})};
 add(4,'Team pit workshops',.38,-1,70,34);add(6,'Infield fan village',.81,-1,69,35);
 add(1,'Victory Lane restaurant',.647,-1,52,26);add(4,'Backstretch garages',.52,1,59,34);
 add(6,'Campground west row',.77,1,71,35);add(6,'Campground east row',.71,1,74,35);
 add(1,'Souvenir stand',.275,1,53,26);
 add(4,'Victory Lane paddock garages',.487,-1,63,34);add(6,'Championship motorhomes',.26,-1,55,35);
 add(6,'Team transporters',.14,-1,58,35);add(6,'Fan campground',.858,-1,58,35);
 add(1,'Speed shop terrace',.338,-1,48,26);
 add(4,'Team row south',.58,1,62,34);
 add(6,'North Carolina fans',.91,-1,44,35);
 const plazaCars=Array.from({length:6},()=>[]);const kiosks=[0,1,2,3].map(i=>pavilion(h,i));
 const zones=[[0.016, -1], [0.182, -1], [0.251, 1], [0.313, -1], [0.398, 1], [0.465, -1], [0.557, 1], [0.66, 1], [0.751, -1], [0.888, -1],[.231,-1],[.435,1],[.646,-1],[.793,-1],[.218,-1],[.289,-1],[.408,-1],[.692,-1],[.854,-1],[.837,-1],[.952,-1],[.97,-1],[.215,1],[.233,1],[.254,-1],[.108,-1],[.435,-1],[.452,1],[.467,1],[.609,-1],[.643,1],[.631,1],[.618,1],[.812,1],[.83,1],[.845,1],[.856,1],[.868,-1],[.085,-1],[.265,1],[.28,-1],[.266,-1],[.891,-1],[.9,-1],[.912,-1],[.665,-1],[.688,1],[.447,-1]];
 for(const [idx,[f,side]] of zones.entries()){
   const h0=t.sampleAt(f*L).pos.y;
   for(let j=-1;j<=1;j++){
     const station=f+j*.0125,u=point(station,side,37);
     if((idx>=10&&j!==0)||boards.some(([b,s])=>s===side&&Math.abs(b-station)<.0065))continue;
     const model=kiosks[idx===27?3:idx===11?2:(idx+j+4)%4].clone(),lift=Math.max(.65,t.sampleAt(station*L).pos.y+Math.max(0,t.sampleAt(station*L).right.y*side*21)-u.y+.55);
     const obj=kit.mount('Concession court '+idx+' bay '+(j+2),station,side,37,10.25,model,{scale:1.36+idx%3*.08,y:lift,lookback:38});
     if(!obj)continue;
     h.box(obj,18,3+lift/1.29,11,0,-1.51-lift/2.58,0,h.mat(0x984c2a,'wood'));
     if(idx%3!==1&&!(side<0&&t.sampleAt(station*L).right.y>.15)){
       const n=idx%6;obj.updateMatrixWorld(true);
       for(const a of [-1,1]){
         const b=new T.Node();b.position.set(a*5.78,.14,7.18);b.rotation.y=a*.55;b.scale.setScalar(.96);b.updateMatrix();
         plazaCars[(n+(a>0?1:0))%6].push(obj.matrixWorld.clone().multiply(b.matrix))
       }
       h.box(obj,17.95,4+lift,6.0,0,-1.91-lift*.5,7.04,pad);
       for(let x of [-8.1,-3.9,3.9,8.1])h.box(obj,.11,.035,4.25,x,.124,7.08,ink)
     }
     for(const side of [-1,1])for(let a=0;a<2;a++){h.box(obj,5.25,.18,.17,side*6.2,.72+a*.52,5.21,h.mat(0xffcf8a,"wood"));h.box(obj,.23,1.66,.23,side*(3.65+5*a),.72,5.23,h.mat(0x723123,"wood"))}for(let n=0;n<5;n++)h.box(obj,7,.27,3.4-n*.55,0,-1.21+n*.26,6.9-n*.275,h.mat(0xd6a564,'wood'));
   }
 }
 for(let [i,f] of [.213,.22,.227,.234,.241,.809,.816,.823,.83,.837,.613,.62].entries()){
 let pos=point(f,-1,22.5),y=Math.max(pos.y,t.sampleAt(f*L).pos.y-1.3);
 let o=tentBatch(T,h,tent(T,i%4));kit.mount('Concession court tent '+i,f,-1,22.5,5.4,o,{lookback:16,y:y-pos.y,scale:1.12});
 h.box(o,9.9,4,10.45,0,-2,0,h.mat(0x934f23,'wood'))
 }
 const groups=plazaCars;
 const car=(x,y,z,a,n)=>{let b=new T.Node();b.position.set(x,y,z);b.rotation.y=a;b.updateMatrix();groups[n].push(b.matrix)};
 for(const [x,z,n,m] of [[70,0,7,63],[-147,9,6,47],[-282,36,5,39]]){
 const y=groundAt(x,z);
 h.box(g,n*10,4,m*3.55,x,y-1.86,z,pad);
 occupied.push([x,z,-n*5,m*1.78]);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(j%18!==0&&rand()<.94)car(x+10*(i-(n-1)/2),y+.17,z+(j-(m-1)/2)*3.5,(i%2?1:-1)*1.57,Math.floor(rand()*6))
 }
 for(const [i,[f,s]] of zones.entries())for(let j=-2;j<=2;j++){
 const r=t.sampleAt(f*L+j*3.1),u=point(f+j*3.1/L,s,49);
 car(u.x,u.y+.15,u.z,Math.atan2(r.right.x,r.right.z),Math.abs(i+j)%6)
 }
 groups.forEach((list,n)=>{for(const b of art.get('taxi',n).children){
 const inst=new T.Instances(b.geometry,b.material,list.length);list.forEach((v,j)=>inst.setMatrixAt(j,v));inst.castShadow=true;inst.computeBoundingSphere();g.add(inst)}});
 const mats=['spruce','maples'].map(id=>new T.Basic({map:texture('pines/'+id),side:T.double,alphaTest:.4}));
 const forest=new Map(),pi=Math.PI;
 function tree(x,y,z,H,broad){
 const key=[Math.floor(x/155),Math.floor(z/155),broad].join();
 if(!forest.has(key))forest.set(key,{pos:[],uv:[],ix:[],broad});
 const {pos,uv,ix}=forest.get(key),cols=broad?2:4,col=Math.floor(cols*rand()),width=H*(broad?1.02:.39),angle=rand()*pi;
 for(let j=0;j<2;j++){
 const dx=Math.cos(angle+j*1.57)*width*.5,dz=Math.sin(angle+j*1.57)*width*.5,n=pos.length/3;
 pos.push(x-dx,y,z-dz,x+dx,y,z+dz,x+dx,y+H,z+dz,x-dx,y+H,z-dz);
 const u=(col+.004)/cols,v=(col+.996)/cols;uv.push(u,0,v,0,v,1,u,1);ix.push(n,n+1,n+2,n,n+2,n+3)
 }}
 for(let i=0;i<35300;i++){
 const x=rand()*980-700,z=rand()*1400-700,q=nearest(x,z),r=q.row,d=q.distance,f=r.s/L;
 if(d<22||d<54&&((f>.28&&f<.36)||(f>.77&&f<.87)||(f>.17&&f<.245)||(f>.445&&f<.5)||(f>.585&&f<.605))||d>253||x>0&&x<65&&Math.abs(z)<181)continue;
 const side=Math.sign((x-r.pos.x)*r.right.x+(z-r.pos.z)*r.right.z);
 if(side<0&&d>52&&d<170&&rand()<.56)continue;
 if(d<48&&t.newTrackArt.records.some(b=>b.side===side&&!/pine|woodland/i.test(b.name)&&(b.fraction-f+1.021)%1<.089))continue;
 if(occupied.some(([a,b,r,D])=>r>0?Math.hypot(x-a,z-b)<r+2:Math.abs(x-a)<4-r&&Math.abs(z-b)<D+4))continue;
 if(d<46&&boards.some(([b,s])=>side===s&&(b-f+1.007)%1<.064))continue;
 if(d<44&&t.newTrackArt.records.some(b=>b.side===side&&(b.fraction-f+1.01)%1<.066))continue;
 tree(x,groundAt(x,z)-.73,z,d>66?16+rand()*24:6+rand()*8,+ (rand()<.095))
 }
 for(const {pos,uv,ix,broad} of forest.values()){
 const geo=new T.Geometry();geo.setAttribute('position',new T.Attribute(pos,3));geo.setAttribute('uv',new T.Attribute(uv,2));geo.setIndex(ix);const b=h.mesh(g,geo,mats[broad]);b.castShadow=true}
 const models=stampedeOakModels(T,h),beds=stampedePlantModels(T,h)[8];
 const rng=h.rng(48053),rows=Array.from({length:5},()=>[]),obj=new T.Node();
 for(let s of [-1,1])for(let i=0;i<96;i++){
 let f=(i+.2+rng()*.56)/96;
 if(s>0&&(f<.078||f>.939||f>.29&&f<.35))continue;
 if(f<.053||f>.78&&f<.884||f>.17&&f<.277||f>.585&&f<.673||f>.399&&f<.455)continue; if(boards.some(([b,k])=>k===s&&(b-f+1.009)%1<.046))continue;
 if(zones.some(([a,k])=>k===s&&Math.abs(a-f)<.005))continue;
 let pt=point(f,s,19.5+rng()*3);
 obj.position.copy(pt);obj.rotation.y=rng()*6;obj.scale.setScalar(.89+rng()*.38);obj.updateMatrix();rows[i%4].push(obj.matrix.clone())
 }
 for(let s of [-1,1])for(let i=0;i<2450;i++){
 let f=i/2450;if(Math.sin(f*157+s)<-.47)continue;
 obj.position.copy(point(f,s,15.9+rng()*2.5));obj.rotation.y=rng()*6;obj.scale.setScalar(1.36+rng()*.9);obj.updateMatrix();rows[4].push(obj.matrix.clone())
 }
 for(const [f,s,H] of [[.068,-1,1.10],[.004,-1,1.79],[.201,-1,1.14],[.262,1,1.74],[.401,-1,1.62],[.403,1,1.18],[.601,1,1.46],[.602,-1,1.86],[.797,-1,1.15]]){
 let pt=point(f,s,19.1);obj.position.copy(pt);obj.rotation.y=f*119;obj.scale.setScalar(H);obj.updateMatrix();rows[Math.floor(f*44)%4].push(obj.matrix.clone())
 }
 const occlusion=h.tex('roadside canopy shade',3072,4096,(c,W,H)=>{
 c.fillStyle='white';c.fillRect(0,0,W,H);
 c.setTransform(W/768,0,0,H/1024,W*560/768,H*.5);
 const r=h.rng(8131);
 for(const row of rows.slice(0,4))for(const {elements:a} of row){
  let x=a[12],z=a[14],scale=a[5];c.strokeStyle='rgba(0,0,0,.52)';c.fillStyle='rgba(0,0,0,.46)';
  c.lineWidth=1.2*scale;c.beginPath();c.moveTo(x,z);c.lineTo(x+11*scale,z+10*scale);c.stroke();
  for(let i=0;i<13;i++){
   let u=x+(14+r()*12)*scale,v=z+(10+r()*13)*scale;
   c.lineWidth=.2+r()*.3;c.beginPath();c.moveTo(x+11*scale,z+10*scale);c.lineTo(u,v);c.stroke();
   for(let j=0;j<100;j++){
    c.beginPath();c.ellipse(u+(r()+r()-1)*6*scale,v+(r()+r()-1)*5*scale,.32+r()*.78,.23+r()*.46,r()*3,0,6.284);c.fill()
   }
  }
 }
 });
 occlusion.colorSpace='';occlusion.flipY=false;occlusion.anisotropy=8;
 const pavement=g.children[0].material,prior=pavement.onBeforeCompile;
 pavement.onBeforeCompile=function(s,r){prior.call(this,s,r);s.uniforms.shadeCanvas={value:occlusion};
 s.fragmentShader='uniform sampler2D shadeCanvas;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 shadePos=cameraPosition-vViewPosition*mat3(viewMatrix);
 float occ=texture2D(shadeCanvas,(shadePos.xz+vec2(560.,512.))/vec2(768.,1024.)).r;
 outgoingLight*=mix(vec3(.18,.27,.42),vec3(1.),occ);
 #include <opaque_fragment>`)};
 for(let [i,list] of rows.entries()){
 const a=models[i];for(let [geo,mat] of i===4?[[beds.geometry,beds.material]]:[[a.wood,a.woodMat],[a.leaf,a.leafMat]]){
 if(mat.map.stampedeReady)pending.push(mat.map.stampedeReady);
 const inst=new T.Instances(geo,mat,list.length);inst.castShadow=i!==4;inst.receiveShadow=true;list.forEach((m,j)=>inst.setMatrixAt(j,m));g.add(inst)
 }}
 const shrub=h.mat(0x476d23,'leaf');
 const bushes=new T.Instances(new T.Sphere(1,9,6),shrub,6400),node=new T.Node();let m=0;
 for(let i=0;i<600;i++){
 const f=rand(),s=rand()<.5?-1:1;
 if(s===1&&(f<.07||f>.95))continue;
 for(let j=0;j<10;j++){
 const pos=point(f+j*.00082,s,16.5+rand()*6.5),H=.16+rand()**3*.95;
 node.position.copy(pos);node.scale.set(H*1.58,H,H*1.35);node.rotation.y=rand()*6;node.updateMatrix();bushes.setMatrixAt(m,node.matrix);bushes.setColorAt(m++,new T.Color().setHSL(.14+rand()*.1,.39+rand()*.3,.45+rand()*.45))
 }}
 bushes.count=m;bushes.receiveShadow=true;g.add(bushes);
 flowers(T,g,h,(f,d)=>{const u=point(f,Math.sign(d),Math.abs(d));return [u.x-300,u.z]},(x,z)=>groundAt(x+300,z),h.rng(443));g.children.at(-1).position.x=300;
 buildCrownCommercial(T,t);t.crownSkyReady=Promise.all(pending);
}
